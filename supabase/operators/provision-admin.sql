-- Operator only. Replace all three placeholders in a private SQL session.
-- Confirm the project, identity and approved role independently before running.
-- An existing profile is never promoted or reactivated by this script.
do $$
declare
  target uuid := '<auth-uuid>';
  address text := '<verified-address>';
  approved_role text := '<owner-or-admin>';
begin
  if approved_role not in ('owner','admin') then raise exception 'Invalid role'; end if;
  insert into public.admin_profiles(user_id,role,active)
    select id,approved_role,true from auth.users
    where id=target and lower(email)=lower(address)
      and (invited_at is not null or email_confirmed_at is not null)
      and not is_anonymous and deleted_at is null
      and (banned_until is null or banned_until <= now());
  if not found then raise exception 'No matching invited or verified account'; end if;
end $$;
