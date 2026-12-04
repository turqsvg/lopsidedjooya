import type { CSSProperties } from 'react';
import { stickerSize } from '@/lib/stickers';

/** Position inside the nearest `position: relative` parent. Everything is a percentage of that parent, so compositions scale as one. */
export type Place = { x: string; y: string; w: string; r?: string; z?: number };

type Props = {
  n: number;
  /** Desktop placement. */
  d: Place;
  /** Mobile placement (<= 860px). Omit to reuse desktop, pass `null` to hide on mobile. */
  m?: Place | null;
  float?: boolean;
  /** Seconds of animation offset so floating stickers do not move in sync. */
  delay?: number;
  eager?: boolean;
  /** Stickers inside a collage react to hover; decorative corner stickers do not. */
  live?: boolean;
};

/** A die-cut sticker (background removed, white outline). Purely decorative, so alt is empty. */
export function Sticker({ n, d, m, float = false, delay = 0, eager = false, live = false }: Props) {
  const [w, h] = stickerSize[n];
  const mm = m === undefined ? d : m;
  const style: Record<string, string | number> = {
    '--x': d.x, '--y': d.y, '--w': d.w, '--r': d.r ?? '0deg', '--z': d.z ?? 1, '--dl': `${delay}s`,
  };
  if (mm) {
    style['--mx'] = mm.x; style['--my'] = mm.y; style['--mw'] = mm.w; style['--mr'] = mm.r ?? d.r ?? '0deg';
    if (mm.z) style['--mz'] = mm.z;
  }
  return (
    <span className={`st${float ? ' float' : ''}${live ? ' live' : ''}`} data-m={mm ? undefined : 'off'} style={style as CSSProperties} aria-hidden>
      <img src={`/assets/stickers/joo${n}.webp`} width={w} height={h} alt="" decoding="async" loading={eager ? 'eager' : 'lazy'} {...(eager ? { fetchPriority: 'high' as const } : {})} />
    </span>
  );
}
