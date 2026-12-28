// Operator-only bootstrap. Run after project review, outside Next and Vercel.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {catalogConfig} from '../src/content/config.mjs';
import seed from '../src/content/seed.json' with {type:'json'};

const env = process.env;
const config = catalogConfig({...env, CONTENT_SOURCE: 'supabase'});
const secret = env.SUPABASE_SECRET_KEY;
if (env.VERCEL || !config || !secret?.startsWith('sb_secret_') ||
    process.argv[2] !== '--prepare=' + env.SUPABASE_DEV_PROJECT_REF) {
  throw new Error('Local operator credentials and explicit --prepare=<development-ref> required');
}
async function storage(path, method = 'GET', body, type = 'application/json') {
  const result = await fetch(config.origin + '/storage/v1/' + path, {
    method, headers: {apikey: secret, 'Content-Type': type}, body,
    redirect: 'error', signal: AbortSignal.timeout(30000)
  });
  if (!result.ok) throw new Error('Storage operation failed: ' + method + ' ' + path + ' ' + result.status);
  return result;
}

const existing = await (await storage('bucket')).json();
const mime = ['image/jpeg','image/png','image/webp','video/mp4','video/webm'];
for (const name of ['catalog-drafts','catalog']) {
  const spec = {id:name, name, public:name === 'catalog', file_size_limit: 52428800, allowed_mime_types:mime};
  const found = existing.find(b => b.id === name);
  if (!found) await storage('bucket','POST',JSON.stringify(spec));
  const bucket = await (await storage('bucket/' + name)).json();
  if (bucket.public !== spec.public || Number(bucket.file_size_limit) !== spec.file_size_limit ||
      bucket.allowed_mime_types?.slice().sort().join() !== [...mime].sort().join()) {
    throw new Error('Check existing bucket configuration: ' + name);
  }
}
for (const path of new Set(seed.media_assets.map(a => a.path))) {
  const bytes = await readFile(new URL('../public' + path, import.meta.url));
  const target = 'catalog/assets' + path;
  const url = config.origin + '/storage/v1/object/public/' + target;
  const read = () => fetch(url, {redirect:'error', signal:AbortSignal.timeout(15000)});
  let result = await read();
  if ([400,404].includes(result.status)) {
    await storage('object/' + target, 'POST', bytes, path.endsWith('.png') ? 'image/png' : 'image/jpeg');
    result = await read();
  }
  const digest = value => createHash('sha256').update(value).digest('hex');
  if (!result.ok || digest(new Uint8Array(await result.arrayBuffer())) !== digest(bytes)) {
    throw new Error('Published asset verification failed: ' + path);
  }
}
console.log('Bucket configuration and published photo bytes verified');
