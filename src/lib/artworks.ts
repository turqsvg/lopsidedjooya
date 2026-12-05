export type Piece = {
  src: string; width: number; height: number; alt: string;
  /** Animated piece: <src>-t.webp / <src>-f.webp are animated, <src>-s.webp is a still frame shown to visitors who prefer reduced motion. */
  animated?: boolean;
  /** Download file, if it is not the usual /assets/art-hq/<same path>.jpg */
  orig?: string;
};
/** Files are organised by category in /public/assets/art (chibi/, comics/<series>/, manhwa/<group>/). Each piece has <src>-t.webp (thumbnail) and <src>-f.webp (full size). */
export const thumb = (p: Piece) => `${p.src}-t.webp`;
export const full = (p: Piece) => `${p.src}-f.webp`;
export const still = (p: Piece) => `${p.src}-s.webp`;
/** Highest-quality file for the Download button. The untouched originals live in /public/assets/art-hq (same folders and names as the site images). */
export const original = (p: Piece) => p.orig ?? `${p.src.replace('/assets/art/', '/assets/art-hq/')}.jpg`;

export const chibi: Piece[] = [
    { src: '/assets/art/chibi/peeking-blanket', width: 720, height: 720, alt: 'Animated chibi artwork: a chibi peeking over a yellow blanket', animated: true, orig: '/assets/art-hq/chibi/peeking-blanket.gif' },
    { src: '/assets/art/chibi/HX7CKErbkAAaAn6-1', width: 900, height: 900, alt: 'Chibi artwork 1' },
    { src: '/assets/art/chibi/HXDHbBvaEAAim4e', width: 880, height: 900, alt: 'Chibi artwork 2' },
    { src: '/assets/art/chibi/HXDIMTpaUAAhb54', width: 900, height: 386, alt: 'Chibi artwork 3' },
    { src: '/assets/art/chibi/HXEHwS5acAE6QkL', width: 900, height: 570, alt: 'Chibi artwork 4' },
    { src: '/assets/art/chibi/HXKPO1jbAAAb55n', width: 900, height: 900, alt: 'Chibi artwork 5' },
    { src: '/assets/art/chibi/HXNBJ9GbAAAn0vR', width: 900, height: 900, alt: 'Chibi artwork 6' },
    { src: '/assets/art/chibi/HXOz8sIaUAAUDa3', width: 900, height: 900, alt: 'Chibi artwork 7' },
    { src: '/assets/art/chibi/HXavXTnbUAAC6-J', width: 900, height: 900, alt: 'Chibi artwork 8' },
    { src: '/assets/art/chibi/HXqUcj9bMAAfiU3-1', width: 900, height: 668, alt: 'Chibi artwork 9' },
    { src: '/assets/art/chibi/HYqRAc5bwAAt8Jj', width: 900, height: 900, alt: 'Chibi artwork 10' },
];

export const comics = [
  {
    id: 'bandana-scene',
    title: 'Bandana scene',
    pages: [
    { src: '/assets/art/comics/bandana-scene/HXUbNh7asAA95Cb', width: 675, height: 900, alt: 'Bandana scene, page 1' },
    { src: '/assets/art/comics/bandana-scene/HXUbPp2bUAAr5-y', width: 675, height: 900, alt: 'Bandana scene, page 2' },
    { src: '/assets/art/comics/bandana-scene/HXUbRSea4AAfSLm', width: 675, height: 900, alt: 'Bandana scene, page 3' },
    { src: '/assets/art/comics/bandana-scene/HXUbT3LagAAIumS', width: 675, height: 900, alt: 'Bandana scene, page 4' },
  ],
  },
];

export const manhwa = [
  { id: 'gehjemon', label: 'Gehjemon', pieces: [
    { src: '/assets/art/manhwa/gehjemon/HYcEX2CaQAEaZUG', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 1' },
    { src: '/assets/art/manhwa/gehjemon/HYcEYwlbMAATIv5', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 2' },
    { src: '/assets/art/manhwa/gehjemon/HYcEZiba0AAZkqx', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 3' },
    { src: '/assets/art/manhwa/gehjemon/HYcEaUpbQAAELtz', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 4' },
    { src: '/assets/art/manhwa/gehjemon/HYcEbD1aYAAhZSB', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 5' },
  ] },
  { id: 'gehlee', label: 'Gehlee', pieces: [
    { src: '/assets/art/manhwa/gehlee/HXaetyCaUAA3TXd', width: 900, height: 506, alt: 'Manhwa-style illustration, Gehlee' },
  ] },
  { id: 'jeolee', label: 'Jeolee', pieces: [
    { src: '/assets/art/manhwa/jeolee/HYH-OjYa4AEf68w', width: 900, height: 529, alt: 'Manhwa-style illustration, Jeolee' },
  ] },
];
