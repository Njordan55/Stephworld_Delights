import {activeAdmin} from '../src/content/admin-session.mjs';
import assert from 'node:assert/strict';
import {catalogConfig} from '../src/content/config.mjs';
import {fetchCatalog} from '../src/content/supabase.mjs';

const env = {
  CATALOG_TARGET: 'development', SUPABASE_DEV_PROJECT_REF: 'qusdzolrzfbudwzenasy',
  CONTENT_SOURCE: 'supabase', SUPABASE_URL: 'https://qusdzolrzfbudwzenasy.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test-only'
};
assert.equal(catalogConfig({}), null);
assert.equal(catalogConfig({...env, CONTENT_SOURCE: 'static', SUPABASE_URL: 'invalid'}), null);
for (const override of [
  {CONTENT_SOURCE: 'unknown'}, {CATALOG_TARGET: 'production'}, {SUPABASE_DEV_PROJECT_REF: 'other'},
  {SUPABASE_DEV_PROJECT_REF: 'other', SUPABASE_URL: 'https://other.supabase.co'},
  {VERCEL_GIT_COMMIT_REF: 'main'}, {SUPABASE_URL: undefined},
  {SUPABASE_URL: 'http://qusdzolrzfbudwzenasy.supabase.co'}, {SUPABASE_URL: 'https://qusdzolrzfbudwzenasy.supabase.co.evil.example'},
  {SUPABASE_URL: 'https://qusdzolrzfbudwzenasy.supabase.co/path'}, {SUPABASE_PUBLISHABLE_KEY: undefined},
  {SUPABASE_PUBLISHABLE_KEY: 'sb_secret_test-only'}, {SUPABASE_PUBLISHABLE_KEY: 'eyJ.test.jwt'}
]) assert.throws(() => catalogConfig({...env, ...override}));

const config = catalogConfig({...env, VERCEL_ENV: 'preview'});
assert.deepEqual(catalogConfig({...env, VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_REF: 'develop'}), config);
assert.deepEqual(catalogConfig({...env, VERCEL_ENV:'preview', VERCEL_GIT_COMMIT_REF:'feature/admin-authentication'}),config);
assert.deepEqual(catalogConfig({...env, VERCEL_ENV:'preview', VERCEL_GIT_COMMIT_REF:'feature/admin-layout'}),config);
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

const user = {id:'test-user', email_confirmed_at:'2026-12-01'};
assert.equal(await activeAdmin(config, undefined), null);
assert.equal(await activeAdmin(config, 'invalid', async () => new Response(null,{status:401})), null);
for (const profile of [[], [{user_id:'other',active:true,role:'admin'}],
  [{user_id:user.id,active:false,role:'owner'}], [{user_id:user.id,active:true,role:'viewer'}],
  [{user_id:user.id,active:true,role:'owner'}],
  [{user_id:user.id,active:true,role:'admin'}]]) {
  const id = await activeAdmin(config, 'fixture', async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer fixture');
    assert.equal(options.cache, 'no-store');
    assert.equal(options.redirect, 'error');
    if (url === config.origin + '/auth/v1/user') return Response.json(user);
    assert.equal(url, config.origin + '/rest/v1/admin_profiles?select=user_id,active,role&user_id=eq.test-user');
    return Response.json(profile);
  });
  assert.equal(id, profile[0]?.active && ['owner','admin'].includes(profile[0].role) && profile[0].user_id === user.id ? user.id : null);
}
console.log('Administrator session checks passed');

for (const invalid of [{...user,is_anonymous:true},{...user,email_confirmed_at:null}]) {
  assert.equal(await activeAdmin(config,'fixture',async () => Response.json(invalid)),null);
}
await assert.rejects(activeAdmin(config,'fixture',async () => new Response(null,{status:503})),
  {message:'Administrator check unavailable'});
assert.deepEqual(catalogConfig({...env,VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'feature/admin-media-library'}),config);
