-- ============================================================================
-- ThinkTask — initial schema, permissions and Row-Level Security
-- Apply once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to read top to bottom; it creates objects and does not delete data.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

-- A named to-do list owned by exactly one user.
create table public.lists (
  id          uuid primary key default gen_random_uuid(),
  -- Owner is set by the database from the caller's verified JWT, never by the browser.
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint lists_name_length check (char_length(name) between 1 and 100),
  constraint lists_name_not_blank check (name ~ '\S')
);

-- A task inside a list. Ownership is inherited from the parent list.
create table public.tasks (
  id            uuid primary key default gen_random_uuid(),
  list_id       uuid not null references public.lists (id) on delete cascade,
  text          text not null,
  is_completed  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint tasks_text_length check (char_length(text) between 1 and 300),
  constraint tasks_text_not_blank check (text ~ '\S')
);

comment on table public.lists is 'ThinkTask lists. One owner per list (user_id).';
comment on table public.tasks is 'ThinkTask tasks. Owner is the owner of the parent list.';

-- ----------------------------------------------------------------------------
-- 2. Indexes (support ownership checks and the dashboard queries)
-- ----------------------------------------------------------------------------
create index lists_user_id_created_at_idx on public.lists (user_id, created_at);
create index tasks_list_id_created_at_idx on public.tasks (list_id, created_at);

-- ----------------------------------------------------------------------------
-- 3. Keep updated_at accurate automatically
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger lists_set_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Least-privilege permissions (column level)
--    Signed-out visitors (anon) get nothing. Signed-in users may only write the
--    columns the app needs. This makes ownership (user_id) and the parent list
--    (list_id) impossible to change through the API, even with crafted requests.
-- ----------------------------------------------------------------------------
revoke all on table public.lists from anon, authenticated;
revoke all on table public.tasks from anon, authenticated;

grant select, delete on table public.lists to authenticated;
grant insert (name) on table public.lists to authenticated;
grant update (name) on table public.lists to authenticated;

grant select, delete on table public.tasks to authenticated;
grant insert (list_id, text) on table public.tasks to authenticated;
grant update (text, is_completed) on table public.tasks to authenticated;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Row-Level Security: the final authority on who can see and change what
--    (select auth.uid()) is wrapped in a sub-select so Postgres evaluates it once
--    per query instead of once per row (Supabase performance guidance).
-- ----------------------------------------------------------------------------
alter table public.lists enable row level security;
alter table public.tasks enable row level security;

-- Lists: a user can only touch rows where they are the owner.
create policy "lists: owner can read"
  on public.lists for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "lists: owner can create"
  on public.lists for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "lists: owner can rename"
  on public.lists for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "lists: owner can delete"
  on public.lists for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Tasks: allowed only when the parent list belongs to the caller.
create policy "tasks: owner can read"
  on public.tasks for select to authenticated
  using (exists (
    select 1 from public.lists l
    where l.id = tasks.list_id and l.user_id = (select auth.uid())
  ));

create policy "tasks: owner can create"
  on public.tasks for insert to authenticated
  with check (exists (
    select 1 from public.lists l
    where l.id = tasks.list_id and l.user_id = (select auth.uid())
  ));

create policy "tasks: owner can update"
  on public.tasks for update to authenticated
  using (exists (
    select 1 from public.lists l
    where l.id = tasks.list_id and l.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.lists l
    where l.id = tasks.list_id and l.user_id = (select auth.uid())
  ));

create policy "tasks: owner can delete"
  on public.tasks for delete to authenticated
  using (exists (
    select 1 from public.lists l
    where l.id = tasks.list_id and l.user_id = (select auth.uid())
  ));
