'use client';
import {useEffect,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {Film,ImageIcon} from 'lucide-react';
import {api,errorKey} from './browser';
import {preview,type Asset,type Limits,type Language} from './types';
import UploadQueue from './UploadQueue';
import Editor from './Editor';

type Library={limits:Limits;rows:Asset[];pending:number};
function display(asset:Asset,locale:Language) {
  const text=asset.translations[locale]??asset.translations.en;
  return text?.title||asset.details?.filename||text?.alt||asset.id;
}
export default function MediaLibrary() {
  const locale=useLocale();
  const t=useTranslations('Media');
  const [library,setLibrary]=useState<Library>();
  const [editing,setEditing]=useState<Asset>();
  const [error,setError]=useState<ReturnType<typeof errorKey>>();
  const [query,setQuery]=useState('');
  const [state,setState]=useState('');
  const [kind,setKind]=useState('');
  const [folder,setFolder]=useState('');
  const [order,setOrder]=useState('recent');
  async function refresh(){
    try { setLibrary(await api<Library>());setError(undefined); }
    catch(e){setError(errorKey(e));setLibrary(undefined);}
  }
  useEffect(()=>{let active=true; void api<Library>().then(data=>{if(active) setLibrary(data);},e=>{if(active) setError(errorKey(e));});return ()=>{active=false;};},[]);
  const rows=library?.rows??[];
  const folders=Array.from(new Set(rows.map(a=>a.details?.folder).filter((f):f is string=>Boolean(f)))).sort();
  const visible=rows.filter(a=>(!kind||a.kind===kind)&&(!state||a.state===state)&&
    (!folder||a.details?.folder===folder)&&
    [a.id,a.details?.filename,a.details?.folder,...Object.values(a.translations).flatMap(v=>[v.alt,v.title,v.description])]
      .join(' ').toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)));
  if(order==='name') visible.sort((a,b)=>display(a,locale).localeCompare(display(b,locale),locale));
  if(order==='size') visible.sort((a,b)=>(b.details?.bytes??0)-(a.details?.bytes??0));
  return (
    <div className="media-library">
      {error&&<p role="alert">{t(error)} <button onClick={refresh}>{t('retry')}</button></p>}
      {!library&&!error&&<p role="status">{t('loading')}</p>}
      {library&&<>
        <UploadQueue limits={library.limits} refresh={refresh}/>
        {library.pending>0&&<p role="alert">{t('cleanup')} <button onClick={async()=>{
          try{ await api({action:'cleanup'});await refresh(); }catch(e){setError(errorKey(e));}
        }}>{t('retryCleanup')}</button></p>}
        <div className="media-tools">
          <label>{t('search')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <label>{t('type')}<select value={kind} onChange={e=>setKind(e.target.value)}>
            <option value="">{t('all')}</option>
            {(['photo','video','clip'] as const).map(v=><option key={v} value={v}>{t(v)}</option>)}
          </select></label>
          <label>{t('state')}<select value={state} onChange={e=>setState(e.target.value)}>
            <option value="">{t('all')}</option>
            {(['draft','published','archived'] as const).map(v=><option key={v} value={v}>{t(v)}</option>)}
          </select></label>
          <label>{t('folder')}<select value={folder} onChange={e=>setFolder(e.target.value)}>
            <option value="">{t('all')}</option>
            {folders.map(f=><option key={f}>{f}</option>)}
          </select></label>
          <label>{t('sort')}<select value={order} onChange={e=>setOrder(e.target.value)}>
            {(['recent','name','size'] as const).map(v=><option key={v} value={v}>{t(v)}</option>)}
          </select></label>
        </div>
        <p role="status">{visible.length} / {rows.length} {t('items')}</p>
        <ul className="media-grid">
          {visible.map(a=><li key={a.id}>
            <button type="button" className="media-tile" onClick={()=>setEditing(a)}>
              <span className="media-thumb">
                {/* Authenticated previews must keep their session cookies. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" loading="lazy" src={preview(a.id,'thumb')} style={a.crop?{
                  position:'absolute',height:'auto',maxWidth:'none',width:a.width/a.crop.width*100+'%',
                  left:-a.crop.x/a.crop.width*100+'%',top:-a.crop.y/a.crop.height*100+'%'
                }:undefined}/>
              </span>
              <strong>{display(a,locale)}</strong>
              <span className="media-meta">{a.kind==='photo'?<ImageIcon size={16} aria-hidden/>:<Film size={16} aria-hidden/>}
                {t(a.kind)} · {t(a.state)}</span>
              {a.details?.folder&&<small>{a.details.folder}</small>}
            </button>
          </li>)}
        </ul>
        {editing&&<Editor asset={editing} close={()=>setEditing(undefined)} saved={async()=>{
          await refresh();setEditing(undefined);setFolder('');
        }}/>}
      </>}
    </div>
  );
}
