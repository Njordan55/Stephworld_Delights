// Anonymous regression suite. No operator credentials or email delivery.
import assert from 'node:assert/strict';
const origin = 'http://127.0.0.1:' + Number(process.argv[2] ?? 3000);
function request(path,options = {}) {
  return fetch(origin + path,{redirect:'manual',signal:AbortSignal.timeout(15000),...options});
}
for (const locale of ['en','fr','de']) {
  const path = '/' + locale + '/admin';
  for (const slug of ['media','categories','products','gallery','business-settings','account']) {
    const guarded = await request(path + '/' + slug);
    assert.equal(guarded.status,307);
    assert.equal(guarded.headers.get('location'),path + '/login');
  }
  const page = await request(path);
  assert.equal(page.status,307);
  assert.equal(page.headers.get('location'),path + '/login');
  for (const flow of ['login','recover','invite','reset']) {
    const form = await request(path + '/login?flow=' + flow);
    assert.equal(form.status,200);
    const markup = await form.text();
    assert.ok(markup.includes('action="/api/auth/' + flow + '"'));
    assert.ok(markup.includes('<html lang="' + locale + '"'));
  }
}
for (const cookie of ['', '__Host-swd-admin=invalid; swd-admin=invalid']) {
  const session = await request('/api/admin/session',{headers:{cookie}});
  assert.equal(session.status,401);
  assert.match(session.headers.get('cache-control'),/no-store/);
}
for (const flow of ['login','recover','invite','reset']) {
  const response = await request('/api/auth/' + flow,{
    method:'POST',headers:{origin:'https://example.com'},body:new URLSearchParams({locale:'en'})
  });
  assert.equal(response.status,403);
}
assert.equal((await request('/api/auth/signup',{
  method:'POST',headers:{origin:origin.replace('http:', 'https:')},body:new URLSearchParams({locale:'en'})
})).status,404);
console.log('Localized forms, anonymous guards, invalid sessions, cross-origin submissions and registration checks passed');

for (const path of ['/api/admin/media','/api/admin/media?id=unknown&part=file']) {
  const result = await request(path);
  assert.equal(result.status,401);
  assert.match(result.headers.get('cache-control'), /no-store/);
}
for (const action of ['sign','finish','cancel','save','delete','cleanup']) {
  for (const [source,status] of [['https://example.com',403],[origin.replace('http:', 'https:'),401]]) {
    const result = await request('/api/admin/media',{
      method:'POST',headers:{origin:source,'Content-Type':'application/json'},
      body:JSON.stringify({action})
    });
    assert.equal(result.status,status,action);
  }
}
console.log('Anonymous media previews, writes and cross-origin checks passed');
