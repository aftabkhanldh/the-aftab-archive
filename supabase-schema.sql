-- =====================================================================
-- THE AFTAB ARCHIVE — PRODUCTION SUPABASE SCHEMA + RLS + REALTIME
-- Owner Email: help.24x7.ak@gmail.com
-- =====================================================================

-- 1. Archive Articles (Essays, Thoughts & Theories)
create table if not exists public.archive_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  status text not null default 'Personal perspective',
  description text,
  credit text,
  body text not null,
  visibility text not null default 'public' check (visibility in ('public','private','draft')),
  is_universal boolean default false,
  ai_approved boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Voice & Video Episodes
create table if not exists public.voice_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  duration text,
  media_url text,
  media_type text default 'audio',
  transcript text,
  created_at timestamptz default now()
);

-- 3. Visual Archive (Gallery)
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text default 'Cosmology',
  caption text,
  credit text,
  image_url text not null,
  created_at timestamptz default now()
);

-- 4. Two-Way Private Chat (Connect with AK)
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  visitor_name text not null,
  visitor_email text not null,
  message text not null,
  sender text not null default 'visitor' check (sender in ('visitor','admin')),
  created_at timestamptz default now()
);

-- Enable Row Level Security (Strict Privacy)
alter table public.archive_articles enable row level security;
alter table public.voice_entries enable row level security;
alter table public.gallery_items enable row level security;
alter table public.chat_messages enable row level security;

-- Helper condition for Owner Admin (Aftab Khan)
-- Public read policies (Private drafts & private chats stay 100% protected!)
create policy "Public essays viewable by everyone"
  on public.archive_articles for select
  using (visibility = 'public');

create policy "Public voice viewable by everyone"
  on public.voice_entries for select
  using (true);

create policy "Public gallery viewable by everyone"
  on public.gallery_items for select
  using (true);

-- VISITOR CHAT POLICIES (Each logged-in user can ONLY read/write their OWN thread!)
create policy "Visitor reads own chat thread"
  on public.chat_messages for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Visitor sends message in own thread"
  on public.chat_messages for insert
  to authenticated
  with check (auth.uid() = user_id and sender = 'visitor');

-- OWNER (ADMIN) FULL CONTROL POLICIES (Locked strictly to Aftab's email)
create policy "Owner manages all articles"
  on public.archive_articles for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com');

create policy "Owner manages all voice"
  on public.voice_entries for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com');

create policy "Owner manages all gallery"
  on public.gallery_items for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com');

create policy "Owner reads and replies all chat threads"
  on public.chat_messages for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com');

-- ENABLE REALTIME FOR LIVE CHAT WITH AK
alter publication supabase_realtime add table public.chat_messages;

-- STORAGE BUCKET FOR AUDIO / VIDEO / GALLERY
insert into storage.buckets (id, name, public)
values ('archive-media', 'archive-media', true)
on conflict (id) do nothing;

create policy "Public read archive media"
  on storage.objects for select
  using (bucket_id = 'archive-media');

create policy "Owner uploads archive media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'archive-media'
    and (auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com'
  );

create policy "Owner deletes archive media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'archive-media'
    and (auth.jwt() ->> 'email') = 'help.24x7.ak@gmail.com'
  );
