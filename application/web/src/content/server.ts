import 'server-only';
import {cache} from 'react';
import {connection} from 'next/server';
import seed from './seed.json';
import {resolveContent, type Snapshot} from './model';

export const getContent = cache(async (locale: string) => {
  await connection();
  const source = process.env.CONTENT_SOURCE ?? 'static';
  if (source === 'static') return resolveContent(seed as Snapshot, locale);
  const origin = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (source !== 'supabase' || !origin || new URL(origin).protocol !== 'https:' ||
      new URL(origin).origin !== origin || !key?.startsWith('sb_publishable_')) {
    throw new Error('Invalid public catalog configuration');
  }
  const response = await fetch(origin + '/rest/v1/rpc/catalog_snapshot', {
    method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'},
    body: '{}', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error('Catalog unavailable (' + response.status + ')');
  return resolveContent(await response.json(), locale, origin);
});
