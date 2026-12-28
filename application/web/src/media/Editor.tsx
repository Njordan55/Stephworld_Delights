'use client';
import {useEffect,useRef,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {api,errorKey} from './browser';
import {languages,preview,type Asset,type State,type Texts} from './types';

export default function Editor({asset,close,saved}:{asset:Asset;close:()=>void;saved:()=>Promise<void>}) {
  const t=useTranslations('Media');
  const dialog=useRef<HTMLDialogElement>(null);
  const locale=useLocale();
  const [lang,setLang]=useState(locale);
  const [folder,setFolder]=useState(asset.details?.folder??'');
  const [state,setState]=useState<State>(asset.state);
  const [translations,setTranslations]=useState<Texts>(()=>Object.fromEntries(languages.map(code=>{
    const row=asset.translations[code];
    return [code,{title:row?.title??'',description:row?.description??'',alt:row?.alt??'',captions:row?.captions??''}];
  })) as Texts);
  const [confirm,setConfirm]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<ReturnType<typeof errorKey>>();
  const locked=asset.used||!asset.details?.filename;
  const copy=translations[lang];
  const name=asset.details?.filename??asset.id;
  useEffect(()=>{
    const node=dialog.current!;
    node.showModal();
    return ()=>node.close();
  },[]);
  async function submit(deleting:boolean) {
    setBusy(true);setError(undefined);
    try {
      await api({action:deleting?'delete':'save',id:asset.id,confirm:deleting?asset.id:undefined,
        revision:asset.details?.revision??0,folder,state,translations});
      await saved();
    } catch(e) {setError(errorKey(e));setBusy(false);}
  }
  return (
    <dialog className="media-editor" ref={dialog} aria-labelledby="asset-name"
      onCancel={e=>{e.preventDefault();if(!busy) close();}}>
      <div className="media-bar">
        <h2 id="asset-name">{name}</h2>
        <button disabled={busy} type="button" onClick={close}>{t('close')}</button>
      </div>
      <div className="media-fields">
        <div>
          {asset.kind==='photo'?
            // eslint-disable-next-line @next/next/no-img-element
            <img className="media-preview" src={preview(asset.id)} alt={copy.alt||name}/>:
            <video className="media-preview" src={preview(asset.id)} poster={preview(asset.id,'poster')}
              aria-label={copy.alt||name} controls playsInline preload="metadata">
              {copy.captions&&<track key={lang} kind="captions" srcLang={lang} default
                src={'data:text/vtt;charset=utf-8,'+encodeURIComponent(copy.captions)}/>}
            </video>}
          <p>{t(asset.kind)} · {asset.width} × {asset.height} px</p>
          {asset.details?.bytes&&<p>{asset.details.mime} · {(asset.details.bytes/1048576).toLocaleString(locale,{maximumFractionDigits:3})} MiB</p>}
          {asset.duration_ms&&<p>{(asset.duration_ms/1000).toLocaleString(locale)} s · {asset.has_audio?t('audio')+' '+asset.audio_codec:t('silent')}</p>}
          {asset.details?.filename&&<p>{new Date(asset.details.created_at).toLocaleDateString(locale)}</p>}
          <label>{t('folder')}<input maxLength={80} value={folder} onChange={e=>setFolder(e.target.value)}/></label>
          <label>{t('state')}<select value={state} disabled={locked} onChange={e=>setState(e.target.value as State)}>
            {(['draft','published','archived'] as const).map(s=><option key={s} value={s}>{t(s)}</option>)}
          </select></label>
          {locked&&<p>{t('dependent')}</p>}
          {state==='published'&&<p>{t('publicNote')}</p>}
        </div>
        <div>
          <div className="media-actions" role="group" aria-label={t('translations')}>
            {languages.map(code=><button type="button" key={code} aria-pressed={lang===code}
              onClick={()=>setLang(code)}>{code.toUpperCase()}</button>)}
          </div>
          <p>{t('altHint')}</p>
          {(['title','alt','description','captions'] as const).map(key=>key==='captions'&&asset.kind==='photo'?null:
            <label key={key}>{t(key)} ({lang.toUpperCase()})
              <textarea lang={lang} rows={key==='title'?1:key==='alt'?2:3}
                maxLength={{title:160,alt:500,description:2000,captions:32000}[key]} value={copy[key]}
                onChange={e=>setTranslations({...translations,[lang]:{...copy,[key]:e.target.value}})}/>
            </label>)}
        </div>
      </div>
      {error&&<p role="alert">{t(error)}</p>}
      <div className="media-actions">
        {confirm?<><p role="alert">{t('confirm')}</p>
          <button type="button" disabled={busy} onClick={()=>setConfirm(false)}>{t('cancel')}</button>
          <button type="button" className="media-primary" disabled={busy} onClick={()=>submit(true)}>{t('permanent')}</button>
        </>:<>
          <button type="button" className="media-primary" disabled={busy} onClick={()=>submit(false)}>{t(busy?'processing':'save')}</button>
          {!locked&&asset.state!=='published'&&<button type="button" disabled={busy} onClick={()=>setConfirm(true)}>{t('delete')}</button>}
        </>}
      </div>
    </dialog>
  );
}
