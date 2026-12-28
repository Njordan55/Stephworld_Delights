// Server callers must supply the current request's access token on every check.
// Never use this session for the public snapshot or substitute an operator key.
/** @param {{origin:string,key:string}} config @param {string | undefined} token */
export async function adminIdentity({origin, key}, token, request = fetch) {
  if (!token || /\s/.test(token)) return null;
  /** @param {string} path */
  async function read(path) {
    const response = await request(origin + path, {
      headers: {apikey: key, Authorization: 'Bearer ' + token},
      cache: 'no-store', credentials: 'omit', redirect: 'error',
      signal: AbortSignal.timeout(8000)
    });
    if ([401,403].includes(response.status)) return null;
    if (!response.ok) throw new Error('Administrator check unavailable');
    return response.json();
  }
  const user = await read('/auth/v1/user');
  if (!user?.id || user.is_anonymous || !user.email_confirmed_at) return null;
  const profiles = await read('/rest/v1/admin_profiles?select=user_id,active,role&user_id=eq.' +
    encodeURIComponent(user.id));
  return Array.isArray(profiles) && profiles.length === 1 &&
    profiles[0]?.user_id === user.id && profiles[0].active === true &&
    ['admin','owner'].includes(profiles[0].role)
    ? {id:user.id,role:profiles[0].role === 'owner' ? 'owner' : 'admin',email:typeof user.email === 'string' ? user.email : ''} : null;
}

export async function activeAdmin(config, token, request = fetch) {
  return (await adminIdentity(config,token,request))?.id ?? null;
}
