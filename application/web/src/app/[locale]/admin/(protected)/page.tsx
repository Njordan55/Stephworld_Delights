import {getTranslations} from 'next-intl/server';
import {prepareLocale} from '@/i18n/server';
import {Link} from '@/i18n/navigation';
import {requireAdmin} from '@/admin/session';
import {logout} from './actions';

export default async function AdminHome({params}:{params:Promise<{locale:string}>}) {
  const locale = await prepareLocale(params);
  const admin = await requireAdmin(locale);
  const t = await getTranslations({locale,namespace:'Admin'});
  return (
    <>
      <h1>{t('welcome')}</h1>
      <p className="mt-3">{t('role')} <strong>{t(admin.role === 'owner' ? 'owner' : 'admin')}</strong></p>
      <form action={logout}>
        <input type="hidden" name="locale" value={locale}/>
        <button type="submit">{t('logout')}</button>
      </form>
      <Link href="/products">{t('catalog')}</Link>
    </>
  );
}
