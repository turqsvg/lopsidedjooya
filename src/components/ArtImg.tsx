import { thumb, full, still, type Piece } from '@/lib/artworks';

type Extra = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'width' | 'height'>;

/** An artwork image. Animated pieces swap to a still frame for visitors who prefer reduced motion. */
export function ArtImg({ p, kind, className, ...rest }: { p: Piece; kind: 'thumb' | 'full' } & Extra) {
  // Animated pieces have a transparent background: give them a light backing so dark line art stays visible on dark surfaces.
  const cls = [className, p.animated ? 'art-anim' : ''].filter(Boolean).join(' ') || undefined;
  // data-downloadable is what exempts an image from the site-wide protection (see ImageGuard, globals.css and proxy.ts).
  const img = <img data-downloadable="" className={cls} src={kind === 'thumb' ? thumb(p) : full(p)} width={p.width} height={p.height} alt={p.alt} {...rest} />;
  if (!p.animated) return img;
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={still(p)} />
      {img}
    </picture>
  );
}
