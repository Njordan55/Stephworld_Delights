import LanguageLinks from '@/components/admin/LanguageLinks';
import {getTranslations} from 'next-intl/server';
import {prepareLocale} from '@/i18n/server';
import {Link} from '@/i18n/navigation';

const flows = ['login','recover','invite','reset'] as const;
const notices = ['failed','sent','updated','unavailable','localOnly'] as const;

export default async function Login({params,searchParams}: {
  params:Promise<{locale:string}>;
  searchParams:Promise<{flow?:string;notice?:string}>
}) {
  const locale = await prepareLocale(params);
  const t = await getTranslations({locale,namespace:'Admin'});
  const query = await searchParams;
  const flow = flows.find(value => value === query.flow) ?? 'login';
  const notice = notices.find(value => value === query.notice);
  const setup = flow === 'invite' || flow === 'reset';
  return (
    <main className="admin-area px-5 pb-16">
      <section className="mx-auto max-w-md rounded-2xl border border-(--swd-border) bg-(--swd-surface) p-6 sm:p-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <strong>{t('area')}</strong>
          <LanguageLinks path={'/admin/login?flow=' + flow}/>
        </div>
        <h1>{t(flow)}</h1>
        {notice && <p className="mt-4" role="status">{t(notice)}</p>}
        {setup && <p className="mt-3 text-sm">{t('hint')}</p>}
        <form method="post" action={'/api/auth/' + flow}>
          <input type="hidden" name="locale" value={locale}/>
          {setup
            ? <label>{t('code')}<input name="code" type="password" autoComplete="one-time-code" required maxLength={256}/></label>
            : <label>{t('email')}<input name="email" type="email" autoComplete="username" required maxLength={254}/></label>}
          {flow !== 'recover' && <label>{t(setup ? 'newPassword' : 'password')}
            <input name="password" type="password" autoComplete={setup ? 'new-password' : 'current-password'}
              required minLength={setup ? 12 : 1} maxLength={72}/>
          </label>}
          {setup && <label>{t('confirm')}<input name="confirm" type="password" autoComplete="new-password" required/></label>}
          <button type="submit">{t(setup ? 'save' : flow === 'recover' ? 'send' : 'login')}</button>
        </form>
        <nav className="grid gap-3 text-sm" aria-label={t('area')}>
          {flows.filter(value => value !== flow).map(value =>
            <Link key={value} href={{pathname:'/admin/login',query:{flow:value}}}>{t(value)}</Link>)}
        </nav>
        <Link className="mt-6 inline-block" href="/products">{t('catalog')}</Link>
      </section>
    </main>
  );
}
