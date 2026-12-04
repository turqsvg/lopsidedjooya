import { banner } from '@/lib/images';
import { site } from '@content/site';

/** Your banner, never cropped. An abstract composition stands in until it is added. */
export function Banner() {
  return (
    <div className="banner">
      {banner ? (
        <img src={banner.src} width={banner.width} height={banner.height} alt={`${site.alias} banner`} fetchPriority="high" />
      ) : (
        <svg viewBox="0 0 1500 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <rect width="1500" height="500" fill="#19d3c5" />
          <path d="M930 0h250L930 500H680z" fill="#000" />
          <path d="M1215 0h70L1035 500h-70z" fill="#ffd60a" />
          <g fill="#000">{Array.from({ length: 60 }, (_, i) => <circle key={i} cx={70 + (i % 12) * 38} cy={70 + Math.floor(i / 12) * 38} r="4" />)}</g>
          <path d="M80 400c120-130 190 60 300-40s150-90 240-10" fill="none" stroke="#000" strokeWidth="14" strokeLinecap="round" />
          <path d="M1350 120l28 76 92-10-68 64 56 74-88-30-42 82-8-94-90-30 86-34z" fill="#fff" stroke="#000" strokeWidth="8" />
        </svg>
      )}
    </div>
  );
}
