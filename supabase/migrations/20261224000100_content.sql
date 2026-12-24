begin;
create type public.content_state as enum ('draft','published','archived');
create domain public.content_slug as text check (value ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
create domain public.content_locale as text check (value in ('en','fr','de'));

create table public.admin_profiles (
  user_id uuid primary key references auth.users on delete cascade,
  active boolean not null default false
);
alter table public.admin_profiles enable row level security;
revoke all on public.admin_profiles from public, anon, authenticated;
grant select on public.admin_profiles to authenticated;
create policy own_profile on public.admin_profiles for select to authenticated using (user_id = auth.uid());

create table public.media_assets (
  id content_slug primary key,
  state content_state not null default 'draft',
  kind text not null check (kind in ('photo','video','clip')),
  path text not null check (path ~ '^(/(branding|images)/|assets/)[a-zA-Z0-9_/-]+[.](jpg|jpeg|png|webp|mp4|webm)$'),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  crop jsonb,
  example boolean not null default false,
  ai boolean not null default false check (not ai or example),
  poster_id content_slug,
  poster_kind text generated always as ('photo'::text) stored,
  unique (id,kind),
  foreign key (poster_id,poster_kind) references public.media_assets(id,kind),
  duration_ms integer check (duration_ms > 0),
  has_audio boolean,
  audio_codec text,
  check (has_audio is true or audio_codec is null),
  check (case when kind = 'photo' then
    path ~ '[.](jpg|jpeg|png|webp)$' and poster_id is null and duration_ms is null and has_audio is null
    else path ~ '[.](mp4|webm)$' and poster_id is not null and poster_id <> id and duration_ms is not null and has_audio is not null end)
);
create table public.categories (
  id content_slug primary key, slug content_slug unique not null,
  state content_state not null default 'draft', position integer not null default 0,
  cover_id content_slug references public.media_assets, custom_inquiry boolean not null default false
);
create table public.products (
  id content_slug primary key, slug content_slug unique not null,
  category_id content_slug not null references public.categories,
  state content_state not null default 'draft', position integer not null default 0,
  featured boolean not null default false
);
create table public.product_media (
  product_id content_slug references public.products on delete cascade,
  media_id content_slug not null references public.media_assets,
  position integer, primary key(product_id,position), unique(product_id,media_id)
);
create table public.gallery_items (
  id content_slug primary key, category_id content_slug references public.categories,
  media_id content_slug not null references public.media_assets,
  state content_state not null default 'draft', position integer not null default 0,
  homepage boolean not null default false
);
create table public.site_settings (
  id content_slug primary key, value text not null, state content_state not null default 'draft'
);
create table public.category_translations (
  id content_slug references public.categories on delete cascade, locale content_locale,
  label text not null check (trim(label) <> ''), description text not null, primary key(id,locale)
);
create table public.product_translations (
  id content_slug references public.products on delete cascade, locale content_locale,
  name text not null check (trim(name) <> ''), description text not null,
  details text, customization text, primary key(id,locale)
);
create table public.media_translations (
  id content_slug references public.media_assets on delete cascade, locale content_locale,
  alt text not null check (trim(alt) <> ''), primary key(id,locale)
);
create table public.gallery_translations (
  id content_slug references public.gallery_items on delete cascade, locale content_locale,
  title text, description text, primary key(id,locale)
);

-- Parent visibility propagates through RLS, including direct REST requests.
do $$
declare t text; predicate text;
begin
  for t,predicate in select * from (values
    ('categories', 'state = ''published'''),
    ('products', 'state = ''published'' and category_id in (select id from public.categories)'),
    ('media_assets', 'state = ''published'''),
    ('gallery_items', 'state = ''published'' and media_id in (select id from public.media_assets) and (category_id is null or category_id in (select id from public.categories))'),
    ('site_settings', 'state = ''published'''),
    ('category_translations','id in (select id from public.categories)'),
    ('product_translations','id in (select id from public.products)'),
    ('media_translations','id in (select id from public.media_assets)'),
    ('gallery_translations','id in (select id from public.gallery_items)'),
    ('product_media','product_id in (select id from public.products) and media_id in (select id from public.media_assets)')
  ) as rules(tbl,condition) loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public,anon,authenticated',t);
    execute format('grant select on public.%I to anon,authenticated',t);
    execute format('grant insert,update,delete on public.%I to authenticated',t);
    execute format('create policy published on public.%I for select to anon,authenticated using (%s)',t,predicate);
    execute format('create policy editor on public.%I for all to authenticated
      using (exists (select 1 from public.admin_profiles where user_id=auth.uid() and active))
      with check (exists (select 1 from public.admin_profiles where user_id=auth.uid() and active))',t);
  end loop;
end $$;

-- One consistent, anonymous-only read for the small public catalog.
create function public.catalog_snapshot() returns jsonb language sql stable security invoker
set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'categories', (select coalesce(jsonb_agg(c),'[]') from categories c),
    'category_translations', (select coalesce(jsonb_agg(c),'[]') from category_translations c),
    'products', (select coalesce(jsonb_agg(p),'[]') from products p),
    'product_translations', (select coalesce(jsonb_agg(p),'[]') from product_translations p),
    'product_media', (select coalesce(jsonb_agg(m),'[]') from product_media m),
    'media_assets', (select coalesce(jsonb_agg(m),'[]') from media_assets m),
    'media_translations', (select coalesce(jsonb_agg(m),'[]') from media_translations m),
    'gallery_items', (select coalesce(jsonb_agg(g),'[]') from gallery_items g),
    'gallery_translations', (select coalesce(jsonb_agg(g),'[]') from gallery_translations g),
    'site_settings', (select coalesce(jsonb_agg(s),'[]') from site_settings s)
  )
$$;
revoke all on function public.catalog_snapshot() from public,authenticated;
grant execute on function public.catalog_snapshot() to anon;

-- Buckets are configured separately. Only approved derivatives belong in catalog.
create policy catalog_admin on storage.objects for all to authenticated
  using (bucket_id in ('catalog-drafts','catalog') and exists
    (select 1 from public.admin_profiles where user_id=auth.uid() and active))
  with check (bucket_id in ('catalog-drafts','catalog') and name like 'assets/%' and exists
    (select 1 from public.admin_profiles where user_id=auth.uid() and active));
commit;
