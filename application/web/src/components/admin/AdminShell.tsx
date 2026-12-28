'use client';

import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {ArrowUpRight, CakeSlice, CircleUserRound, Clock3, LogOut, Menu, X} from 'lucide-react';
import {usePathname, Link} from '@/i18n/navigation';
import {adminPath, sections} from '@/admin/navigation';
import {logout} from '@/app/[locale]/admin/(protected)/actions';
import LanguageLinks from './LanguageLinks';

type Identity = {role:string};

function Navigation({close}: {close?:()=>void}) {
  const path = usePathname();
  const locale = useLocale();
  const t = useTranslations('Workspace');
  const auth = useTranslations('Admin');
  return (
    <>
      <div className="adm-brand">
        <CakeSlice aria-hidden size={27}/>
        <span className="adm-label">Stephworld <em>Delights</em></span>
        {close && <button type="button" onClick={close} aria-label={t('close')}><X aria-hidden/></button>}
      </div>
      <nav aria-label={t('navigation')} className="adm-links">
        {sections.map(({slug,label,icon:Icon,planned}) => {
          const href = adminPath(slug);
          const title = t(label) + (planned ? ' · ' + t('planned') : '');
          return (
            <Link key={label} href={href} title={title} aria-label={title} prefetch={false}
              aria-current={path === href ? 'page' : undefined} onClick={close}>
              <Icon size={20} aria-hidden/>
              <span className="adm-label">{t(label)}</span>
              {planned && <Clock3 size={15} aria-hidden className="adm-label adm-clock"/>}
            </Link>
          );
        })}
      </nav>
      <p className="adm-label adm-legend"><Clock3 size={14} aria-hidden/>{t('planned')}</p>
      <div className="adm-bottom">
        <Link href="/home" title={t('website')} aria-label={t('website')}>
          <ArrowUpRight size={20} aria-hidden/><span className="adm-label">{t('website')}</span>
        </Link>
        <form action={logout}>
          <input type="hidden" name="locale" value={locale}/>
          <button type="submit" title={auth('logout')} aria-label={auth('logout')}>
            <LogOut size={20} aria-hidden/><span className="adm-label">{auth('logout')}</span>
          </button>
        </form>
      </div>
    </>
  );
}

export default function AdminShell({children,role}: Identity & {children:React.ReactNode}) {
  const t = useTranslations('Workspace');
  const auth = useTranslations('Admin');
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open,setOpen] = useState(false);
  const roleName = auth(role === 'owner' ? 'owner' : 'admin');
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1100px)');
    const onResize = () => { if (wide.matches) dialog.current?.close(); };
    wide.addEventListener('change',onResize);
    return () => wide.removeEventListener('change',onResize);
  },[]);
  return (
    <div className="adm-shell">
      <a className="adm-skip" href="#admin-main">{t('skip')}</a>
      <aside className="adm-rail"><Navigation/></aside>
      <dialog ref={dialog} id="admin-drawer" className="adm-drawer" aria-label={t('navigation')}
        onClose={() => setOpen(false)} onClick={event => {
          if (event.clientX > event.currentTarget.getBoundingClientRect().right) dialog.current?.close();
        }}>
        <Navigation close={() => dialog.current?.close()}/>
      </dialog>
      <header className="adm-bar">
        <button type="button" className="adm-menu" aria-label={t('open')} aria-controls="admin-drawer"
          aria-expanded={open} onClick={() => {dialog.current?.showModal();setOpen(true);}}>
          <Menu aria-hidden/>
        </button>
        <strong className="adm-area-name">{auth('area')}</strong>
        <LanguageLinks path={path}/>
        <Link className="adm-user" href="/admin/account" prefetch={false} aria-label={roleName + ' · ' + t('account')}>
          <span aria-hidden><CircleUserRound size={23}/></span>
          <strong>{roleName}</strong>
        </Link>
      </header>
      <main id="admin-main" tabIndex={-1}>{children}</main>
    </div>
  );
}
