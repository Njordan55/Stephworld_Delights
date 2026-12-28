import {type NextRequest} from 'next/server';
import {cleanup,edit,upload} from '@/media/operations';
import {mediaClient,MediaError,limits,paths,drafts,published} from '@/media/storage';

export const runtime='nodejs';
export const maxDuration=60;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
function failure(error:unknown) {
  if(error instanceof MediaError) return Response.json({error:error.code},{headers,status:error.status});
  return Response.json({error:'failed'},{headers,status:502});
}

export async function GET(request:NextRequest) {
  try {
    const client=await mediaClient();
    const query=request.nextUrl.searchParams;
    const id=query.get('id');
    if(!id) return Response.json({rows:await client.list(),limits:limits(),pending:(await client.pending()).length},{headers});
    const asset=await client.find(id);
    const part=query.get('part');
    if(!asset||!part||!['file','thumb','poster'].includes(part)) throw new MediaError('invalid',404);
    const managed=asset.media_details?.mime;
    const path=managed?paths(asset.id,managed)[part as 'thumb'|'file'|'poster']:asset.path;
    if(!path.startsWith('assets/')||path.includes('..')) throw new MediaError('invalid');
    const range=request.headers.get('range')??undefined;
    if(range&&!/^bytes=\d+-\d*$/.test(range)) throw new MediaError('invalid',416);
    const file=await client.read(managed?drafts:published,path,range);
    const out=new Headers(headers);
    for(const name of ['content-length','content-range','content-type','accept-ranges']){
      const value=file.headers.get(name);
      if(value) out.set(name,value);
    }
    out.set('Content-Security-Policy',"default-src 'none'; sandbox");
    return new Response(file.body,{headers:out,status:file.status});
  } catch(error) {return failure(error);}
}

export async function POST(request:NextRequest) {
  try {
    const origin=request.headers.get('origin'),host=request.headers.get('host');
    const local=!process.env.VERCEL&&host&&/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
    if(!host||!(origin==='https://'+host||(local&&origin==='http://'+host))||
      request.headers.get('content-type')?.split(';')[0]!=='application/json') throw new MediaError('denied',403);
    const client=await mediaClient();
    if(Number(request.headers.get('content-length'))>1600000) throw new MediaError('invalid',413);
    const data=await request.json().catch(()=>null);
    if(!data||typeof data.action!=='string') throw new MediaError('invalid');
    if(data.action==='cleanup') {
      await cleanup(client);
      return Response.json({},{headers});
    }
    if(['sign','finish','cancel'].includes(data.action)) return Response.json(await upload(client,data),{headers});
    if(['save','delete'].includes(data.action)) return Response.json(await edit(client,data),{headers});
    throw new MediaError('invalid');
  } catch(error) {return failure(error);}
}
