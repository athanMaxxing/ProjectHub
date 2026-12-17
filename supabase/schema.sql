-- =============================================================================
-- ProjectHub schema: your projects and their tasks. Each user only sees their own rows.
-- Paste into Supabase → SQL Editor → Run. Safe to re-run.
-- =============================================================================

create table if not exists public.hub_projects (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 80),
  status     text not null default 'idea' check (status in ('idea', 'in_progress', 'paused', 'done')),
  next_step  text not null default '' check (char_length(next_step) <= 300),
  notes      text not null default '' check (char_length(notes) <= 50000),
  created_at timestamptz not null default now()
);

-- project_id null = the Inbox.
create table if not exists public.hub_tasks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid references public.hub_projects (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 300),
  done       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists hub_tasks_project_idx on public.hub_tasks (project_id);

alter table public.hub_projects enable row level security;
alter table public.hub_tasks    enable row level security;

drop policy if exists "hub_projects: own" on public.hub_projects;
create policy "hub_projects: own" on public.hub_projects
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "hub_tasks: own" on public.hub_tasks;
create policy "hub_tasks: own" on public.hub_tasks
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- This Supabase project doesn't auto-grant table access to logged-in users.
grant select, insert, update, delete on public.hub_projects, public.hub_tasks to authenticated;
