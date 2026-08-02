-- DYFT initial schema. Run through the Supabase SQL Editor or Supabase CLI.
-- Chain-local dates are derived from server time; clients never decide deadlines.

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create type public.member_color as enum ('blue', 'vermillion', 'green', 'purple', 'indigo', 'rose', 'amber', 'teal', 'plum', 'sky', 'moss', 'clay');
create type public.schedule_kind as enum ('daily', 'weekdays');
create type public.check_in_action as enum ('checked_in', 'undone');
create type public.invitation_status as enum ('active', 'accepted', 'revoked', 'expired');
create type public.activity_kind as enum ('chain_created', 'goal_changed', 'invitation_created', 'member_joined', 'member_left', 'member_removed', 'chain_deleted');

create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(trim(display_name)) between 1 and 40),
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);

create table public.chains (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  description text check (description is null or char_length(description) <= 280),
  timezone text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  deleted_at timestamptz
);

create table public.chain_memberships (
  id uuid primary key default gen_random_uuid(),
  chain_id uuid not null references public.chains(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  color public.member_color not null,
  effective_from date not null,
  effective_to date,
  joined_at timestamptz not null default clock_timestamp(),
  ended_at timestamptz,
  ended_by uuid references public.profiles(id) on delete set null,
  check (effective_to is null or effective_to > effective_from),
  check ((effective_to is null and ended_at is null) or (effective_to is not null and ended_at is not null)),
  exclude using gist (
    chain_id with =,
    user_id with =,
    daterange(effective_from, coalesce(effective_to, 'infinity'::date), '[)') with &&
  ),
  exclude using gist (
    chain_id with =,
    color with =,
    daterange(effective_from, coalesce(effective_to, 'infinity'::date), '[)') with &&
  )
);

create table public.goal_versions (
  id uuid primary key default gen_random_uuid(),
  membership_id uuid not null references public.chain_memberships(id) on delete cascade,
  goal_name text not null check (char_length(trim(goal_name)) between 1 and 120),
  goal_description text check (goal_description is null or char_length(goal_description) <= 280),
  goal_icon text not null default 'target' check (char_length(goal_icon) between 1 and 40),
  schedule_kind public.schedule_kind not null,
  weekdays smallint[] not null,
  effective_from date not null,
  effective_to date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default clock_timestamp(),
  check (effective_to is null or effective_to > effective_from),
  check (
    (schedule_kind = 'daily' and weekdays = array[1, 2, 3, 4, 5, 6, 7]::smallint[])
    or
    (schedule_kind = 'weekdays' and cardinality(weekdays) between 1 and 7 and weekdays <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[])
  ),
  exclude using gist (
    membership_id with =,
    daterange(effective_from, coalesce(effective_to, 'infinity'::date), '[)') with &&
  )
);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  chain_id uuid not null references public.chains(id) on delete cascade,
  membership_id uuid not null references public.chain_memberships(id) on delete cascade,
  chain_date date not null,
  action public.check_in_action not null,
  actor_id uuid references public.profiles(id) on delete set null,
  client_request_id uuid not null,
  occurred_at timestamptz not null default clock_timestamp(),
  unique (membership_id, client_request_id)
);

create index check_ins_chain_date_idx on public.check_ins (chain_id, chain_date, occurred_at desc);
create index memberships_chain_dates_idx on public.chain_memberships (chain_id, effective_from, effective_to);
create index goal_versions_membership_dates_idx on public.goal_versions (membership_id, effective_from, effective_to);

create table public.chain_invitations (
  id uuid primary key default gen_random_uuid(),
  chain_id uuid not null references public.chains(id) on delete cascade,
  token_hash text not null unique,
  inviter_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  accepted_at timestamptz,
  accepted_by uuid references public.profiles(id) on delete set null,
  check (expires_at > created_at)
);

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expo_push_token text not null,
  platform text not null check (platform in ('android', 'ios')),
  enabled boolean not null default true,
  last_seen_at timestamptz not null default clock_timestamp(),
  disabled_at timestamptz,
  failure_reason text,
  unique (user_id, expo_push_token)
);

create table public.chain_activity (
  id bigint generated always as identity primary key,
  chain_id uuid not null references public.chains(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  kind public.activity_kind not null,
  effective_date date,
  subject_membership_id uuid references public.chain_memberships(id),
  payload jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default clock_timestamp()
);

create table public.notification_deliveries (
  chain_id uuid not null references public.chains(id) on delete cascade,
  chain_date date not null,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  reminder_kind text not null check (reminder_kind in ('responsible', 'observer')),
  sent_at timestamptz not null default clock_timestamp(),
  primary key (chain_id, chain_date, recipient_id, reminder_kind)
);

create or replace function private.validate_timezone()
returns trigger
language plpgsql
as $$
begin
  if new.timezone not in (select name from pg_timezone_names) then
    raise exception 'Invalid IANA timezone';
  end if;
  return new;
end;
$$;

create trigger chains_timezone_valid
before insert or update of timezone on public.chains
for each row execute function private.validate_timezone();

create or replace function private.chain_today(p_chain_id uuid)
returns date
language sql
volatile
security definer
set search_path = pg_catalog, public, private
as $$
  select (clock_timestamp() at time zone timezone)::date
  from public.chains
  where id = p_chain_id and deleted_at is null;
$$;

create or replace function private.active_membership(p_chain_id uuid, p_user_id uuid, p_date date)
returns uuid
language sql
stable
security definer
set search_path = pg_catalog, public, private
as $$
  select id
  from public.chain_memberships
  where chain_id = p_chain_id
    and user_id = p_user_id
    and effective_from <= p_date
    and (effective_to is null or effective_to > p_date)
  limit 1;
$$;

create or replace function private.require_profile()
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles where id = auth.uid() and display_name is not null
  ) then
    raise exception 'Complete your profile before using chains';
  end if;
end;
$$;

create or replace function private.validate_schedule(p_kind public.schedule_kind, p_weekdays smallint[])
returns smallint[]
language plpgsql
immutable
as $$
declare
  v_days smallint[];
begin
  select array_agg(distinct day order by day) into v_days from unnest(p_weekdays) as day;
  if v_days is null or not v_days <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[] then
    raise exception 'Weekdays must use ISO values 1 through 7';
  end if;
  if p_kind = 'daily' then
    return array[1, 2, 3, 4, 5, 6, 7]::smallint[];
  end if;
  return v_days;
end;
$$;

create or replace function private.prevent_chain_timezone_change()
returns trigger
language plpgsql
as $$
begin
  if new.timezone <> old.timezone then
    raise exception 'A chain timezone is immutable';
  end if;
  return new;
end;
$$;

create trigger chains_timezone_immutable
before update on public.chains
for each row execute function private.prevent_chain_timezone_change();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger auth_user_profile
after insert on auth.users
for each row execute function private.handle_new_user();

create or replace function public.complete_profile(p_display_name text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if auth.uid() is null or char_length(trim(p_display_name)) not between 1 and 40 then
    raise exception 'Enter a display name between 1 and 40 characters';
  end if;
  update public.profiles set display_name = trim(p_display_name), updated_at = clock_timestamp() where id = auth.uid();
end;
$$;

create or replace function public.create_chain(
  p_name text,
  p_description text,
  p_timezone text,
  p_goal_name text,
  p_goal_description text,
  p_goal_icon text,
  p_schedule_kind public.schedule_kind,
  p_weekdays smallint[],
  p_color public.member_color
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_chain_id uuid;
  v_membership_id uuid;
  v_today date;
  v_weekdays smallint[];
begin
  perform private.require_profile();
  if p_timezone not in (select name from pg_timezone_names) then raise exception 'Invalid timezone'; end if;
  v_weekdays := private.validate_schedule(p_schedule_kind, p_weekdays);
  v_today := (clock_timestamp() at time zone p_timezone)::date;

  insert into public.chains (name, description, timezone, created_by) values (trim(p_name), nullif(trim(p_description), ''), p_timezone, auth.uid()) returning id into v_chain_id;
  insert into public.chain_memberships (chain_id, user_id, color, effective_from)
    values (v_chain_id, auth.uid(), p_color, v_today) returning id into v_membership_id;
  insert into public.goal_versions (membership_id, goal_name, goal_description, goal_icon, schedule_kind, weekdays, effective_from, created_by)
    values (v_membership_id, trim(p_goal_name), nullif(trim(p_goal_description), ''), p_goal_icon, p_schedule_kind, v_weekdays, v_today, auth.uid());
  insert into public.chain_activity (chain_id, actor_id, kind, effective_date, subject_membership_id)
    values (v_chain_id, auth.uid(), 'chain_created', v_today, v_membership_id);
  return v_chain_id;
end;
$$;

create or replace function public.create_invitation(p_chain_id uuid, p_expires_in interval default interval '7 days')
returns table(invitation_id uuid, token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_today date := private.chain_today(p_chain_id);
  v_token text := encode(gen_random_bytes(32), 'hex');
begin
  perform private.require_profile();
  if private.active_membership(p_chain_id, auth.uid(), v_today) is null then raise exception 'Not a chain member'; end if;
  if p_expires_in < interval '1 hour' or p_expires_in > interval '30 days' then raise exception 'Invalid invitation expiry'; end if;
  insert into public.chain_invitations (chain_id, token_hash, inviter_id, expires_at)
    values (p_chain_id, encode(digest(v_token, 'sha256'), 'hex'), auth.uid(), clock_timestamp() + p_expires_in)
    returning id, v_token, public.chain_invitations.expires_at into invitation_id, token, expires_at;
  insert into public.chain_activity (chain_id, actor_id, kind) values (p_chain_id, auth.uid(), 'invitation_created');
  return next;
end;
$$;

create or replace function public.join_invitation(
  p_token text,
  p_goal_name text,
  p_goal_description text,
  p_goal_icon text,
  p_schedule_kind public.schedule_kind,
  p_weekdays smallint[],
  p_color public.member_color
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_invitation public.chain_invitations;
  v_chain public.chains;
  v_today date;
  v_membership_id uuid;
  v_weekdays smallint[];
begin
  perform private.require_profile();
  select * into v_invitation from public.chain_invitations
    where token_hash = encode(digest(p_token, 'sha256'), 'hex')
      and accepted_at is null and revoked_at is null and expires_at > clock_timestamp()
    for update;
  if v_invitation.id is null then raise exception 'This invitation is no longer valid'; end if;
  select * into v_chain from public.chains where id = v_invitation.chain_id and deleted_at is null for update;
  perform pg_advisory_xact_lock(hashtextextended(v_chain.id::text, 0));
  v_today := (clock_timestamp() at time zone v_chain.timezone)::date;
  if private.active_membership(v_chain.id, auth.uid(), v_today) is not null then raise exception 'Already a member'; end if;
  if (select count(*) from public.chain_memberships where chain_id = v_chain.id and effective_from <= v_today and (effective_to is null or effective_to > v_today)) >= 4 then raise exception 'This chain is full'; end if;
  v_weekdays := private.validate_schedule(p_schedule_kind, p_weekdays);
  insert into public.chain_memberships (chain_id, user_id, color, effective_from) values (v_chain.id, auth.uid(), p_color, v_today) returning id into v_membership_id;
  insert into public.goal_versions (membership_id, goal_name, goal_description, goal_icon, schedule_kind, weekdays, effective_from, created_by)
    values (v_membership_id, trim(p_goal_name), nullif(trim(p_goal_description), ''), p_goal_icon, p_schedule_kind, v_weekdays, v_today, auth.uid());
  update public.chain_invitations set accepted_at = clock_timestamp(), accepted_by = auth.uid() where id = v_invitation.id;
  insert into public.chain_activity (chain_id, actor_id, kind, effective_date, subject_membership_id) values (v_chain.id, auth.uid(), 'member_joined', v_today, v_membership_id);
  return v_chain.id;
end;
$$;

create or replace function public.set_member_goal(
  p_chain_id uuid, p_goal_name text, p_goal_description text, p_goal_icon text, p_schedule_kind public.schedule_kind, p_weekdays smallint[]
)
returns date
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_today date := private.chain_today(p_chain_id);
  v_effective date := v_today + 1;
  v_membership_id uuid := private.active_membership(p_chain_id, auth.uid(), v_today);
  v_weekdays smallint[] := private.validate_schedule(p_schedule_kind, p_weekdays);
begin
  perform private.require_profile();
  if v_membership_id is null then raise exception 'Not a chain member'; end if;
  update public.goal_versions set effective_to = v_effective where membership_id = v_membership_id and effective_to is null;
  insert into public.goal_versions (membership_id, goal_name, goal_description, goal_icon, schedule_kind, weekdays, effective_from, created_by)
    values (v_membership_id, trim(p_goal_name), nullif(trim(p_goal_description), ''), p_goal_icon, p_schedule_kind, v_weekdays, v_effective, auth.uid());
  insert into public.chain_activity (chain_id, actor_id, kind, effective_date, subject_membership_id) values (p_chain_id, auth.uid(), 'goal_changed', v_effective, v_membership_id);
  return v_effective;
end;
$$;

create or replace function public.set_check_in(p_chain_id uuid, p_chain_date date, p_action public.check_in_action, p_client_request_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_today date := private.chain_today(p_chain_id);
  v_membership_id uuid := private.active_membership(p_chain_id, auth.uid(), p_chain_date);
  v_scheduled boolean;
  v_previous public.check_in_action;
begin
  perform private.require_profile();
  if p_chain_date not in (v_today, v_today - 1) then raise exception 'Only today and yesterday can be changed'; end if;
  if v_membership_id is null then raise exception 'Not a member on this date'; end if;
  select extract(isodow from p_chain_date)::smallint = any(weekdays) into v_scheduled
    from public.goal_versions where membership_id = v_membership_id and effective_from <= p_chain_date and (effective_to is null or effective_to > p_chain_date);
  if not coalesce(v_scheduled, false) then raise exception 'No task scheduled on this date'; end if;
  select action into v_previous from public.check_ins where membership_id = v_membership_id and chain_date = p_chain_date order by occurred_at desc, id desc limit 1;
  if v_previous is not distinct from p_action then return; end if;
  insert into public.check_ins (chain_id, membership_id, chain_date, action, actor_id, client_request_id)
    values (p_chain_id, v_membership_id, p_chain_date, p_action, auth.uid(), p_client_request_id)
    on conflict (membership_id, client_request_id) do nothing;
end;
$$;

create or replace function public.get_chain_calendar(p_chain_id uuid, p_start_date date, p_end_date date)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_today date := private.chain_today(p_chain_id);
  v_member uuid := private.active_membership(p_chain_id, auth.uid(), v_today);
  v_result jsonb;
begin
  if v_member is null and auth.role() <> 'service_role' then raise exception 'Not a chain member'; end if;
  if p_start_date > p_end_date or p_end_date - p_start_date > 366 then raise exception 'Invalid calendar range'; end if;
  with dates as (
    select generate_series(p_start_date, p_end_date, interval '1 day')::date as chain_date
  ), member_days as (
    select d.chain_date, m.id membership_id, m.color, p.display_name, g.goal_name, g.goal_icon,
      extract(isodow from d.chain_date)::smallint = any(g.weekdays) as scheduled,
      coalesce((select c.action = 'checked_in' from public.check_ins c where c.membership_id = m.id and c.chain_date = d.chain_date order by c.occurred_at desc, c.id desc limit 1), false) as completed
    from dates d
    join public.chain_memberships m on m.chain_id = p_chain_id and m.effective_from <= d.chain_date and (m.effective_to is null or m.effective_to > d.chain_date)
    join public.profiles p on p.id = m.user_id
    join public.goal_versions g on g.membership_id = m.id and g.effective_from <= d.chain_date and (g.effective_to is null or g.effective_to > d.chain_date)
  ), day_rollup as (
    select d.chain_date,
      count(md.membership_id) filter (where md.scheduled) as scheduled_count,
      count(md.membership_id) filter (where md.scheduled and md.completed) as completed_count,
      jsonb_agg(jsonb_build_object('membership_id', md.membership_id, 'name', md.display_name, 'color', md.color, 'goal_name', md.goal_name, 'goal_icon', md.goal_icon, 'scheduled', md.scheduled, 'status', case when not md.scheduled then 'not_scheduled' when md.completed then 'completed' when d.chain_date = v_today then 'pending' else 'missed' end) order by md.display_name) as members
    from dates d left join member_days md on md.chain_date = d.chain_date
    group by d.chain_date
  ), states as (
    select *, (scheduled_count = 0 or scheduled_count = completed_count) as compliant
    from day_rollup
  ), ordered as (
    select *, lag(compliant) over (order by chain_date) as previous_compliant
    from states
  )
  select jsonb_agg(jsonb_build_object(
    'date', chain_date,
    'state', case when compliant and scheduled_count = 0 then 'neutral' when compliant then 'normal' when previous_compliant is false then 'broken' else 'frozen' end,
    'members', coalesce(members, '[]'::jsonb)
  ) order by chain_date) into v_result from ordered;
  return coalesce(v_result, '[]'::jsonb);
end;
$$;

create or replace function public.leave_chain(p_chain_id uuid, p_membership_id uuid)
returns date
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_today date := private.chain_today(p_chain_id);
  v_effective date := v_today + 1;
begin
  if private.active_membership(p_chain_id, auth.uid(), v_today) is null then raise exception 'Not a chain member'; end if;
  update public.chain_memberships set effective_to = v_effective, ended_at = clock_timestamp(), ended_by = auth.uid()
    where id = p_membership_id and chain_id = p_chain_id and effective_to is null;
  if not found then raise exception 'Member is not active'; end if;
  insert into public.chain_activity (chain_id, actor_id, kind, effective_date, subject_membership_id)
    values (p_chain_id, auth.uid(), case when p_membership_id = private.active_membership(p_chain_id, auth.uid(), v_today) then 'member_left' else 'member_removed' end, v_effective, p_membership_id);
  return v_effective;
end;
$$;

create or replace function public.delete_chain(p_chain_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_today date := private.chain_today(p_chain_id);
begin
  if private.active_membership(p_chain_id, auth.uid(), v_today) is null then raise exception 'Not a chain member'; end if;
  if (select count(*) from public.chain_memberships where chain_id = p_chain_id and effective_from <= v_today and (effective_to is null or effective_to > v_today)) <> 1 then
    raise exception 'Only the final member can delete a chain';
  end if;
  update public.chains set deleted_at = clock_timestamp() where id = p_chain_id;
  insert into public.chain_activity (chain_id, actor_id, kind) values (p_chain_id, auth.uid(), 'chain_deleted');
end;
$$;

create or replace function public.delete_account()
returns void
language plpgsql
security definer
set search_path = pg_catalog, auth, public, private
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Not authenticated'; end if;
  delete from auth.users where id = v_user_id;
end;
$$;

alter table public.profiles enable row level security;
alter table public.chains enable row level security;
alter table public.chain_memberships enable row level security;
alter table public.goal_versions enable row level security;
alter table public.check_ins enable row level security;
alter table public.chain_invitations enable row level security;
alter table public.push_tokens enable row level security;
alter table public.chain_activity enable row level security;
alter table public.notification_deliveries enable row level security;

create policy "profile is self" on public.profiles for select using (id = auth.uid());
create policy "profile updates are self" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "push tokens are self" on public.push_tokens for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- All chain mutations use RPCs. The calendar RPC uses SECURITY DEFINER and validates membership.
revoke all on all tables in schema public from anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.push_tokens to authenticated;
grant execute on function public.complete_profile(text), public.create_chain(text, text, text, text, text, text, public.schedule_kind, smallint[], public.member_color), public.create_invitation(uuid, interval), public.join_invitation(text, text, text, text, public.schedule_kind, smallint[], public.member_color), public.set_member_goal(uuid, text, text, text, public.schedule_kind, smallint[]), public.set_check_in(uuid, date, public.check_in_action, uuid), public.get_chain_calendar(uuid, date, date), public.leave_chain(uuid, uuid), public.delete_chain(uuid), public.delete_account() to authenticated;
grant usage on schema public to authenticated;

alter publication supabase_realtime add table public.check_ins, public.chain_memberships, public.goal_versions;
