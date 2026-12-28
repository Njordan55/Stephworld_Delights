import 'server-only';
import {cookies} from 'next/headers';
import {currentAdmin,cookieName} from '@/admin/session';
import {catalogConfig} from '@/content/config.mjs';
import {formats,type Asset,type Mime} from './types';

export class MediaError extends Error {
  constructor(public code:string,public status=400) { super(code); }
}
function limit(value:string|undefined,fallback:number) {
  const mb=Number(value??fallback);
  if (!Number.isInteger(mb)||mb<1||mb>50) throw new MediaError('configuration',503);
  return mb*1024*1024;
}
export function limits(){
  return {image:limit(process.env.MEDIA_IMAGE_MB,12),video:limit(process.env.MEDIA_VIDEO_MB,50)};
}
export const drafts='catalog-drafts', published='catalog';
export function paths(id:string,mime:Mime,version?:string) {
  const dir='assets/library/'+id+'/'+(version?version+'/':'');
  const ext=formats[mime];
  return {original:dir+'original.'+ext,thumb:dir+'thumb.webp',poster:dir+'poster.webp',
    file:dir+'file.'+(mime.startsWith('image/')?'webp':ext)};
}

export async function mediaClient(){
  const identity=await currentAdmin();
  const token=(await cookies()).get(cookieName)?.value;
  const config=catalogConfig(process.env);
  if(!config || !identity || !token) throw new MediaError('denied',401);
  const {origin,key}=config;
  async function send(path:string,method='GET',body?:unknown,mime='application/json',range?:string) {
    const headers=new Headers({apikey:key,Authorization:'Bearer '+token,'Content-Type':mime});
    if(range) headers.set('Range',range);
    const response=await fetch(origin+path,{
      headers,method,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(45000),
      body:Buffer.isBuffer(body)?new Uint8Array(body):JSON.stringify(body)
    });
    if(!response.ok){
      const error=await response.json().catch(()=>({}));
      if(['conflict','dependent','missing_alt'].includes(error.message)) throw new MediaError(error.message,409);
      if(error.code==='23503'||error.code==='23505') throw new MediaError('conflict',409);
      if([401,403].includes(response.status)) throw new MediaError('denied',403);
      throw new MediaError('failed',502);
    }
    return response;
  }
  const storage='/storage/v1/object/';
  const rpc='/rest/v1/rpc/admin_media_';
  return {
    actor:identity.id,
    async pending(id?:string):Promise<{task:string;asset_id:string;mime:Mime;version:string|null}[]> {
      return (await send('/rest/v1/media_removals?select=*'+(id?'&asset_id=eq.'+encodeURIComponent(id):''))).json();
    },
    async acknowledge(task:string) {
      await send('/rest/v1/media_removals?task=eq.'+encodeURIComponent(task),'DELETE');
    },
    async find(id:string):Promise<Pick<Asset,'id'|'path'> & {media_details:{mime:Mime|null}|null}|undefined>{
      if(!/^[a-z0-9-]+$/.test(id)) throw new MediaError('invalid');
      const rows=await (await send('/rest/v1/media_assets?select=id,path,media_details(mime)&id=eq.'+id)).json();
      return rows[0];
    },
    async list():Promise<Asset[]> { return (await send(rpc+'list','POST',{})).json(); },
    async write(item:string,operation:string,payload:unknown){
      await send(rpc+'write','POST',{item,operation,payload});
    },
    async sign(path:string){
      const result=await (await send(storage+'upload/sign/'+drafts+'/'+path,'POST',{})).json();
      if(typeof result.url!=='string'||!result.url.startsWith('/object/upload/sign/'+drafts+'/'+path+'?')) {
        throw new MediaError('failed',502);
      }
      return origin+'/storage/v1'+result.url;
    },
    read(bucket:string,path:string,range?:string) {
      return send(storage+'authenticated/'+bucket+'/'+path,'GET',undefined,'application/json',range);
    },
    async put(bucket:string,path:string,bytes:Buffer,mime:string) {
      await send(storage+bucket+'/'+path,'POST',bytes,mime);
    },
    async remove(bucket:string,prefixes:string[]) {
      if(prefixes.length) await send(storage+bucket,'DELETE',{prefixes});
    }
  };
}
export type Client=Awaited<ReturnType<typeof mediaClient>>;
