// Operator-only integration test. Creates and removes one disposable account and fixtures.
import {createInterface} from 'node:readline/promises';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {catalogConfig} from '../src/content/config.mjs';
import {activeAdmin} from '../src/content/admin-session.mjs';

const env = process.env;
const config = catalogConfig(env);
const secret = env.SUPABASE_SECRET_KEY;
if (!config || env.VERCEL || !secret?.startsWith('sb_secret_') ||
    process.argv[2] !== '--test=' + env.SUPABASE_DEV_PROJECT_REF) {
  throw new Error('Explicit local development test required');
}
const id = 'probe-' + randomUUID();
const cleanup = [];
async function call(path, token, method = 'GET', body, denied = false) {
  const headers = {apikey: token === secret ? secret : config.key};
  if (token && token !== secret) headers.Authorization = 'Bearer ' + token;
  const binary = Buffer.isBuffer(body);
  headers['Content-Type'] = binary ? 'video/mp4' : 'application/json';
  const response = await fetch(config.origin + path, {headers, method,
    body: binary ? body : JSON.stringify(body), redirect:'error', signal:AbortSignal.timeout(30000)});
  if (denied) {
    const status = (await response.json()).statusCode ?? response.status;
    assert.ok([401,403].includes(Number(status)), 'Expected access denial for ' + path);
  } else if (!response.ok) throw new Error(method + ' ' + path + ' failed ' + response.status);
  return response;
}
const settings = await (await call('/auth/v1/settings')).json();
assert.equal(settings.disable_signup,true);
const credentials = {email:id + '@example.com', password:randomUUID() + 'aA9!'};
const account = await (await call('/auth/v1/admin/users',secret,'POST',
  {...credentials,email_confirm:true})).json();
assert.match(account.id,/^[a-f0-9-]{36}$/);
cleanup.push(() => call('/auth/v1/admin/users/' + account.id,secret,'DELETE'));
const terminal = createInterface({input:process.stdin,output:process.stdout});
async function confirm(sql) {
  console.log(sql);
  if (await terminal.question('After executing on the development project, type done: ') !== 'done') {
    throw new Error('Operator step incomplete');
  }
}
try {
  const login = await (await call('/auth/v1/token?grant_type=password',null,'POST',credentials)).json();
  const token = login.access_token;
  assert.ok(token);
  const categories = '/rest/v1/categories';
  const filter = categories + '?id=eq.' + id;
  const draft = {id,slug:id};
  assert.equal(await activeAdmin(config,token),null);
  await call(categories,token,'POST',draft,true);
  await confirm(`insert into public.admin_profiles(user_id,active) select id,true from auth.users where id='${account.id}' and email='${credentials.email}';`);
  assert.equal(await activeAdmin(config,token),account.id);
  await call(categories,token,'POST',draft);
  cleanup.push(() => confirm(`delete from public.categories where id='${id}' and slug='${id}';`));
  for (const state of ['draft','published','archived']) {
    await call(filter,token,'PATCH',{state});
    assert.equal((await (await call(filter)).json()).length,state === 'published' ? 1 : 0);
  }
  for (const audio of [false,true]) {
    const ffmpeg = (program,args,input) => execFileSync(program,['-v','error',...args],
      {env:{PATH:env.PATH},input});
    const bytes = ffmpeg('ffmpeg',['-f','lavfi','-i','testsrc2=s=160x90:r=15',
      ...(audio ? ['-f','lavfi','-i','sine=frequency=440','-c:a','aac'] : ['-an']),
      '-t','1','-c:v','libx264','-movflags','frag_keyframe+empty_moov','-f','mp4','pipe:1']);
    const path = 'assets/' + id + '-' + audio + '.mp4';
    const base = '/storage/v1/object/';
    for (const bucket of ['catalog-drafts','catalog']) {
      const object = bucket + '/' + path;
      await call(base + object,null,'POST',bytes,true);
      await call(base + object,token,'POST',bytes);
      cleanup.push(() => call(base + bucket,secret,'DELETE',{prefixes:[path]}));
      const url = config.origin + base + 'public/' + object;
      const response = await fetch(url,{headers:{Range:'bytes=0-31'},redirect:'error',signal:AbortSignal.timeout(10000)});
      if (bucket === 'catalog-drafts') {
        assert.ok([400,401,403,404].includes(response.status));
        assert.ok(bytes.equals(Buffer.from(await (await call(base+'authenticated/'+object,token)).arrayBuffer())));
      } else {
        assert.equal(response.status,206);
        assert.ok(bytes.subarray(0,32).equals(Buffer.from(await response.arrayBuffer())));
        const file = Buffer.from(await (await call(base+'public/'+object)).arrayBuffer());
        assert.ok(file.equals(bytes));
        const tracks = ffmpeg('ffprobe',['-show_entries','stream=codec_type','-of','csv=p=0','pipe:0'],file).toString();
        assert.ok(tracks.includes('video'));
        assert.equal(tracks.includes('audio'),audio);
        ffmpeg('ffmpeg',['-xerror','-i','pipe:0','-f','null','-'],file);
      }
    }
  }
  await confirm(`update public.admin_profiles set active=false where user_id='${account.id}';`);
  assert.equal(await activeAdmin(config,token),null);
  assert.equal((await (await call(filter,token)).json()).length,0);
  await call(categories,token,'POST',draft,true);
} finally {
  const failures = [];
  for (const remove of cleanup.reverse()) {
    try { await remove(); } catch (error) { failures.push(error); }
  }
  terminal.close();
  if (failures.length) throw new AggregateError(failures,'Check fixture cleanup for ' + id);
}
console.log('Sessions, publication, storage boundaries and MP4 decoding passed');
