// Print a transactional, insert-only bootstrap script. Never connects to a database.
import seed from '../src/content/seed.json' with {type: 'json'};
import {accessSync} from 'node:fs';

for (const {path} of seed.media_assets) accessSync(new URL('../public' + path, import.meta.url));
if (process.argv.includes('--storage')) {
  for (const asset of seed.media_assets) asset.path = 'assets' + asset.path;
}
const statements = Object.entries(seed).map(([table, rows]) => {
  const columns = Object.keys(rows[0]).join(', ');
  const values = JSON.stringify(rows).replaceAll("'", "''");
  return `insert into public.${table} (${columns}) select ${columns} from jsonb_populate_recordset(null::public.${table}, '${values}'::jsonb) on conflict do nothing;`;
});
console.log(['begin;', ...statements, 'commit;'].join('\n'));
