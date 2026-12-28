// Run only against your own local production build. Never point this at a remote app.
import {readFileSync,statSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {catalogConfig} from '../src/content/config.mjs';

function check(value,label) {
  if (!value) throw new Error(label);
}
const config = catalogConfig(process.env);
const path = process.argv[2];
check(config && !process.env.VERCEL && path && (statSync(path).mode & 0o777) === 0o600,
  'Local development configuration and owner-only temporary file required');
const secret = readFileSync(path,'utf8').trim();
check(/^sb_secret_[\w-]+$/.test(secret),'Operator key format');
const base = 'http://127.0.0.1:4193';
const origin = 'https://127.0.0.1:4193';
const email = 'auth-probe-' + randomUUID() + '@example.com';
const password = () => 'Aa1!' + randomUUID();
const terminal = createInterface({input:process.stdin,output:process.stdout});
async function confirm(sql) {
  console.log(sql);
  check(await terminal.question('After executing on development, type done: ') === 'done','Operator step');
}
async function operator(path,body) {
  const response = await fetch(config.origin + '/auth/v1/admin/' + path,{
    method:body ? 'POST' : 'DELETE',redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{apikey:secret,'Content-Type':'application/json'},body:JSON.stringify(body)
  });
  check(response.ok,'Auth operator request ' + response.status);
  if (body) return response.json();
}
async function app(path,body,cookie,source=origin) {
  return fetch(base + path,{redirect:'manual',signal:AbortSignal.timeout(20000),
    headers:{origin:source,...(cookie ? {cookie} : {})},method:body ? 'POST' : 'GET',body});
}
async function submit(flow,values,expected) {
  const response = await app('/api/auth/' + flow,new URLSearchParams({locale:'en',...values}));
  check(response.status === 303 && response.headers.get('location') === '/en/admin'+expected,
    flow + ' expected ' + expected + ' status ' + response.status);
  if (expected) return;
  const header = response.headers.getSetCookie().find(c=>c.startsWith('__Host-swd-admin='));
  check(header && ['Secure','HttpOnly','SameSite=lax','Path=/','Max-Age='].every(v=>header.includes(v)),
    'Cookie attributes');
  return header.split(';')[0];
}
async function session(cookie,role) {
  const r = await app('/api/admin/session',null,cookie);
  check(r.status === (role ? 200 : 401) && (!role || (await r.json()).role === role),'API role check');
}
const failed = '/login?notice=failed';
const updated = '/login?notice=updated';
let id;
try {
  await session();
  check((await app('/api/auth/login',new URLSearchParams(),null,'https://example.com')).status === 403,'Origin check');
  const invitation = await operator('generate_link',{type:'invite',email});
  check(invitation.email === email && /^[a-f0-9-]{36}$/.test(invitation.id),'Generated user');
  id = invitation.id;
  await confirm(`insert into public.admin_profiles(user_id,role,active) select id,'owner',true from auth.users where id='${id}' and email='${email}' returning role;`);
  const first = password();
  const setup = {code:invitation.hashed_token,password:first,confirm:first};
  await submit('invite',setup,updated);
  await submit('invite',setup,failed);
  await submit('login',{email,password:password()},failed);
  const cookie = await submit('login',{email,password:first},'');
  await session(cookie,'owner');
  const r = await app('/en/admin',null,cookie);
  const html = await r.text();
  check(r.status === 200 && html.includes('Owner'),'Owner landing page');
  const action = html.match(/name="(\$ACTION_ID_[a-f0-9]+)"/)?.[1];
  check(action,'Logout action');
  const form = new FormData();
  form.set(action,'');
  form.set('locale','en');
  const logout = await app('/en/admin',form,cookie);
  check(logout.status === 303 && logout.headers.getSetCookie().some(c=>c.includes('Max-Age=0')),'Logout');
  await session(cookie);
  console.log('Invite, replay denial, failed login, owner, logout and replay checks passed');
  const recovery = await operator('generate_link',{type:'recovery',email});
  const next = password();
  await submit('reset',{code:recovery.hashed_token,password:next,confirm:next},updated);
  await submit('login',{email,password:first},failed);
  const fresh = await submit('login',{email,password:next},'');
  await confirm(`update public.admin_profiles set role='admin' where user_id='${id}' returning role;`);
  await session(fresh,'admin');
  const token = fresh.slice(fresh.indexOf('=')+1);
  const escalation = await fetch(config.origin + '/rest/v1/admin_profiles?user_id=eq.' + id,{
    method:'PATCH',headers:{apikey:config.key,Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({role:'owner'}),redirect:'error'
  });
  check(escalation.status === 403,'Cannot self-promote');
  await confirm(`update public.admin_profiles set active=false where user_id='${id}' returning active;`);
  await session(fresh);
  check((await app('/de/admin',null,fresh)).status === 307,'Revoked landing');
  await submit('login',{email,password:next},failed);
  console.log('Recovery, password rotation, live role change, escalation denial and revocation passed');
} finally {
  terminal.close();
  if (id) {
    await operator('users/' + id);
    console.log('Disposable Auth account removed');
  }
}
