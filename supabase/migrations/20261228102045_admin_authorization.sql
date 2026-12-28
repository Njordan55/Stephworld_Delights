begin;
alter table public.admin_profiles add column role text not null default 'admin'
  check (role in ('owner','admin'));
-- Keep role grants out of user metadata and out of client write permissions.
create schema admin_private;
revoke all on schema admin_private from public, anon, authenticated;
grant usage on schema admin_private to authenticated;

-- A signed JWT can outlive logout. Bind profile visibility to the current
-- session so every existing editor and Storage policy inherits this check.
create function admin_private.session_active() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.sessions s join auth.users u on u.id = s.user_id
    where s.user_id = auth.uid()
      and s.id = (auth.jwt()->>'session_id')::uuid
      and (s.not_after is null or s.not_after > now())
      and u.email_confirmed_at is not null and not u.is_anonymous
      and (u.banned_until is null or u.banned_until <= now())
  )
$$;
revoke all on function admin_private.session_active() from public, anon, authenticated;
grant execute on function admin_private.session_active() to authenticated;
alter policy own_profile on public.admin_profiles to authenticated
  using (user_id = (select auth.uid()) and (select admin_private.session_active()));
commit;
