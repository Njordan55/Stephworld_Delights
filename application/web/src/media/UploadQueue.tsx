'use client';
import {useEffect,useRef,useState} from 'react';
import {UploadCloud} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {formats,type Limits} from './types';
import {ingest} from './browser';

type Status='waiting'|'uploading'|'processing'|'complete'|'cancelled'|'invalid'|'failed'|'denied';
type Job={file:File;id:string;progress:number;status:Status;controller:AbortController};
export default function UploadQueue({limits,refresh}:{limits:Limits;refresh:()=>Promise<void>}) {
  const t=useTranslations('Media');
  const [jobs,setJobs]=useState<Job[]>([]);
  const pending=useRef<Job[]>([]);
  const running=useRef(false);
  const [over,setOver]=useState(false);
  useEffect(()=>{
    const queue=pending.current;
    return ()=>{for(const job of queue) job.controller.abort();};
  },[]);
  function update(job:Job,status:Status,progress=0) {
    setJobs(old=>old.map(j=>j.id===job.id?{...j,status,progress}:j));
  }
  async function run() {
    if(running.current) return;
    running.current=true;
    while(pending.current.length){
      const job=pending.current[0];
      const {signal}=job.controller;
      if(!signal.aborted){
        update(job,'uploading');
        try {
          await ingest(job.file,limits,signal,value=>update(job,value===100?'processing':'uploading',value));
          update(job,'complete',100);
          await refresh();
        } catch(error) {
          const message=error instanceof Error?error.message:'';
          update(job,signal.aborted?'cancelled':message==='invalid'||message==='denied'?message:'failed');
        }
      }
      pending.current.shift();
    }
    running.current=false;
  }
  function enqueue(files:File[],retry?:string) {
    const next=files.map(file=>({file,id:crypto.randomUUID(),progress:0,status:'waiting' as const,controller:new AbortController()}));
    setJobs(old=>[...old.filter(j=>j.id!==retry),...next]);
    pending.current.push(...next);
    void run();
  }
  return (
    <section aria-label={t('upload')}>
      <label className="media-drop" data-over={over} onDragOver={e=>{e.preventDefault();setOver(true);}}
        onDragLeave={()=>setOver(false)} onDrop={e=>{
          e.preventDefault();setOver(false);enqueue(Array.from(e.dataTransfer.files));
        }}>
        <UploadCloud aria-hidden size={27}/>
        <strong>{t('upload')}</strong>
        <span>{t('drop')}</span>
        <small>JPEG · PNG · WebP ≤ {limits.image/1048576} MiB &nbsp; / &nbsp; MP4 · WebM ≤ {limits.video/1048576} MiB</small>
        <input type="file" multiple accept={Object.keys(formats).join(',')} aria-label={t('upload')}
          onChange={e=>{enqueue(Array.from(e.target.files??[]));e.target.value='';}}/>
      </label>
      <ul className="media-jobs" aria-live="polite">
        {jobs.map(job=>{
          const active=job.status==='waiting'||job.status==='uploading';
          return <li key={job.id}>
            <strong>{job.file.name}</strong>
            <span>{t(job.status)}</span>
            {active&&<progress value={job.progress} max={100} aria-label={job.file.name}/>}
            {active?<button type="button" onClick={()=>{job.controller.abort();update(job,'cancelled');}}>{t('cancel')}</button>
              : job.status!=='processing'&&<>
                {job.status!=='complete'&&<button type="button" onClick={()=>enqueue([job.file],job.id)}>{t('retry')}</button>}
                <button type="button" onClick={()=>setJobs(old=>old.filter(j=>j!==job))}>{t('dismiss')}</button>
              </>}
          </li>;
        })}
      </ul>
    </section>
  );
}
