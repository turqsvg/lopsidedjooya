export type Piece = {
  /** Permanent URL name: the piece lives at /art/<slug>. Never change a slug after it has been shared; add new pieces with new slugs. */
  slug: string;
  /** Short display name used on the piece's own page and in link previews. */
  title: string;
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
    { slug: 'peeking-gehlee', title: 'Peeking Gehlee', src: '/assets/art/chibi/peeking-blanket', width: 720, height: 720, alt: 'Animated chibi artwork: a chibi peeking over a yellow blanket', animated: true, orig: '/assets/art-hq/chibi/peeking-blanket.gif' },
    { slug: 'jeolee-bioderm', title: 'Jeolee Bioderm', src: '/assets/art/chibi/HX7CKErbkAAaAn6-1', width: 900, height: 900, alt: 'Chibi artwork 1' },
    { slug: 'gehlee-empanada', title: 'Gehlee Empanada', src: '/assets/art/chibi/HXDHbBvaEAAim4e', width: 880, height: 900, alt: 'Chibi artwork 2' },
    { slug: 'bbq-with-winwyn', title: 'BBQ with Winwyn', src: '/assets/art/chibi/HXDIMTpaUAAhb54', width: 900, height: 386, alt: 'Chibi artwork 3' },
    { slug: 'gehwyn', title: 'Gehwyn', src: '/assets/art/chibi/HXEHwS5acAE6QkL', width: 900, height: 570, alt: 'Chibi artwork 4' },
    { slug: 'jeolee-strawberry-marshmallow', title: 'Jeolee Strawberry Marshmallow', src: '/assets/art/chibi/HXKPO1jbAAAb55n', width: 900, height: 900, alt: 'Chibi artwork 5' },
    { slug: 'jeolee-chibi', title: 'Jeolee Chibi', src: '/assets/art/chibi/HXNBJ9GbAAAn0vR', width: 900, height: 900, alt: 'Chibi artwork 6' },
    { slug: 'pamilya-marquez', title: 'Pamilya Marquez', src: '/assets/art/chibi/HXOz8sIaUAAUDa3', width: 900, height: 900, alt: 'Chibi artwork 7' },
    { slug: 'princess-pareh-chibi', title: 'Princess Pareh Chibi', src: '/assets/art/chibi/HXavXTnbUAAC6-J', width: 900, height: 900, alt: 'Chibi artwork 8' },
    { slug: 'danilee-aura', title: 'Danilee Aura', src: '/assets/art/chibi/HXqUcj9bMAAfiU3-1', width: 900, height: 668, alt: 'Chibi artwork 9' },
    { slug: 'gehlee-blue-elegant', title: 'Gehlee Blue Elegant', src: '/assets/art/chibi/HYqRAc5bwAAt8Jj', width: 900, height: 900, alt: 'Chibi artwork 10' },
];

export const comics = [
  {
    id: 'bandana-scene',
    title: 'Bandana scene',
    pages: [
    { slug: 'bandana-scene-pg-1', title: 'Bandana Scene PG 1', src: '/assets/art/comics/bandana-scene/HXUbNh7asAA95Cb', width: 675, height: 900, alt: 'Bandana scene, page 1' },
    { slug: 'bandana-scene-pg-2', title: 'Bandana Scene PG 2', src: '/assets/art/comics/bandana-scene/HXUbPp2bUAAr5-y', width: 675, height: 900, alt: 'Bandana scene, page 2' },
    { slug: 'bandana-scene-pg-illustration', title: 'Bandana Scene PG Illustration', src: '/assets/art/comics/bandana-scene/HXUbRSea4AAfSLm', width: 675, height: 900, alt: 'Bandana scene, page 3' },
    { slug: 'bandana-scene-pg-extra', title: 'Bandana Scene PG Extra', src: '/assets/art/comics/bandana-scene/HXUbT3LagAAIumS', width: 675, height: 900, alt: 'Bandana scene, page 4' },
  ],
  },
];

export const manhwa = [
  { id: 'gehjemon', label: 'Gehjemon', pieces: [
    { slug: 'gehjemon', title: 'Gehjemon', src: '/assets/art/manhwa/gehjemon/HYcEX2CaQAEaZUG', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 1' },
    { slug: 'gehjemon-gehlee', title: 'Gehjemon Gehlee', src: '/assets/art/manhwa/gehjemon/HYcEYwlbMAATIv5', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 2' },
    { slug: 'gehjemon-jeo', title: 'Gehjemon Jeo', src: '/assets/art/manhwa/gehjemon/HYcEZiba0AAZkqx', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 3' },
    { slug: 'gehjemon-nathan', title: 'Gehjemon Nathan', src: '/assets/art/manhwa/gehjemon/HYcEaUpbQAAELtz', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 4' },
    { slug: 'gehjemon-primo', title: 'Gehjemon Primo', src: '/assets/art/manhwa/gehjemon/HYcEbD1aYAAhZSB', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 5' },
  ] },
  { id: 'gehlee', label: 'Gehlee', pieces: [
    { slug: 'princess-pareh', title: 'Princess Pareh', src: '/assets/art/manhwa/gehlee/HXaetyCaUAA3TXd', width: 900, height: 506, alt: 'Manhwa-style illustration, Gehlee' },
  ] },
  { id: 'jeolee', label: 'Jeolee', pieces: [
    { slug: 'jeolee-jeo-staring', title: 'Jeolee Jeo Staring', src: '/assets/art/manhwa/jeolee/HYH-OjYa4AEf68w', width: 900, height: 529, alt: 'Manhwa-style illustration, Jeolee' },
  ] },
];

/** Every piece on the site, in gallery order, each tagged with the collection it belongs to (used for the /art/<slug> pages). */
export type Entry = { piece: Piece; category: 'Chibi' | 'Comics' | 'Manhwa'; collection: string };
export const entries: Entry[] = [
  ...chibi.map((piece): Entry => ({ piece, category: 'Chibi', collection: 'Chibi' })),
  ...comics.flatMap((c) => c.pages.map((piece): Entry => ({ piece, category: 'Comics', collection: c.title }))),
  ...manhwa.flatMap((g) => g.pieces.map((piece): Entry => ({ piece, category: 'Manhwa', collection: g.label }))),
];
export const findEntry = (slug: string) => entries.find((e) => e.piece.slug === slug);

/** Permanent address of a piece. */
export const artPath = (p: Piece) => `/art/${p.slug}`;
/** The file used for link previews: animated pieces use their still frame. */
export const previewImage = (p: Piece) => (p.animated ? still(p) : full(p));
