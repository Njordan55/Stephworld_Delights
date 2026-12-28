import {endpoint,fits,supported,type Limits} from './types';

export async function api<T>(body?:object):Promise<T> {
  const response=await fetch(endpoint,{
    method:body?'POST':'GET',headers:{'Content-Type':'application/json'},
    body:body?JSON.stringify(body):undefined,redirect:'error',cache:'no-store'
  });
  const result=await response.json();
  if(!response.ok) throw Error(result.error||'failed');
  return result;
}

async function frame(file:File,signal:AbortSignal) {
  const video=document.createElement('video');
  video.muted=true;
  video.playsInline=true;
  video.preload='auto';
  const url=URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('invalid')),20000);
      function end(ok:boolean) {
        clearTimeout(timer);
        if(ok) resolve(); else reject(Error('invalid'));
      }
      signal.addEventListener('abort',()=>end(false),{once:true});
      video.onerror=()=>end(false);
      video.onloadeddata=()=>{
        if(!video.videoWidth||!Number.isFinite(video.duration)) return end(false);
        video.currentTime=Math.min(.5,video.duration/3);
      };
      video.onseeked=()=>end(true);
      video.src=url;
    });
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,1280/Math.max(video.videoWidth,video.videoHeight));
    canvas.width=Math.round(video.videoWidth*scale);
    canvas.height=Math.round(video.videoHeight*scale);
    const ctx=canvas.getContext('2d');
    if(!ctx) throw Error('invalid');
    ctx.drawImage(video,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',.84).split(',')[1];
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

export async function ingest(file:File,limits:Limits,signal:AbortSignal,progress:(percent:number)=>void){
  if(!supported(file.type)||!fits(file.type,file.size,limits)) throw Error('invalid');
  const poster=file.type.startsWith('video/')?await frame(file,signal):undefined;
  signal.throwIfAborted();
  const base={mime:file.type,bytes:file.size};
  const {key,url}=await api<{key:string;url:string}>({...base,action:'sign'});
  try {
    signal.throwIfAborted();
    await new Promise<void>((resolve,reject)=>{
      const xhr=new XMLHttpRequest();
      xhr.open('PUT',url);
      xhr.timeout=180000;
      xhr.setRequestHeader('Content-Type',file.type);
      xhr.upload.onprogress=event=>progress(Math.min(99,Math.round(event.loaded*100/file.size)));
      xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(Error('failed'));
      xhr.onerror=xhr.ontimeout=xhr.onabort=()=>reject(Error('failed'));
      signal.addEventListener('abort',()=>xhr.abort(),{once:true});
      xhr.send(file);
    });
    signal.throwIfAborted();
  } catch(error) {
    await api({...base,key,action:'cancel'}).catch(()=>undefined);
    throw error;
  }
  progress(100);
  await api({...base,key,action:'finish',poster,filename:file.name});
}

export function errorKey(error:unknown) {
  const message=error instanceof Error?error.message:'';
  const keys=['denied','missing_alt','invalid','dependent','badCaptions','cleanup','conflict','configuration'] as const;
  return keys.find(k=>k===message)??'failed';
}
