import {useTranslations} from 'next-intl';
import {ArrowUpRight, GalleryHorizontal, Package, Tags} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import type {getContent} from '@/content/server';
import ProductImage from '@/components/products/ProductImage';

type Catalog = Awaited<ReturnType<typeof getContent>>;

export function Heading({title,description}: {title:string;description?:string}) {
  return (
    <div className="adm-heading">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

export function CatalogOverview({catalog}:{catalog:Catalog}) {
  const t = useTranslations('Workspace');
  const photos = useTranslations('FeaturedProducts');
  const featured = catalog.products.filter(product => product.featured);
  const metrics = [
    {label:t('products'),count:catalog.products.length,icon:Package},
    {label:t('categories'),count:catalog.categories.length,icon:Tags},
    {label:t('galleryItems'),count:catalog.gallery.length,icon:GalleryHorizontal}
  ];
  return (
    <>
      <dl className="adm-metrics">
        {metrics.map(({label,count,icon:Icon}) => (
          <div className="adm-panel" key={label}>
            <dt><Icon aria-hidden size={21}/>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <section className="adm-featured" aria-labelledby="featured">
        <div className="adm-line">
          <h2 id="featured">{t('featured')}</h2>
          <Link href="/products">{t('browse')} <ArrowUpRight size={17} aria-hidden/></Link>
        </div>
        {!featured.length && <p>{t('empty')}</p>}
        <ul className="adm-grid">
          {featured.map(product => (
            <li key={product.id}>
              <Link className="adm-panel adm-card" href={'/products/' + encodeURIComponent(product.slug)}>
                <div className="adm-photo">
                  {product.image && <ProductImage image={product.image} alt=""/>}
                  {product.image?.isExample && <span>{photos(product.image.isAiGenerated ? 'aiExampleImage' : 'exampleImage')}</span>}
                </div>
                <div className="adm-caption">
                  <span>{product.categoryLabel}</span>
                  <strong>{product.name}</strong>
                  <ArrowUpRight aria-hidden size={19}/>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
