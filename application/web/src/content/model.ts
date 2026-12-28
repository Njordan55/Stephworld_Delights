export type State = 'draft' | 'published' | 'archived';
type RecordBase = {id: string; state: State};
type Translation = {id: string; locale: string};
type Video = {kind: 'video' | 'clip'; poster_id: string; duration_ms: number; has_audio: boolean; audio_codec: string | null};
type Asset = RecordBase & {
  path: string; width: number; height: number; example: boolean; ai: boolean;
  crop: {x: number; y: number; width: number; height: number} | null;
} & ({kind: 'photo'} | Video);

export type Snapshot = {
  media_assets: Asset[];
  media_translations: (Translation & {alt: string; captions?:string|null})[];
  categories: (RecordBase & {slug: string; position: number; cover_id: string | null; custom_inquiry: boolean})[];
  category_translations: (Translation & {label: string; description: string})[];
  products: (RecordBase & {slug: string; position: number; featured: boolean; category_id: string})[];
  product_translations: (Translation & {name: string; description: string; details?: string | null; customization?: string | null})[];
  product_media: {product_id: string; media_id: string; position: number}[];
  gallery_items: (RecordBase & {position: number; homepage: boolean; media_id: string; category_id: string | null})[];
  gallery_translations: (Translation & {title: string | null; description: string | null})[];
  site_settings: (RecordBase & {value: string})[];
};

function localized<T extends {id: string; locale: string}>(rows: T[], id: string, locale: string) {
  return rows.find(row => row.id === id && row.locale === locale)
    ?? rows.find(row => row.id === id && row.locale === 'en');
}

const ordered = (a: {position: number}, b: {position: number}) => a.position - b.position;

// Both the migration snapshot and the public RPC use the same relational shape.
export function resolveContent(data: Snapshot, locale: string, origin = '') {
  function url(path: string) {
    if (path.startsWith('/')) return path;
    return origin + '/storage/v1/object/public/catalog/' + path;
  }
  function image(id: string | null) {
    const asset = data.media_assets.find(a => a.id === id && a.state === 'published');
    if (!asset) return null;
    const photo = asset.kind === 'photo' ? asset :
      data.media_assets.find(a => a.id === asset.poster_id && a.kind === 'photo' && a.state === 'published');
    const text = localized(data.media_translations, asset.id, locale);
    if (!photo || !text) return null;
    return {
      src: url(photo.path), width: photo.width, height: photo.height, crop: photo.crop,
      altText: text.alt, isExample: asset.example, isAiGenerated: asset.ai,
      video: asset.kind === 'photo' ? undefined : {
        src: url(asset.path), kind: asset.kind, durationMs: asset.duration_ms,
        hasAudio: asset.has_audio, audioCodec: asset.audio_codec, captions:text.captions, language:text.locale
      }
    };
  }
  const categories = data.categories.filter(c => c.state === 'published').sort(ordered).flatMap(c => {
    const text = localized(data.category_translations, c.id, locale);
    return text ? [{id: c.id, slug: c.slug, label: text.label, description: text.description,
      customInquiry: c.custom_inquiry, image: image(c.cover_id)}] : [];
  });
  const products = data.products.filter(p => p.state === 'published').sort(ordered).flatMap(p => {
    const category = categories.find(c => c.id === p.category_id);
    const text = localized(data.product_translations, p.id, locale);
    if (!category || !text) return [];
    const images = data.product_media.filter(m => m.product_id === p.id).sort(ordered)
      .map(m => image(m.media_id)).filter(m => m !== null);
    return [{id: p.id, slug: p.slug, featured: p.featured, categorySlug: category.slug,
      categoryLabel: category.label, name: text.name, description: text.description,
      detailedDescription: text.details, customization: text.customization,
      image: images[0] ?? null, additionalImages: images.slice(1)}];
  });
  const gallery = data.gallery_items.filter(g => g.state === 'published' && g.homepage).sort(ordered).flatMap(g => {
    const category = categories.find(c => c.id === g.category_id);
    if (g.category_id && !category) return [];
    const media = image(g.media_id);
    const text = localized(data.gallery_translations, g.id, locale);
    return media ? [{id: g.id, order: g.position, showOnHomepage: g.homepage, image: media,
      categoryLabel: category?.label, isExample: media.isExample,
      title: text?.title, description: text?.description, altText: media.altText}] : [];
  });
  return {categories, products, gallery, settings: data.site_settings.filter(s => s.state === 'published')};
}

type Content = ReturnType<typeof resolveContent>;
export type CatalogProduct = Content['products'][number];
export type CategoryDefinition = Content['categories'][number];
export type GalleryItem = Content['gallery'][number];
