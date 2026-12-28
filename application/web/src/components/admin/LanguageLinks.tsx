import {useLocale, useTranslations} from 'next-intl';
import {routing} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';

const names = {en:'English',fr:'Français',de:'Deutsch'};

export default function LanguageLinks({path}: {path:string}) {
  const locale = useLocale();
  const t = useTranslations('Workspace');
  return (
    <nav className="adm-languages" aria-label={t('language')}>
      {routing.locales.map(code => (
        <Link key={code} locale={code} href={path} lang={code} title={names[code]}
          aria-label={code.toUpperCase() + ' · ' + names[code]} aria-current={code === locale ? 'true' : undefined}>
          {code.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
