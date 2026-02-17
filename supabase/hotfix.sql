-- Run this once in Supabase SQL Editor for existing projects.
-- Fixes:
-- 1) "column expenses.title does not exist"
-- 2) "stack depth limit exceeded" from recursive RLS policy checks

alter table public.expenses
  add column if not exists title text;

update public.expenses
set title = coalesce(nullif(trim(title), ''), 'Untitled expense');

update public.expense_splits
set share = 0
where share is null;

alter table public.expenses
  alter column title set not null;

create or replace function public.is_trip_member(target_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trip_members tm
    where tm.trip_id = target_trip_id
      and tm.user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_owner(target_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.trips t
    where t.id = target_trip_id
      and t.created_by = auth.uid()
  );
$$;

create or replace function public.get_user_id_by_email(target_email text)
returns uuid
language sql
stable
security definer
set search_path = auth, public
as $$
  select u.id
  from auth.users u
  where lower(u.email) = lower(target_email)
  limit 1;
$$;

revoke all on function public.get_user_id_by_email(text) from public;
grant execute on function public.get_user_id_by_email(text) to authenticated;

create or replace function public.get_trip_member_profiles(target_trip_id uuid)
returns table (
  user_id uuid,
  email text,
  full_name text
)
language sql
stable
security definer
set search_path = auth, public
as $$
  select
    u.id as user_id,
    lower(u.email) as email,
    coalesce(
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'name'), '')
    ) as full_name
  from public.trip_members tm
  join auth.users u on u.id = tm.user_id
  where tm.trip_id = target_trip_id
    and public.is_trip_member(target_trip_id);
$$;

revoke all on function public.get_trip_member_profiles(uuid) from public;
grant execute on function public.get_trip_member_profiles(uuid) to authenticated;

drop policy if exists "trip_select_member_only" on public.trips;
create policy "trip_select_member_only"
on public.trips
for select
using (public.is_trip_member(id));

drop policy if exists "trip_member_select_member_only" on public.trip_members;
create policy "trip_member_select_member_only"
on public.trip_members
for select
using (public.is_trip_member(trip_id));

drop policy if exists "trip_member_insert_owner_or_self" on public.trip_members;
create policy "trip_member_insert_owner_or_self"
on public.trip_members
for insert
with check (
  user_id = auth.uid()
  or public.is_trip_owner(trip_id)
);

drop policy if exists "trip_member_delete_owner_or_self" on public.trip_members;
create policy "trip_member_delete_owner_or_self"
on public.trip_members
for delete
using (
  user_id = auth.uid()
  or public.is_trip_owner(trip_id)
);
