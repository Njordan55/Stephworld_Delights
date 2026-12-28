import type {CatalogProduct} from '@/content/model';
import Image from 'next/image';

export default function ProductImage({image, alt, enlarged = false}: {
  image: NonNullable<CatalogProduct['image']>;
  alt: string;
  enlarged?: boolean;
}) {
  if (enlarged && image.video) return (
    <video key={image.video.src} className="h-full w-full object-contain" controls playsInline
      preload="metadata" poster={image.src} src={image.video.src} aria-label={alt}>
      {image.video.captions && <track kind="captions" default srcLang={image.video.language}
        src={'data:text/vtt;charset=utf-8,'+encodeURIComponent(image.video.captions)}/>}
    </video>
  );
  const crop = image.crop;
  // A persistent sidebar can keep details stacked at small desktop widths.
  const frameSize = enlarged ? '(max-width: 1279px) 100vw, 50vw' : '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 34vw';
  const factor = crop ? image.width / crop.width : 1;
  return <Image src={image.src} width={image.width} height={image.height} alt={alt}
    loading={enlarged ? 'eager' : 'lazy'}
    sizes={crop ? `(max-width: 767px) ${Math.ceil(factor * 100)}vw, (max-width: ${enlarged ? 1279 : 1023}px) ${Math.ceil(factor * (enlarged ? 100 : 50))}vw, ${Math.ceil(factor * (enlarged ? 50 : 34))}vw` : frameSize}
    className={crop ? 'absolute' : `h-full w-full ${enlarged ? 'object-contain' : 'object-cover'}`}
    style={crop ? {width: `${factor * 100}%`, maxWidth: 'none', height: 'auto', left: `${-crop.x / crop.width * 100}%`, top: `${-crop.y / crop.height * 100}%`} : undefined} />;
}
