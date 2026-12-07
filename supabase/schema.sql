-- ============================================================================
-- Rory Regentina Portfolio — Full Supabase Schema (Idempotent)
-- Includes: Categories, Articles, Page Visits (Visitors), Likes & Comments
-- Run this script in your Supabase SQL Editor.
-- ============================================================================

-- 1. Categories Table (Dynamic, manageable from /cms)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

-- Seed starter categories safely
insert into public.categories (name, slug, description)
values
  ('SEO Content', 'seo-content', 'Search-first articles, topic clusters, and conversion copy.'),
  ('Travel Storytelling', 'travel-storytelling', 'Experience-led dispatches, routes, and destination guides.'),
  ('AI Editorial', 'ai-editorial', 'Human editorial review and AI-assisted content workflows.'),
  ('Website Copy', 'website-copy', 'Homepage, service, and landing page messaging.'),
  ('Case Study', 'case-study', 'Editorial growth breakdowns and client outcomes.')
on conflict (slug) do nothing;

-- 2. Articles Table
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'SEO Content',
  tags text[] not null default '{}',
  cover_image text,
  seo_title text,
  seo_description text,
  reading_time_minutes integer not null default 3,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  views_count integer not null default 0,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe column upgrades if table already existed
alter table public.articles add column if not exists likes_count integer not null default 0;
alter table public.articles add column if not exists comments_count integer not null default 0;

create index if not exists idx_articles_status_published_at
  on public.articles (status, published_at desc);

create index if not exists idx_articles_slug
  on public.articles (slug);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row
  execute function public.set_updated_at();

-- 3. Article Likes Table (1 like per browser session per article)
create table if not exists public.article_likes (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  session_id text not null,
  created_at timestamptz not null default now(),
  unique (article_id, session_id)
);

create index if not exists idx_article_likes_article_id
  on public.article_likes (article_id);

-- 4. Article Comments Table
create table if not exists public.article_comments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 1 and 80),
  content text not null check (char_length(trim(content)) between 1 and 2000),
  status text not null default 'approved' check (status in ('approved', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists idx_article_comments_article_created
  on public.article_comments (article_id, created_at desc);

-- Keep articles.comments_count automatically synced
create or replace function public.sync_article_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_id uuid;
begin
  target_id := coalesce(new.article_id, old.article_id);
  update public.articles
  set comments_count = (
    select count(*)::integer
    from public.article_comments
    where article_id = target_id
      and status = 'approved'
  )
  where id = target_id;
  return null;
end;
$$;

drop trigger if exists trg_sync_article_comments_count on public.article_comments;
create trigger trg_sync_article_comments_count
  after insert or update of status or delete on public.article_comments
  for each row
  execute function public.sync_article_comments_count();

-- 5. Page Visits / Visitor Analytics Table
create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  path text not null,
  article_id uuid references public.articles(id) on delete set null,
  article_slug text,
  referrer text,
  device_type text not null default 'desktop',
  visited_at timestamptz not null default now()
);

create index if not exists idx_page_visits_visited_at
  on public.page_visits (visited_at desc);

create index if not exists idx_page_visits_path
  on public.page_visits (path);

create index if not exists idx_page_visits_article_id
  on public.page_visits (article_id);

-- 6. Grants + Row Level Security (RLS)
grant usage on schema public to anon, authenticated;

grant select on public.categories to anon;
grant all on public.categories to authenticated;

grant select on public.articles to anon;
grant all on public.articles to authenticated;

grant select on public.article_likes to anon, authenticated;

grant select, insert on public.article_comments to anon;
grant all on public.article_comments to authenticated;

grant insert on public.page_visits to anon, authenticated;
grant select on public.page_visits to authenticated;

alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.article_likes enable row level security;
alter table public.article_comments enable row level security;
alter table public.page_visits enable row level security;

-- Categories Policies
drop policy if exists "Anyone can read categories" on public.categories;
create policy "Anyone can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated admin full access on categories" on public.categories;
create policy "Authenticated admin full access on categories"
  on public.categories
  for all
  to authenticated
  using (true)
  with check (true);

-- Articles Policies
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles"
  on public.articles
  for select
  to anon
  using (status = 'published');

drop policy if exists "Authenticated admin full access on articles" on public.articles;
create policy "Authenticated admin full access on articles"
  on public.articles
  for all
  to authenticated
  using (true)
  with check (true);

-- Article Likes Policies (reads allowed for session check; writes go through toggle_article_like RPC)
drop policy if exists "Public can read article likes" on public.article_likes;
create policy "Public can read article likes"
  on public.article_likes
  for select
  to anon, authenticated
  using (true);

-- Article Comments Policies
drop policy if exists "Public can read approved comments on published articles" on public.article_comments;
create policy "Public can read approved comments on published articles"
  on public.article_comments
  for select
  to anon
  using (
    status = 'approved'
    and exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );

drop policy if exists "Public can post approved comments on published articles" on public.article_comments;
create policy "Public can post approved comments on published articles"
  on public.article_comments
  for insert
  to anon, authenticated
  with check (
    status = 'approved'
    and exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );

drop policy if exists "Authenticated admin full access on comments" on public.article_comments;
create policy "Authenticated admin full access on comments"
  on public.article_comments
  for all
  to authenticated
  using (true)
  with check (true);

-- Page Visits Policies
drop policy if exists "Anyone can record page visits" on public.page_visits;
create policy "Anyone can record page visits"
  on public.page_visits
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admin can read page visits" on public.page_visits;
create policy "Authenticated admin can read page visits"
  on public.page_visits
  for select
  to authenticated
  using (true);

-- 7. Atomic RPCs for View Counter & Like Toggle (safe for public anon callers)
create or replace function public.increment_article_view(p_article_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.articles
  set views_count = views_count + 1
  where id = p_article_id
    and status = 'published';
end;
$$;

grant execute on function public.increment_article_view(uuid) to anon, authenticated;

create or replace function public.toggle_article_like(p_article_id uuid, p_session_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  already_liked boolean;
  new_count integer;
begin
  -- Ensure target article is published
  if not exists (
    select 1 from public.articles
    where id = p_article_id and status = 'published'
  ) then
    raise exception 'Article not available for likes';
  end if;

  select exists (
    select 1 from public.article_likes
    where article_id = p_article_id and session_id = p_session_id
  ) into already_liked;

  if already_liked then
    delete from public.article_likes
    where article_id = p_article_id and session_id = p_session_id;
  else
    insert into public.article_likes (article_id, session_id)
    values (p_article_id, p_session_id)
    on conflict (article_id, session_id) do nothing;
  end if;

  select count(*)::integer into new_count
  from public.article_likes
  where article_id = p_article_id;

  update public.articles
  set likes_count = new_count
  where id = p_article_id;

  return jsonb_build_object(
    'liked', not already_liked,
    'likes_count', new_count
  );
end;
$$;

grant execute on function public.toggle_article_like(uuid, text) to anon, authenticated;

-- 8. Supabase Storage Bucket & Policies for Article Cover Images
insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view article images" on storage.objects;
create policy "Public can view article images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'article-images');

drop policy if exists "Authenticated admin can upload article images" on storage.objects;
create policy "Authenticated admin can upload article images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'article-images');

drop policy if exists "Authenticated admin can update article images" on storage.objects;
create policy "Authenticated admin can update article images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'article-images')
  with check (bucket_id = 'article-images');

drop policy if exists "Authenticated admin can delete article images" on storage.objects;
create policy "Authenticated admin can delete article images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'article-images');
