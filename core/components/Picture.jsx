import { imageUrl, srcSet } from '../media.js';

/**
 * A responsive picture. `sizes` tells the browser how wide it is shown, so phones download a small file.
 * Set `priority` on the one large picture at the top of a page.
 */
export default function Picture({ image, sizes = '100vw', priority = false, className, alt }) {
  if (!image) return null;
  const middle = image.widths[Math.min(1, image.widths.length - 1)];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl(image, middle)} srcSet={srcSet(image)} sizes={sizes} width={image.width} height={image.height}
      alt={alt ?? image.alt} className={className} decoding="async"
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
    />
  );
}
