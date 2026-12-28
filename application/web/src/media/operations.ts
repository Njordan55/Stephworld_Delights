import 'server-only';
import {randomUUID} from 'node:crypto';
import {processMedia, thumbnail} from './process';
import {type Client, MediaError, drafts, published, paths, limits} from './storage';
import {type Asset,type Mime,formats, fits, supported, languages} from './types';

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
type Payload=Record<string,unknown>;
function text(value:unknown,max:number) {
  if(typeof value!=='string'||value.length>max||value.includes('\0')) throw new MediaError('invalid');
  return value.trim();
}
function mediaType(mime:Mime) { return mime.startsWith('video/')?mime:'image/webp'; }

export async function upload(client:Client,data:Payload) {
  const {mime,bytes,action}=data;
  if(!supported(mime)||typeof bytes!=='number'||!fits(mime,bytes,limits())) throw new MediaError('invalid');
  const key=action==='sign'?randomUUID():text(data.key,36);
  if(!uuid.test(key)) throw new MediaError('invalid');
  const incoming='assets/incoming/'+client.actor+'/'+key+'.'+formats[mime];
  if(action==='sign') return {key,url:await client.sign(incoming)};
  if(action==='cancel') {
    await client.remove(drafts,[incoming]);
    return {};
  }
  const id='m-'+key;
  const path=paths(id,mime);
  const added:string[]=[];
  async function store(name:string,content:Buffer,type:string) {
    await client.put(drafts,name,content,type);
    added.push(name);
  }
  let attemptedWrite=false;
  try {
    const filename=text(data.filename,255);
    const original=await client.read(drafts,incoming);
    if(!filename||Number(original.headers.get('content-length'))!==bytes ||
      original.headers.get('content-type')?.split(';')[0]!==mime) throw new MediaError('invalid');
    const raw=Buffer.from(await original.arrayBuffer());
    if(raw.length!==bytes) throw new MediaError('invalid');
    const poster=data.poster?Buffer.from(text(data.poster,1400000),'base64'):undefined;
    const result=await processMedia(raw,mime,poster).catch(()=>{throw new MediaError('invalid');});
    const thumb=await thumbnail(result.poster??result.file);
    await store(path.original,raw,mime);
    await store(path.file,result.file,mediaType(mime));
    await store(path.thumb,thumb,'image/webp');
    if(result.poster) await store(path.poster,result.poster,'image/webp');
    attemptedWrite=true;
    await client.write(id,'create',{...result.metadata,filename,bytes,mime});
    return {id};
  } catch(error) {
    // Never purge files on an ambiguous commit response.
    if(!attemptedWrite || (error instanceof MediaError && error.status<500)){
      await client.remove(drafts,added);
    }
    throw error;
  } finally {
    await client.remove(drafts,[incoming]).catch(()=>console.warn('Media staging cleanup pending',id));
  }
}

export async function cleanup(client:Client,id?:string) {
  for(const entry of await client.pending(id)) {
    const {asset_id,mime,version}=entry;
    if(!asset_id.startsWith('m-')||!uuid.test(asset_id.slice(2))||!supported(mime)||
        (version&&!uuid.test(version))) throw new MediaError('invalid');
    const p=paths(asset_id,mime,version??undefined);
    const names=[p.file];
    if(mime.startsWith('video/')) names.push(p.poster);
    if(!version) names.push(p.thumb,p.original);
    await client.remove(version?published:drafts,names);
    await client.acknowledge(entry.task);
  }
}

function translations(asset:Asset,data:Payload){
  const values=data.translations as Record<string,Payload>;
  return Object.fromEntries(languages.map(lang=>{
    const row=values?.[lang];
    if(!row) throw new MediaError('invalid');
    const alt=text(row.alt,500),title=text(row.title,160),description=text(row.description,2000);
    const captions=text(row.captions,32000);
    if(!alt&&(title||description||captions||data.state==='published')) throw new MediaError('missing_alt');
    if(captions && (asset.kind==='photo'||!/^WEBVTT\r?\n/.test(captions)||!captions.includes('-->'))) {
      throw new MediaError('badCaptions');
    }
    return [lang,{title,alt,description,captions}];
  }));
}

export async function edit(client:Client,data:Payload) {
  const asset=(await client.list()).find(a=>a.id===data.id);
  if(!asset||data.revision!==(asset.details?.revision??0)) throw new MediaError('conflict',409);
  const {id,details}=asset;
  const mime=details?.mime;
  const deleting=data.action==='delete';
  const changing=data.state!==asset.state;
  if((changing||deleting)&&(asset.used||!mime||!supported(mime))) throw new MediaError('dependent',409);
  if(deleting) {
    if(data.confirm!==id||asset.state==='published') throw new MediaError('dependent',409);
    await client.write(id,'delete',{revision:data.revision});
  } else {
    const state=text(data.state,12);
    if(!['draft','published','archived'].includes(state)) throw new MediaError('invalid');
    const version=randomUUID();
    const payload={state,revision:data.revision,folder:text(data.folder,80),translations:translations(asset,data),version};
    const added:string[]=[];
    let attemptedWrite=false;
    try {
      if(changing&&state==='published'&&mime) {
        const from=paths(id,mime),to=paths(id,mime,version);
        for(const name of ['file','poster'] as const) {
          if(name==='poster'&&!asset.poster) continue;
          const file=await client.read(drafts,from[name]);
          await client.put(published,to[name],Buffer.from(await file.arrayBuffer()),name==='file'?mediaType(mime):'image/webp');
          added.push(to[name]);
        }
      }
      attemptedWrite=true;
      await client.write(id,'save',payload);
    } catch(error) {
      if(!attemptedWrite || (error instanceof MediaError && error.status<500)) await client.remove(published,added);
      throw error;
    }
  }
  if(deleting||changing) await cleanup(client,id).catch(()=>{throw new MediaError('cleanup',502);});
  return {};
}
