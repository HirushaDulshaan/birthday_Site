-- Birthday Wishlist tables for Chapter 23

create table if not exists public.wishlist_settings (
  id text primary key default 'default',
  recipient_name text not null default 'My Love',
  updated_at timestamptz not null default now()
);

insert into public.wishlist_settings (id, recipient_name)
values ('default', 'My Love')
on conflict (id) do nothing;

create table if not exists public.wishes (
  id text primary key,
  title text not null,
  category text not null default 'surprise',
  priority text not null default 'dream',
  price text,
  link text,
  notes text,
  starred boolean not null default false,
  purchased boolean not null default false,
  admin_note text,
  created_at bigint not null
);

create index if not exists wishes_created_at_idx on public.wishes (created_at desc);

-- Enable Row Level Security
alter table public.wishlist_settings enable row level security;
alter table public.wishes enable row level security;

-- Explicit grants for Data API access
grant select, insert, update, delete on public.wishlist_settings to anon, authenticated;
grant select, insert, update, delete on public.wishes to anon, authenticated;

-- RLS Policies
drop policy if exists "Allow public read settings" on public.wishlist_settings;
create policy "Allow public read settings"
  on public.wishlist_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public update settings" on public.wishlist_settings;
create policy "Allow public update settings"
  on public.wishlist_settings for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public insert settings" on public.wishlist_settings;
create policy "Allow public insert settings"
  on public.wishlist_settings for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public read wishes" on public.wishes;
create policy "Allow public read wishes"
  on public.wishes for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert wishes" on public.wishes;
create policy "Allow public insert wishes"
  on public.wishes for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update wishes" on public.wishes;
create policy "Allow public update wishes"
  on public.wishes for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public delete wishes" on public.wishes;
create policy "Allow public delete wishes"
  on public.wishes for delete
  to anon, authenticated
  using (true);
