import 'server-only';
import {cache} from 'react';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {catalogConfig} from '@/content/config.mjs';
import {adminIdentity} from '@/content/admin-session.mjs';

export const secureCookie = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
export const cookieName = secureCookie ? '__Host-swd-admin' : 'swd-admin';
export const cookieOptions = {httpOnly:true, secure:secureCookie, sameSite:'lax', path:'/'} as const;

// React memoizes within this render only. A new request always revalidates.
export const currentAdmin = cache(async function currentAdmin() {
  const config = catalogConfig(process.env);
  const token = (await cookies()).get(cookieName)?.value;
  if (!config || !token) return null;
  try {
    return await adminIdentity(config, token);
  } catch {
    return null;
  }
});

export async function requireAdmin(locale: string) {
  const admin = await currentAdmin();
  if (!admin) redirect('/' + locale + '/admin/login');
  return admin;
}
