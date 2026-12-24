import {getContent} from '@/content/server';
import {prepareLocale} from '@/i18n/server';
import AboutPageContent from '@/components/about/AboutPageContent';

export default async function AboutPage({params}: {params: Promise<{locale: string}>}) {
  const locale = await prepareLocale(params);
  const data = await getContent(locale);
  return <AboutPageContent catalogProducts={data.products} />;
}
