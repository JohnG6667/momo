import type { Work } from '../data/catalog';
import assets from '../data/assets.json';

export function Artwork({
  work,
  large = false,
  eager = false,
}: {
  work: Work;
  large?: boolean;
  eager?: boolean;
}) {
  const source = assets.find(
    (asset) => asset.assetId === work.assetId && asset.variant === 'detail',
  )!;
  return (
    <img
      src={`${import.meta.env.BASE_URL}assets/artwork/${work.assetId}/${large ? 'detail' : 'preview'}.webp`}
      srcSet={
        large
          ? undefined
          : `${import.meta.env.BASE_URL}assets/artwork/${work.assetId}/preview.webp 640w, ${import.meta.env.BASE_URL}assets/artwork/${work.assetId}/detail.webp ${source.width}w`
      }
      sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 32vw"
      alt={work.alt}
      width={source.width}
      height={source.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
