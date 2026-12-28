// Local synthetic fixtures only. No Supabase credentials or persistence.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import {processMedia,thumbnail} from '../src/media/process.ts';
import {fits,supported} from '../src/media/types.ts';

const image=sharp({create:{width:720,height:405,channels:3,background:'#643144'}});
const poster=await image.clone().jpeg().toBuffer();
for(const format of ['jpeg','webp','png']){
  const source=await image.clone().toFormat(format).toBuffer();
  const result=await processMedia(source,'image/'+format);
  assert.equal(result.metadata.kind,'photo');
  assert.equal(result.metadata.width,720);
  assert.equal((await sharp(result.file).metadata()).format,'webp');
  assert.equal((await sharp(await thumbnail(result.file)).metadata()).width,480);
}
assert.equal(supported('image/svg+xml'),false);
assert.equal(fits('video/mp4',20,{image:10,video:20}),true);
assert.equal(fits('video/mp4',21,{image:10,video:20}),false);
assert.equal(fits('image/png',0,{image:10,video:20}),false);
await assert.rejects(processMedia(poster,'image/png'));
await assert.rejects(processMedia(Buffer.from('not an image'),'image/webp'));
await assert.rejects(processMedia(poster,'video/mp4',poster));

function ffmpeg(args,input){
  return execFileSync('ffmpeg',['-v','error',...args],{env:{PATH:process.env.PATH},input,maxBuffer:16000000});
}
for(const mp4 of [true,false]){
  for(const audio of [true,false]){
    const container=mp4?'mp4':'webm';
    const raw=ffmpeg(['-f','lavfi','-i','testsrc2=s=160x90:r=12',
      ...(audio?['-f','lavfi','-i','sine=frequency=440','-c:a',mp4?'aac':'libopus']:['-an']),
      '-t',audio?'1':'31','-c:v',mp4?'libx264':'libvpx-vp9',
      ...(mp4?['-movflags','frag_keyframe+empty_moov']:['-deadline','realtime']),'-f',container,'pipe:1']);
    const {file,poster:cover,metadata}=await processMedia(raw,'video/'+container,poster);
    assert.equal(metadata.audio,audio);
    assert.equal(metadata.codec,audio?(mp4?'aac':'opus'):null);
    assert.equal(metadata.kind,audio?'clip':'video');
    assert.equal((await sharp(cover).metadata()).format,'webp');
    ffmpeg(['-xerror','-i','pipe:0','-map','0:v:0',...(audio?['-map','0:a:0']:[]),'-f','null','-'],file);
  }
}
console.log('Image validation, thumbnails, limits, MP4/WebM video and clip decoding with and without audio passed');
