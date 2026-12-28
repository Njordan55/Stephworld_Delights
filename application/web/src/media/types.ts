export const formats = {
  'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp',
  'video/mp4':'mp4', 'video/webm':'webm'
} as const;
export type Mime = keyof typeof formats;
export const languages = ['en','fr','de'] as const;
export type Language = typeof languages[number];
export type LocalText = {title:string;description:string;alt:string;captions:string};
export type Texts = Record<Language,LocalText>;
export type State = 'draft'|'published'|'archived';
export type Asset = {
  id:string; path:string; state:State; kind:'photo'|'video'|'clip';
  width:number; height:number; poster:string|null; duration_ms:number|null;
  has_audio:boolean|null; audio_codec:string|null; used:boolean;
  example:boolean; ai:boolean;
  crop:{x:number;y:number;width:number;height:number}|null;
  translations:Partial<Texts>;
  details:null|{filename:string|null;mime:Mime|null;bytes:number|null;folder:string;created_at:string;revision:number};
};
export type Limits = {image:number;video:number};
export function supported(value:unknown):value is Mime {
  return typeof value === 'string' && Object.hasOwn(formats,value);
}
export function fits(mime:Mime,bytes:number,limits:Limits) {
  return Number.isSafeInteger(bytes) && bytes>0 && bytes<=limits[mime.startsWith('image/')?'image':'video'];
}
export const endpoint='/api/admin/media';
export function preview(id:string,part:'thumb'|'poster'|'file'='file') {
  return endpoint + '?id=' + encodeURIComponent(id) + '&part=' + part;
}
