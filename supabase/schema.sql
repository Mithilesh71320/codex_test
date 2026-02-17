create extension if not exists pgcrypto;

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (trip_id, user_id)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  paid_by uuid not null references auth.users(id) on delete cascade,
  amount numeric(12, 2) not null check (amount > 0),
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  share numeric(12, 2) not null check (share >= 0),
  unique (expense_id, user_id)
);

alter table public.trips
  add column if not exists name text,
  add column if not exists created_by uuid references auth.users(id) on delete cascade,
  add column if not exists created_at timestamptz default now();

alter table public.trip_members
  add column if not exists trip_id uuid references public.trips(id) on delete cascade,
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists joined_at timestamptz default now();

alter table public.expenses
  add column if not exists trip_id uuid references public.trips(id) on delete cascade,
  add column if not exists paid_by uuid references auth.users(id) on delete cascade,
  add column if not exists amount numeric(12, 2),
  add column if not exists title text,
  add column if not exists created_at timestamptz default now();

alter table public.expense_splits
  add column if not exists expense_id uuid references public.expenses(id) on delete cascade,
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists share numeric(12, 2);

update public.expenses
set title = coalesce(nullif(trim(title), ''), 'Untitled expense');

update public.expense_splits
set share = 0
where share is null;

alter table public.trips alter column name set not null;
alter table public.trips alter column created_by set not null;
alter table public.trips alter column created_at set not null;

alter table public.trip_members alter column trip_id set not null;
alter table public.trip_members alter column user_id set not null;
alter table public.trip_members alter column joined_at set not null;

alter table public.expenses alter column trip_id set not null;
alter table public.expenses alter column paid_by set not null;
alter table public.expenses alter column amount set not null;
alter table public.expenses alter column title set not null;
alter table public.expenses alter column created_at set not null;

alter table public.expense_splits alter column expense_id set not null;
alter table public.expense_splits alter column user_id set not null;
alter table public.expense_splits alter column share set not null;

alter table public.expenses
  drop constraint if exists expenses_amount_check,
  add constraint expenses_amount_check check (amount > 0);

alter table public.expense_splits
  drop constraint if exists expense_splits_share_check,
  add constraint expense_splits_share_check check (share >= 0);

create index if not exists idx_trip_members_trip_id on public.trip_members(trip_id);
create index if not exists idx_trip_members_user_id on public.trip_members(user_id);
create index if not exists idx_expenses_trip_id on public.expenses(trip_id);
create index if not exists idx_expense_splits_expense_id on public.expense_splits(expense_id);
create unique index if not exists idx_trip_members_trip_user_unique on public.trip_members(trip_id, user_id);
create unique index if not exists idx_expense_splits_expense_user_unique on public.expense_splits(expense_id, user_id);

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
    where tm.trip_id = target_trip_id and tm.user_id = auth.uid()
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
    where t.id = target_trip_id and t.created_by = auth.uid()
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

alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;

drop policy if exists "trip_select_member_only" on public.trips;
create policy "trip_select_member_only"
on public.trips
for select
using (public.is_trip_member(id));

drop policy if exists "trip_insert_owner_only" on public.trips;
create policy "trip_insert_owner_only"
on public.trips
for insert
with check (created_by = auth.uid());

drop policy if exists "trip_update_owner_only" on public.trips;
create policy "trip_update_owner_only"
on public.trips
for update
using (created_by = auth.uid())
with check (created_by = auth.uid());

drop policy if exists "trip_delete_owner_only" on public.trips;
create policy "trip_delete_owner_only"
on public.trips
for delete
using (created_by = auth.uid());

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

drop policy if exists "expense_select_member_only" on public.expenses;
create policy "expense_select_member_only"
on public.expenses
for select
using (public.is_trip_member(trip_id));

drop policy if exists "expense_insert_member_only" on public.expenses;
create policy "expense_insert_member_only"
on public.expenses
for insert
with check (public.is_trip_member(trip_id));

drop policy if exists "expense_update_member_only" on public.expenses;
create policy "expense_update_member_only"
on public.expenses
for update
using (public.is_trip_member(trip_id))
with check (public.is_trip_member(trip_id));

drop policy if exists "expense_delete_member_only" on public.expenses;
create policy "expense_delete_member_only"
on public.expenses
for delete
using (public.is_trip_member(trip_id));

drop policy if exists "split_select_member_only" on public.expense_splits;
create policy "split_select_member_only"
on public.expense_splits
for select
using (
  exists (
    select 1
    from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
);

drop policy if exists "split_insert_member_only" on public.expense_splits;
create policy "split_insert_member_only"
on public.expense_splits
for insert
with check (
  exists (
    select 1
    from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
);

drop policy if exists "split_update_member_only" on public.expense_splits;
create policy "split_update_member_only"
on public.expense_splits
for update
using (
  exists (
    select 1
    from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
)
with check (
  exists (
    select 1
    from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
);

drop policy if exists "split_delete_member_only" on public.expense_splits;
create policy "split_delete_member_only"
on public.expense_splits
for delete
using (
  exists (
    select 1
    from public.expenses e
    where e.id = expense_id and public.is_trip_member(e.trip_id)
  )
);
