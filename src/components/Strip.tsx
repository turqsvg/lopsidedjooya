import { stickerSize } from '@/lib/stickers';

const order = [9, 6, 14, 2, 8, 13, 4, 10, 1, 12, 5, 16, 3, 7, 11, 15];

/** A slow-moving ribbon of stickers that separates the intro from the rest of the page. */
export function Strip() {
  const row = (copy: number) => order.map((n, i) => {
    const [w, h] = stickerSize[n];
    return <img key={`${copy}-${n}`} src={`/assets/stickers/joo${n}.webp`} width={w} height={h} alt="" loading="lazy" decoding="async" style={{ rotate: `${[-5, 4, -2, 6, -4, 3][(i + copy) % 6]}deg` }} />;
  });
  return (
    <div className="strip" aria-hidden>
      <div className="strip-track">{row(0)}{row(1)}</div>
    </div>
  );
}
