-- 2008 Facebook Wall - Permissions, RLS & Realtime Setup
-- Matches table:
--   posts (id uuid, user_id uuid, body text, created_at timestamptz)
-- Run this in your Supabase project's SQL Editor.

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  body text check (char_length(body) <= 280),
  created_at timestamptz default now()
);

-- Allow the Next.js app (anon / authenticated) to read and insert posts
grant usage on schema public to anon, authenticated;
grant select, insert on table public.posts to anon, authenticated;

-- Enable Row Level Security with public Wall read/insert policies
alter table public.posts enable row level security;

drop policy if exists "Public read access for wall posts" on public.posts;
create policy "Public read access for wall posts"
  on public.posts
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public insert access for wall posts" on public.posts;
create policy "Public insert access for wall posts"
  on public.posts
  for insert
  to anon, authenticated
  with check (
    body is not null
    and char_length(btrim(body)) >= 1
    and char_length(body) <= 280
  );

-- Enable Supabase Realtime so new posts appear live without refreshing
do $$
begin
  alter publication supabase_realtime add table public.posts;
exception
  when duplicate_object then null;
end $$;
