-- Upward: each person's data, saved to their own account, plus a history that is never deleted.
create table if not exists public.upward_data (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  data      jsonb not null,
  updated   bigint not null default 0,
  saved_at  timestamptz not null default now()
);

create table if not exists public.upward_history (
  id        bigint generated always as identity primary key,
  user_id   uuid not null references auth.users(id) on delete cascade,
  data      jsonb not null,
  saved_at  timestamptz not null default now()
);
create index if not exists upward_history_user_time on public.upward_history (user_id, saved_at desc);

alter table public.upward_data    enable row level security;
alter table public.upward_history enable row level security;

-- Signed-in people can read and write only their own row.
grant select, insert, update on public.upward_data to authenticated;
create policy "own data: read"   on public.upward_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "own data: add"    on public.upward_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own data: change" on public.upward_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- History can only be added to and read. There is no update or delete policy, so copies are never changed or removed by the app.
grant select, insert on public.upward_history to authenticated;
create policy "own history: read" on public.upward_history for select to authenticated using ((select auth.uid()) = user_id);
create policy "own history: add"  on public.upward_history for insert to authenticated with check ((select auth.uid()) = user_id);
