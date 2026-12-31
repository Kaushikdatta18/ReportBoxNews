create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null,
  image_url text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  author text not null default 'Report Box',
  is_breaking boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.categories (name, slug) values
('বাংলাদেশ','bangladesh'),
('আন্তর্জাতিক','international'),
('রাজনীতি','politics'),
('খেলাধুলা','sports'),
('প্রযুক্তি','technology'),
('ব্যবসা','business')
on conflict (slug) do nothing;

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.news enable row level security;

create or replace function public.is_reportbox_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
for select using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories
for all using (public.is_reportbox_admin())
with check (public.is_reportbox_admin());

drop policy if exists "Public can read published news" on public.news;
create policy "Public can read published news" on public.news
for select using (is_published = true or public.is_reportbox_admin());

drop policy if exists "Admins manage news" on public.news;
create policy "Admins manage news" on public.news
for all using (public.is_reportbox_admin())
with check (public.is_reportbox_admin());

drop policy if exists "Admins can read own admin row" on public.admins;
create policy "Admins can read own admin row" on public.admins
for select using (user_id = auth.uid());
