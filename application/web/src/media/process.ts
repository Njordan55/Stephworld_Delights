import sharp from 'sharp';
import {BufferSource, BufferTarget, Conversion, Input, MP4, Mp4OutputFormat, Output, WEBM, WebMOutputFormat} from 'mediabunny';
import type {Mime} from './types';

const pixels = 40_000_000;
async function photo(bytes:Buffer, format:string, max:number) {
  const image = sharp(bytes,{limitInputPixels:pixels,failOn:'warning'});
  const meta = await image.metadata();
  if (meta.format !== format || (meta.pages ?? 1)>1) throw Error('format');
  return image.rotate().resize(max,max,{fit:'inside',withoutEnlargement:true})
    .webp({quality:90}).toBuffer({resolveWithObject:true});
}

export async function processMedia(bytes:Buffer,mime:Mime,posterBytes?:Buffer) {
  if (mime !== 'video/mp4' && mime !== 'video/webm') {
    const file = await photo(bytes,mime.slice(6),4096);
    return {file:file.data,poster:null,metadata:{
      kind:'photo',width:file.info.width,height:file.info.height
    }};
  }
  if (!posterBytes || posterBytes.length>1024*1024) throw Error('poster');
  const poster = await photo(posterBytes,'jpeg',1280);
  const mp4 = mime==='video/mp4';
  const input = new Input({formats:[mp4?MP4:WEBM],source:new BufferSource(bytes)});
  try {
    const video = await input.getPrimaryVideoTrack();
    const audio = await input.getPrimaryAudioTrack();
    if (!video || (await input.getTracks()).length !== (audio ? 2 : 1)) throw Error('tracks');
    const width=await video.getDisplayWidth(),height=await video.getDisplayHeight();
    const codec = await video.getCodec();
    const sound = audio ? await audio.getCodec() : null;
    const duration = Math.round(await input.computeDuration()*1000);
    if (!Number.isSafeInteger(duration) || duration<1 || duration>600000 ||
        width<1 || height<1 || width*height>9_000_000 ||
        !(mp4 ? codec==='avc' : codec==='vp8'||codec==='vp9') ||
        (audio && !(mp4 ? sound==='aac' : sound==='opus'||sound==='vorbis'))) throw Error('video');
    // Remux compatible tracks without metadata. Never silently discard audio.
    const target=new BufferTarget();
    const output=new Output({format:mp4?new Mp4OutputFormat():new WebMOutputFormat(),target});
    const conversion=await Conversion.init({input,output,tags:{},copy:{mode:'forced',shiftTolerance:0.25},showWarnings:false});
    if (!conversion.isValid || conversion.discardedTracks.length) throw Error('unsupported');
    await conversion.execute();
    if (!target.buffer?.byteLength || target.buffer.byteLength>52428800) throw Error('output');
    return {file:Buffer.from(target.buffer),poster:poster.data,metadata:{
      kind:duration<=30000?'clip':'video',width,height,duration,audio:Boolean(audio),codec:sound,
      posterWidth:poster.info.width,posterHeight:poster.info.height
    }};
  } finally { input.dispose(); }
}

export function thumbnail(bytes:Buffer) {
  return sharp(bytes,{limitInputPixels:pixels}).resize(480,360,{fit:'inside',withoutEnlargement:true}).webp().toBuffer();
}
