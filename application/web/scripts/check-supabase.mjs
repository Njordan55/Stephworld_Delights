import assert from 'node:assert/strict';
import {catalogConfig} from '../src/content/config.mjs';
import {fetchCatalog} from '../src/content/supabase.mjs';

const env = {
  CONTENT_SOURCE: 'supabase', SUPABASE_URL: 'https://fixture.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test-only'
};
assert.equal(catalogConfig({}), null);
assert.equal(catalogConfig({...env, CONTENT_SOURCE: 'static', SUPABASE_URL: 'invalid'}), null);
for (const override of [
  {CONTENT_SOURCE: 'unknown'}, {VERCEL_ENV: 'production'}, {SUPABASE_URL: undefined},
  {SUPABASE_URL: 'http://fixture.supabase.co'}, {SUPABASE_URL: 'https://fixture.supabase.co.evil.example'},
  {SUPABASE_URL: 'https://fixture.supabase.co/path'}, {SUPABASE_PUBLISHABLE_KEY: undefined},
  {SUPABASE_PUBLISHABLE_KEY: 'sb_secret_test-only'}, {SUPABASE_PUBLISHABLE_KEY: 'eyJ.test.jwt'}
]) assert.throws(() => catalogConfig({...env, ...override}));

const config = catalogConfig({...env, VERCEL_ENV: 'preview'});
const result = await fetchCatalog(config, async (url, options) => {
  assert.equal(url, env.SUPABASE_URL + '/rest/v1/rpc/catalog_snapshot');
  assert.deepEqual(options.headers, {apikey: env.SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json'});
  assert.equal(options.credentials, 'omit');
  assert.equal(options.redirect, 'error');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.method, 'POST');
  return Response.json({products: []});
});
assert.deepEqual(result, {products: []});
await assert.rejects(fetchCatalog(config, async () => new Response('private failure', {status: 403})),
  {message: 'Catalog unavailable (403)'});
console.log('Offline Supabase configuration and RPC checks passed');
