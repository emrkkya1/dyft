create type public.notification_event_kind as enum ('friend_checked_in', 'member_joined', 'chain_frozen', 'chain_broken');

create table public.notification_events (
  id uuid primary key default gen_random_uuid(),
  chain_id uuid not null references public.chains(id) on delete cascade,
  chain_date date not null,
  kind public.notification_event_kind not null,
  actor_id uuid references public.profiles(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default clock_timestamp(),
  processed_at timestamptz,
  unique (chain_id, chain_date, kind, actor_id)
);

create index notification_events_pending_idx on public.notification_events (created_at) where processed_at is null;
create unique index notification_events_system_state_unique on public.notification_events (chain_id, chain_date, kind) where actor_id is null;

create or replace function private.queue_check_in_notification()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if new.action = 'checked_in' then
    insert into public.notification_events (chain_id, chain_date, kind, actor_id)
      values (new.chain_id, new.chain_date, 'friend_checked_in', new.actor_id)
      on conflict (chain_id, chain_date, kind, actor_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger check_ins_queue_notification
after insert on public.check_ins
for each row execute function private.queue_check_in_notification();

create or replace function private.queue_member_join_notification()
returns trigger
language plpgsql
as $$
begin
  if new.kind = 'member_joined' then
    insert into public.notification_events (chain_id, chain_date, kind, actor_id)
      values (new.chain_id, coalesce(new.effective_date, current_date), 'member_joined', new.actor_id)
      on conflict (chain_id, chain_date, kind, actor_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger chain_activity_queue_join_notification
after insert on public.chain_activity
for each row execute function private.queue_member_join_notification();

alter table public.notification_events enable row level security;
revoke all on public.notification_events from anon, authenticated;
