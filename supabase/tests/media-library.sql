-- Development owner session only. Uses only transient synthetic identities.
begin;
select set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
insert into auth.users(id,email_confirmed_at) values(auth.uid(),now());
select set_config('request.jwt.claims',json_build_object('sub',auth.uid(),'session_id',gen_random_uuid())::text,true);
insert into auth.sessions(id,user_id) values((auth.jwt()->>'session_id')::uuid,auth.uid());
insert into public.admin_profiles(user_id,active) values(auth.uid(),true);
set local role authenticated;
do $$
declare
  target text:='m-'||gen_random_uuid();
  placement text:='test-'||gen_random_uuid();
begin
  perform public.admin_media_write(target,'create','{"kind":"photo","mime":"image/png","bytes":42,"filename":"test.png","width":4,"height":6}');
  insert into public.gallery_items(id,media_id) values(placement,target);
  begin
    perform public.admin_media_write(target,'delete','{"revision":1}');
    raise exception 'referenced object was deleted';
  exception when raise_exception then
    if sqlerrm<>'dependent' then raise; end if;
  end;
  begin
    perform public.admin_media_write(target,'save','{"revision":1,"state":"archived"}');
    raise exception 'referenced object was archived';
  exception when raise_exception then
    if sqlerrm<>'dependent' then raise; end if;
  end;
  if exists(select from public.media_removals where asset_id=target) then raise exception 'unsafe cleanup'; end if;
end $$;
reset role;
update public.admin_profiles set active=false where user_id=auth.uid();
set local role authenticated;
do $$
begin
  begin
    perform public.admin_media_list();
    raise exception 'inactive identity read the library';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role anon;
do $$
begin
  if has_table_privilege('public.media_details','select') or has_table_privilege('public.media_removals','select')
    or has_function_privilege('public.admin_media_write(text,text,jsonb)','execute')
    or has_function_privilege('public.admin_media_list()','execute') then raise exception 'anonymous media grant'; end if;
end $$;
rollback;
