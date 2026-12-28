'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {hasLocale} from 'next-intl';
import {routing} from '@/i18n/routing';
import {catalogConfig} from '@/content/config.mjs';
import {endSession} from '@/admin/auth';
import {cookieName,cookieOptions,currentAdmin} from '@/admin/session';

export async function logout(data:FormData) {
  const locale = data.get('locale');
  if (typeof locale !== 'string' || !hasLocale(routing.locales,locale)) return;
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  const config = catalogConfig(process.env);
  let notice = '';
  if (token && config && await currentAdmin()) {
    if (!await endSession(config,token).catch(() => false)) notice = '?notice=localOnly';
  }
  jar.set(cookieName,'',{...cookieOptions,maxAge:0});
  redirect('/' + locale + '/admin/login' + notice);
}
