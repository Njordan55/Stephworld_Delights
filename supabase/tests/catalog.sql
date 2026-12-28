-- Run as migration owner in a dedicated development SQL session. Never commits.
begin;
insert into public.categories(id,slug,state) values ('probe-category','probe-category','published');
insert into public.products(id,slug,category_id) values ('probe-item','probe-item','probe-category');
insert into public.product_translations(id,locale,name,description) values ('probe-item','en','Probe','Test');
set local role anon;
do $$
begin
  if exists(select from public.products where id='probe-item')
    or exists(select from public.product_translations where id='probe-item')
    or has_table_privilege('public.admin_profiles','select')
    or has_table_privilege('public.products','insert') then
    raise exception 'anonymous access exceeds published reads';
  end if;
end $$;
reset role;
update public.products set state='published' where id='probe-item';
set local role anon;
do $$
begin
  if not (public.catalog_snapshot()->'products' @> '[{"id":"probe-item"}]'::jsonb) then
    raise exception 'published product missing';
  end if;
end $$;
reset role;
update public.products set state='archived' where id='probe-item';
set local role anon;
do $$
begin
  if public.catalog_snapshot()->'products' @> '[{"id":"probe-item"}]'::jsonb
    or exists(select from public.product_translations where id='probe-item') then
    raise exception 'archived product visible';
  end if;
end $$;
reset role;
set local role authenticated;
do $$
begin
  begin
    insert into public.categories(id,slug) values ('unauthorized','unauthorized');
    raise exception 'unprivileged category insert succeeded';
  exception when insufficient_privilege then null;
  end;
  if has_table_privilege('public.admin_profiles','insert') or has_table_privilege('public.admin_profiles','update') then
    raise exception 'profile escalation permitted';
  end if;
end $$;
reset role;
-- Simulate verified JWT claims inside this transaction only.
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
insert into auth.users(id) values (auth.uid());
insert into public.admin_profiles(user_id,active) values (auth.uid(),true);
set local role authenticated;
insert into public.categories(id,slug) values ('probe-admin','probe-admin');
do $$
begin
  if not exists(select from public.products where id='probe-item' and state='archived') then
    raise exception 'admin missing archived row';
  end if;
end $$;
reset role;
update public.admin_profiles set active=false where user_id=auth.uid();
set local role authenticated;
do $$
begin
  if exists(select from public.categories where id='probe-admin') then
    raise exception 'revoked administrator sees draft';
  end if;
  update public.categories set state='published' where id='probe-admin';
  if found then raise exception 'revoked administrator can publish'; end if;
end $$;
rollback;
