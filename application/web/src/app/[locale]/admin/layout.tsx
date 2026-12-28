import {ShieldCheck} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {prepareLocale} from '@/i18n/server';
import './admin.css';

export const metadata = {robots:{index:false,follow:false},referrer:'no-referrer' as const};

export default async function AdminLayout({children,params}: {
  children:React.ReactNode; params:Promise<{locale:string}>
}) {
  const locale = await prepareLocale(params);
  const t = await getTranslations({locale,namespace:'Admin'});
  return (
    <main className="admin-area px-5 pb-16">
      <section className="mx-auto max-w-md rounded-2xl border border-(--swd-border) bg-(--swd-surface) p-6 sm:p-9">
        <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-(--swd-primary)">
          <ShieldCheck size={19} aria-hidden />{t('area')}
        </p>
        {children}
      </section>
    </main>
  );
}
