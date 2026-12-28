import {getTranslations} from 'next-intl/server';
import {prepareLocale} from '@/i18n/server';
import {requireAdmin} from '@/admin/session';
import {getContent} from '@/content/server';
import {CatalogOverview, Heading} from '@/components/admin/WorkspacePage';

export default async function Dashboard({params}:{params:Promise<{locale:string}>}) {
  const locale = await prepareLocale(params);
  await requireAdmin(locale);
  const t = await getTranslations({locale,namespace:'Workspace'});
  // Only the same published snapshot used by the storefront belongs here.
  const catalog = await getContent(locale).catch(() => null);
  return (
    <>
      <Heading title={t('dashboard')} description={t('summary')}/>
      {catalog ? <CatalogOverview catalog={catalog}/> : <p role="alert">{t('unavailable')}</p>}
    </>
  );
}
