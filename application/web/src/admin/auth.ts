import 'server-only';
import {catalogConfig} from '@/content/config.mjs';
import {adminIdentity} from '@/content/admin-session.mjs';

type Config = NonNullable<ReturnType<typeof catalogConfig>>;
type Grant = {access_token?: string; expires_in?: number};

async function auth(config: Config, path: string, body: object, token?: string, method = 'POST') {
  return fetch(config.origin + '/auth/v1/' + path, {
    method, body: JSON.stringify(body), cache:'no-store', credentials:'omit',
    redirect:'error', signal:AbortSignal.timeout(10000),
    headers:{apikey:config.key, 'Content-Type':'application/json',
      ...(token ? {Authorization:'Bearer ' + token} : {})}
  });
}

export async function endSession(config: Config, token: string, scope = 'local') {
  const response = await auth(config, 'logout?scope=' + scope, {}, token);
  return response.ok || response.status === 401 || response.status === 403;
}

type Outcome = {notice: 'failed'|'sent'|'updated'} | {token:string; lifetime:number};
export async function authenticate(config: Config, flow: string, data: FormData): Promise<Outcome> {
  const field = (name:string) => {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
  };
  const failed = {notice:'failed'} as const;
  const email = field('email').trim();
  const password = field('password');
  const login = flow === 'login';
  if (login || flow === 'recover') {
    if (!email || email.length > 254) return failed;
    if (flow === 'recover') {
      // The response must not disclose whether the address has an account.
      await auth(config, 'recover', {email});
      return {notice:'sent'};
    }
  } else if (!['invite','reset'].includes(flow) || password.length < 12 ||
      password !== field('confirm') || !/^[\w-]{32,256}$/.test(field('code'))) return failed;
  if (!password || Buffer.byteLength(password) > 72) return failed;
  const grant = login
    ? await auth(config,'token?grant_type=password',{email,password})
    : await auth(config,'verify',{type:flow === 'invite' ? 'invite' : 'recovery',token_hash:field('code')});
  if (!grant.ok) return failed;
  const {access_token:token, expires_in:seconds}: Grant = await grant.json();
  if (!token) return failed;
  let keep = false;
  try {
    if (!await adminIdentity(config,token)) return failed;
    if (!login) {
      const updated = await auth(config,'user',{password},token,'PUT');
      return updated.ok ? {notice:'updated'} : failed;
    }
    if (!seconds || !Number.isSafeInteger(seconds) || seconds <= 0) return failed;
    keep = true;
    return {token,lifetime:Math.min(seconds,3600)};
  } finally {
    if (!keep) await endSession(config,token).catch(() => false);
  }
}
