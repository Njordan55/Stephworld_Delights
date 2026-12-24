import {getContent} from '@/content/server';
import {notFound} from 'next/navigation';
import {prepareLocale} from '@/i18n/server';
import ProductDetails from '@/components/products/ProductDetails';

export default async function ProductDetailsPage({params}: {params: Promise<{locale: string; slug: string}>}) {
  const locale = await prepareLocale(params);
  const data = await getContent(locale);
  const {slug} = await params;
  const product = data.products.find(p => p.slug === slug);
  if (!product) notFound();
  return <ProductDetails product={product} />;
}
