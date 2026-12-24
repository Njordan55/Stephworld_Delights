import {getContent} from '@/content/server';
import {prepareLocale} from '@/i18n/server';
import ProductCatalog from '@/components/products/ProductCatalog';

export default async function ProductsPage({params, searchParams}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<{category?: string | string[]}>;
}) {
  const locale = await prepareLocale(params);
  const data = await getContent(locale);
  const {category: requestedCategory} = await searchParams;
  const category = data.categories.find(c => c.slug === requestedCategory);
  return <ProductCatalog products={data.products} homeCategories={data.categories} categorySlug={category?.slug} invalidCategory={requestedCategory !== undefined && !category} />;
}
