create or replace function public.list_my_chains()
returns jsonb
language sql
security definer
set search_path = pg_catalog, public, private
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id,
    'name', c.name,
    'description', c.description,
    'timezone', c.timezone,
    'created_at', c.created_at
  ) order by c.updated_at desc), '[]'::jsonb)
  from public.chains c
  join public.chain_memberships m on m.chain_id = c.id
    and m.user_id = auth.uid()
    and m.effective_from <= (clock_timestamp() at time zone c.timezone)::date
    and (m.effective_to is null or m.effective_to > (clock_timestamp() at time zone c.timezone)::date)
  where c.deleted_at is null;
$$;

grant execute on function public.list_my_chains() to authenticated;
