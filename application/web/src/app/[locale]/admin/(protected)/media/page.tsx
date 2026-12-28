import {getTranslations} from 'next-intl/server';
import {prepareLocale} from '@/i18n/server';
import {requireAdmin} from '@/admin/session';
import {Heading} from '@/components/admin/WorkspacePage';
import MediaLibrary from '@/media/MediaLibrary';
import '@/media/library.css';

export default async function Library({params}:{params:Promise<{locale:string}>}){
  const locale=await prepareLocale(params);
  await requireAdmin(locale);
  const t=await getTranslations({locale,namespace:'Workspace'});
  return <><Heading title={t('media')}/><MediaLibrary/></>;
}
