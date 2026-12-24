import 'server-only';
import {catalogConfig} from './config.mjs';
import {fetchCatalog} from './supabase.mjs';
import {cache} from 'react';
import {connection} from 'next/server';
import seed from './seed.json';
import {resolveContent, type Snapshot} from './model';

export const getContent = cache(async (locale: string) => {
  await connection();
  const config = catalogConfig(process.env);
  if (!config) return resolveContent(seed as Snapshot, locale);
  const snapshot: Snapshot = await fetchCatalog(config);
  return resolveContent(snapshot, locale, config.origin);
});
