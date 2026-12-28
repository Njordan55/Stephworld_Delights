import assert from 'node:assert/strict';
import seed from '../src/content/seed.json' with {type:'json'};

const port = Number(process.argv[2] ?? 3000);
async function page(path) {
  const response = await fetch('http://127.0.0.1:' + port + path, {
    redirect:'error', signal:AbortSignal.timeout(20000)
  });
  assert.equal(response.status,200,path);
  return response.text();
}
for (const locale of ['en','fr','de']) {
  const root = '/' + locale;
  const catalog = await page(root + '/products');
  await page(root + '/home');
  for (const {slug} of seed.products) {
    const path = root + '/products/' + slug;
    assert.ok(catalog.includes('href="' + path + '"'),path);
    const detail = await page(path);
    const inquiry = root + '/contact?product=' + slug;
    assert.ok(detail.includes('href="' + inquiry + '"'),inquiry);
    await page(inquiry);
  }
}
console.log('All three homepages, catalog pages, 21 details and inquiry links passed');
