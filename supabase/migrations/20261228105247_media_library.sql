begin;
alter table public.media_translations
  add column title text check (length(title)<=160),
  add column description text check (length(description)<=2000),
  add column captions text check (length(captions)<=32000);

-- These details never enter catalog_snapshot, even for published media.
create table public.media_details (
  id public.content_slug primary key references public.media_assets on delete cascade,
  filename text check (length(filename)<=255),
  bytes bigint check (bytes between 1 and 52428800),
  mime text check (mime in ('image/jpeg','image/png','image/webp','video/mp4','video/webm')),
  folder text not null default '' check (length(folder)<=80),
  created_at timestamptz not null default now(),
  revision integer not null default 1
);
alter table public.media_details enable row level security;
revoke all on public.media_details from public,anon,authenticated;
grant select,insert,update,delete on public.media_details to authenticated;
create policy editor on public.media_details for all to authenticated
  using (exists(select from public.admin_profiles where active and user_id=(select auth.uid())))
  with check (exists(select from public.admin_profiles where active and user_id=(select auth.uid())));

-- Object storage is not transactional. Record exact pending removals with
-- the state change, then acknowledge them after the Storage API succeeds.
create table public.media_removals (
  task uuid primary key default gen_random_uuid(),
  asset_id text not null check (asset_id ~ '^m-[0-9a-f-]{36}$'),
  mime text not null,
  version uuid
);
alter table public.media_removals enable row level security;
revoke all on public.media_removals from public,anon,authenticated;
grant select,insert,delete on public.media_removals to authenticated;
create policy editor on public.media_removals for all to authenticated
  using (exists(select from public.admin_profiles where active and user_id=(select auth.uid())))
  with check (exists(select from public.admin_profiles where active and user_id=(select auth.uid())));

create function admin_private.media_used(target text) returns boolean
language sql stable security invoker set search_path='' as $$
  select exists(select from public.categories where cover_id=target)
    or exists(select from public.product_media where media_id=target)
    or exists(select from public.gallery_items where media_id=target)
    or exists(select from public.media_assets where poster_id=target)
$$;
revoke all on function admin_private.media_used(text) from public,anon;
grant execute on function admin_private.media_used(text) to authenticated;

create function public.admin_media_list() returns jsonb
language plpgsql stable security invoker set search_path='' as $$
begin
  if not exists(select from public.admin_profiles where user_id=auth.uid() and active) then
    raise insufficient_privilege;
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(m) || jsonb_build_object(
    'details',to_jsonb(d),'used',admin_private.media_used(m.id),
    'poster',p.path,'translations',coalesce((select jsonb_object_agg(t.locale,to_jsonb(t))
      from public.media_translations t where t.id=m.id),'{}'::jsonb)
  ) order by d.created_at desc nulls last,m.id),'[]'::jsonb)
  from public.media_assets m
  left join public.media_details d on d.id=m.id
  left join public.media_assets p on p.id=m.poster_id
  where not (m.id like '%-poster' and m.path like 'assets/library/%'));
end $$;

-- Keep the poster, translations and parent in one transaction. Revision
-- checks serialize concurrent edits, including publication and deletion.
create function public.admin_media_write(item text, operation text, payload jsonb)
returns void language plpgsql security invoker set search_path='' as $$
declare
  asset public.media_assets%rowtype;
  details public.media_details%rowtype;
  next_state public.content_state;
  folder_path text := 'assets/library/' || item || '/';
  poster text;
  ext text;
  lang text;
  copy_text jsonb;
begin
  if not exists(select from public.admin_profiles where user_id=auth.uid() and active) then
    raise insufficient_privilege;
  end if;
  if operation='create' then
    if item !~ '^m-[0-9a-f-]{36}$' then raise exception 'invalid'; end if;
    ext := case payload->>'mime' when 'video/mp4' then 'mp4' when 'video/webm' then 'webm' else 'webp' end;
    if ext <> 'webp' then
      poster := item || '-poster';
      insert into public.media_assets(id,kind,path,width,height)
      values(poster,'photo',folder_path||'poster.webp',(payload->>'posterWidth')::int,(payload->>'posterHeight')::int);
    end if;
    insert into public.media_assets(id,kind,path,width,height,poster_id,duration_ms,has_audio,audio_codec)
      values(item,payload->>'kind',folder_path||'file.'||ext,(payload->>'width')::int,(payload->>'height')::int,
        poster,(payload->>'duration')::int,(payload->>'audio')::boolean,payload->>'codec');
    insert into public.media_details(id,filename,bytes,mime)
      values(item,payload->>'filename',(payload->>'bytes')::bigint,payload->>'mime');
    return;
  end if;
  select * into strict asset from public.media_assets where id=item for update;
  select * into details from public.media_details where id=item for update;
  if coalesce(details.revision,0) is distinct from (payload->>'revision')::int then raise exception 'conflict'; end if;
  if item like '%-poster' and asset.path like 'assets/library/%' then raise exception 'dependent'; end if;
  if operation='delete' then
    if asset.state='published' or details.filename is null or admin_private.media_used(item)
       or exists(select from public.media_assets where id<>item and path=asset.path) then raise exception 'dependent'; end if;
    insert into public.media_removals(asset_id,mime) values(item,details.mime);
    delete from public.media_assets where id=item;
    if asset.poster_id=item||'-poster' then delete from public.media_assets where id=asset.poster_id; end if;
    return;
  end if;
  if operation is distinct from 'save' then raise exception 'invalid'; end if;
  next_state := (payload->>'state')::public.content_state;
  if next_state<>asset.state then
    if details.filename is null or admin_private.media_used(item) then raise exception 'dependent'; end if;
    if asset.poster_id is not null then
      perform 1 from public.media_assets where id=asset.poster_id for update;
      if exists(select from public.categories where cover_id=asset.poster_id)
        or exists(select from public.gallery_items where media_id=asset.poster_id)
        or exists(select from public.product_media where media_id=asset.poster_id)
        or exists(select from public.media_assets where poster_id=asset.poster_id and id<>item) then
        raise exception 'dependent';
      end if;
    end if;
    ext := case details.mime when 'video/mp4' then 'mp4' when 'video/webm' then 'webm' else 'webp' end;
    if asset.state='published' then
      insert into public.media_removals(asset_id,mime,version)
        values(item,details.mime,split_part(asset.path,'/',4)::uuid);
    end if;
    if next_state='published' then
      folder_path := folder_path || (payload->>'version')::uuid || '/';
    end if;
    update public.media_assets set state=next_state,path=folder_path||'file.'||ext where id=item;
    update public.media_assets set state=next_state,path=folder_path||'poster.webp' where id=asset.poster_id;
  end if;
  foreach lang in array array['en','fr','de'] loop
    copy_text := payload->'translations'->lang;
    if nullif(trim(copy_text->>'alt'),'') is null then
      if asset.state='published' then
      insert into public.media_removals(asset_id,mime,version)
        values(item,details.mime,split_part(asset.path,'/',4)::uuid);
    end if;
    if next_state='published' then raise exception 'missing_alt'; end if;
      delete from public.media_translations where id in (item,asset.poster_id) and locale=lang;
    else
      insert into public.media_translations(id,locale,alt,title,description,captions)
        values(item,lang,copy_text->>'alt',copy_text->>'title',copy_text->>'description',copy_text->>'captions')
        on conflict(id,locale) do update set alt=excluded.alt,title=excluded.title,
          description=excluded.description,captions=excluded.captions;
      if asset.poster_id is not null then
        insert into public.media_translations(id,locale,alt) values(asset.poster_id,lang,copy_text->>'alt')
          on conflict(id,locale) do update set alt=excluded.alt;
      end if;
    end if;
  end loop;
  insert into public.media_details(id,folder) values(item,payload->>'folder')
    on conflict(id) do update set folder=excluded.folder,revision=public.media_details.revision+1;
end $$;
revoke all on function public.admin_media_list(), public.admin_media_write(text,text,jsonb) from public,anon;
grant execute on function public.admin_media_list(), public.admin_media_write(text,text,jsonb) to authenticated;
commit;
