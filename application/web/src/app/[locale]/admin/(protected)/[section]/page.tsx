import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {Clock3} from 'lucide-react';
import {prepareLocale} from '@/i18n/server';
import {Link} from '@/i18n/navigation';
import {sections} from '@/admin/navigation';
import {requireAdmin} from '@/admin/session';
import {Heading} from '@/components/admin/WorkspacePage';

export default async function Section({params}: {params:Promise<{locale:string;section:string}>}) {
  const locale = await prepareLocale(params);
  const admin = await requireAdmin(locale);
  const {section} = await params;
  const item = sections.find(entry => entry.slug === section);
  if (!item) notFound();
  const t = await getTranslations({locale,namespace:'Workspace'});
  const auth = await getTranslations({locale,namespace:'Admin'});
  return (
    <>
      <Heading title={t(item.label)}/>
      {item.planned ? (
        <section className="adm-panel adm-info">
          <h2><Clock3 size={22} aria-hidden/>{t('planned')}</h2>
          <p>{t('pending')}</p>
        </section>
      ) : (
        <dl className="adm-panel adm-info">
          <dt>{auth('email')}</dt>
          <dd>{admin.email}</dd>
          <dt>{auth('role')}</dt>
          <dd>{auth(admin.role === 'owner' ? 'owner' : 'admin')}</dd>
          <dt>{t('access')}</dt>
          <dd>{t('active')}</dd>
        </dl>
      )}
      <Link className="adm-back" href="/admin">{t('back')}</Link>
    </>
  );
}
