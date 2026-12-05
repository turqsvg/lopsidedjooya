export type Piece = {
  /** Permanent URL name: the piece lives at /art/<slug>. Never change a slug after it has been shared; add new pieces with new slugs. */
  slug: string;
  /** Short display name used on the piece's own page and in link previews. */
  title: string;
  src: string; width: number; height: number; alt: string;
  /** Animated piece: <src>-t.webp / <src>.webp are animated, <src>-s.webp is a still frame shown to visitors who prefer reduced motion. */
  animated?: boolean;
  /** Download file, if it is not the usual /assets/art-hq/<same path>.jpg */
  orig?: string;
};
/** Files are organised by category in /public/assets/art (chibi/, comics/<series>/, manhwa/<group>/). Each piece has <src>-t.webp (thumbnail) and <src>.webp (full size). */
export const thumb = (p: Piece) => `${p.src}-t.webp`;
export const full = (p: Piece) => `${p.src}.webp`;
export const still = (p: Piece) => `${p.src}-s.webp`;
/** Highest-quality file for the Download button. The untouched originals live in /public/assets/art-hq (same folders and names as the site images). */
export const original = (p: Piece) => p.orig ?? `${p.src.replace('/assets/art/', '/assets/art-hq/')}.jpg`;

export const chibi: Piece[] = [
    { slug: 'peeking-gehlee', title: 'Peeking Gehlee', src: '/assets/art/chibi/peeking-gehlee', width: 720, height: 720, alt: 'Animated chibi artwork: a chibi peeking over a yellow blanket', animated: true, orig: '/assets/art-hq/chibi/peeking-gehlee.gif' },
    { slug: 'jeolee-bioderm', title: 'Jeolee Bioderm', src: '/assets/art/chibi/jeolee-bioderm', width: 900, height: 900, alt: 'Chibi artwork 1' },
    { slug: 'gehlee-empanada', title: 'Gehlee Empanada', src: '/assets/art/chibi/gehlee-empanada', width: 880, height: 900, alt: 'Chibi artwork 2' },
    { slug: 'bbq-with-winwyn', title: 'BBQ with Winwyn', src: '/assets/art/chibi/bbq-with-winwyn', width: 900, height: 386, alt: 'Chibi artwork 3' },
    { slug: 'gehwyn', title: 'Gehwyn', src: '/assets/art/chibi/gehwyn', width: 900, height: 570, alt: 'Chibi artwork 4' },
    { slug: 'jeolee-strawberry-marshmallow', title: 'Jeolee Strawberry Marshmallow', src: '/assets/art/chibi/jeolee-strawberry-marshmallow', width: 900, height: 900, alt: 'Chibi artwork 5' },
    { slug: 'jeolee-chibi', title: 'Jeolee Chibi', src: '/assets/art/chibi/jeolee-chibi', width: 900, height: 900, alt: 'Chibi artwork 6' },
    { slug: 'pamilya-marquez', title: 'Pamilya Marquez', src: '/assets/art/chibi/pamilya-marquez', width: 900, height: 900, alt: 'Chibi artwork 7' },
    { slug: 'princess-pareh-chibi', title: 'Princess Pareh Chibi', src: '/assets/art/chibi/princess-pareh-chibi', width: 900, height: 900, alt: 'Chibi artwork 8' },
    { slug: 'danilee-aura', title: 'Danilee Aura', src: '/assets/art/chibi/danilee-aura', width: 900, height: 668, alt: 'Chibi artwork 9' },
    { slug: 'gehlee-blue-elegant', title: 'Gehlee Blue Elegant', src: '/assets/art/chibi/gehlee-blue-elegant', width: 900, height: 900, alt: 'Chibi artwork 10' },
];

export const comics = [
  {
    id: 'bandana-scene',
    title: 'Bandana scene',
    pages: [
    { slug: 'bandana-scene-pg-1', title: 'Bandana Scene PG 1', src: '/assets/art/comics/bandana-scene/bandana-scene-pg-1', width: 675, height: 900, alt: 'Bandana scene, page 1' },
    { slug: 'bandana-scene-pg-2', title: 'Bandana Scene PG 2', src: '/assets/art/comics/bandana-scene/bandana-scene-pg-2', width: 675, height: 900, alt: 'Bandana scene, page 2' },
    { slug: 'bandana-scene-pg-illustration', title: 'Bandana Scene PG Illustration', src: '/assets/art/comics/bandana-scene/bandana-scene-pg-illustration', width: 675, height: 900, alt: 'Bandana scene, page 3' },
    { slug: 'bandana-scene-pg-extra', title: 'Bandana Scene PG Extra', src: '/assets/art/comics/bandana-scene/bandana-scene-pg-extra', width: 675, height: 900, alt: 'Bandana scene, page 4' },
  ],
  },
];

export const manhwa = [
  { id: 'gehjemon', label: 'Gehjemon', pieces: [
    { slug: 'gehjemon', title: 'Gehjemon', src: '/assets/art/manhwa/gehjemon/gehjemon', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 1' },
    { slug: 'gehjemon-gehlee', title: 'Gehjemon Gehlee', src: '/assets/art/manhwa/gehjemon/gehjemon-gehlee', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 2' },
    { slug: 'gehjemon-jeo', title: 'Gehjemon Jeo', src: '/assets/art/manhwa/gehjemon/gehjemon-jeo', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 3' },
    { slug: 'gehjemon-nathan', title: 'Gehjemon Nathan', src: '/assets/art/manhwa/gehjemon/gehjemon-nathan', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 4' },
    { slug: 'gehjemon-primo', title: 'Gehjemon Primo', src: '/assets/art/manhwa/gehjemon/gehjemon-primo', width: 636, height: 900, alt: 'Manhwa-style illustration, Gehjemon 5' },
  ] },
  { id: 'gehlee', label: 'Gehlee', pieces: [
    { slug: 'princess-pareh', title: 'Princess Pareh', src: '/assets/art/manhwa/gehlee/princess-pareh', width: 900, height: 506, alt: 'Manhwa-style illustration, Gehlee' },
  ] },
  { id: 'jeolee', label: 'Jeolee', pieces: [
    { slug: 'jeolee-jeo-staring', title: 'Jeolee Jeo Staring', src: '/assets/art/manhwa/jeolee/jeolee-jeo-staring', width: 900, height: 529, alt: 'Manhwa-style illustration, Jeolee' },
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
