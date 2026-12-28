// Read-only acceptance checks for the initial development import.
import assert from 'node:assert/strict';
import {catalogConfig} from '../src/content/config.mjs';
import {fetchCatalog} from '../src/content/supabase.mjs';
import {resolveContent} from '../src/content/model.ts';
import seed from '../src/content/seed.json' with {type:'json'};

const config = catalogConfig(process.env);
assert.ok(config, 'Explicit Supabase mode required');
const data = await fetchCatalog(config);
for (const table of ['products','categories','media_assets','gallery_items','site_settings']) {
  assert.ok(data[table].every(row => row.state === 'published'), table);
}
const expected = structuredClone(seed);
for (const row of expected.product_translations) { row.details ??= null; row.customization ??= null; }
for (const asset of expected.media_assets) asset.path = 'assets' + asset.path;
for (const [table, rows] of Object.entries(expected)) {
  assert.equal(data[table].length, rows.length, table);
}
for (const locale of ['en','fr','de']) {
  assert.deepEqual(resolveContent(data, locale, config.origin),
    resolveContent(expected, locale, config.origin), locale);
}
assert.equal(new Set(data.media_assets.map(m => m.path)).size, 6);
for (const path of new Set(data.media_assets.map(m => m.path))) {
  assert.match(path, /^assets\//);
  const result = await fetch(config.origin + '/storage/v1/object/public/catalog/' + path,
    {method:'HEAD', redirect:'error', signal:AbortSignal.timeout(15000)});
  assert.ok(result.ok, path);
  assert.match(result.headers.get('content-type'), /^(image|video)\//);
}
const profiles = await fetch(config.origin + '/rest/v1/admin_profiles?select=user_id&limit=1',
  {headers:{apikey:config.key}, redirect:'error', signal:AbortSignal.timeout(8000)});
assert.ok([401,403].includes(profiles.status), 'Expected anonymous profile reads to be denied');
console.log('Initial published catalog, translations, storage and profile denial passed');
