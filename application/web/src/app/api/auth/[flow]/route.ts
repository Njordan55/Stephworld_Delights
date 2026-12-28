import {NextRequest, NextResponse} from 'next/server';
import {hasLocale} from 'next-intl';
import {routing} from '@/i18n/routing';
import {catalogConfig} from '@/content/config.mjs';
import {authenticate} from '@/admin/auth';
import {cookieName, cookieOptions} from '@/admin/session';

export async function POST(request:NextRequest, context:{params:Promise<{flow:string}>}) {
  const {flow} = await context.params;
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  const local = !process.env.VERCEL && host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const sameOrigin = host && (origin === 'https://' + host || (local && origin === 'http://' + host));
  if (!sameOrigin || !request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    return new Response(null,{status:403});
  }
  if (!['login','recover','reset','invite'].includes(flow)) return new Response(null,{status:404});
  const data = await request.formData();
  const locale = data.get('locale');
  if (typeof locale !== 'string' || !hasLocale(routing.locales,locale)) return new Response(null,{status:400});
  const root = '/' + locale + '/admin';
  function back(path:string) {
    return new NextResponse(null,{status:303,headers:{Location:root + path,'Cache-Control':'private, no-store'}});
  }
  try {
    const config = catalogConfig(process.env);
    if (!config) return back('/login?notice=unavailable');
    const result = await authenticate(config, flow, data);
    if ('notice' in result) return back('/login?notice=' + result.notice);
    const response = back('');
    response.cookies.set(cookieName,result.token,{...cookieOptions,maxAge:result.lifetime});
    return response;
  } catch {
    return back('/login?notice=unavailable');
  }
}
