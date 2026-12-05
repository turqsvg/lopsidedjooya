/**
 * The BGM playlist. `id` is the part after v= in the YouTube link.
 *
 * The songs are listed A to Z by TITLE automatically (the order below doesn't matter), so a new song only needs one line here.
 * `lyrics` is optional and belongs to ONE song: only Closer has timed lyrics (see content/lyrics.ts). Songs without lyrics show
 * a "♪ title · artist" line instead, and never borrow another song's lines.
 */
import { lyrics as closerLyrics, lyricsOffset as closerLyricsOffset, type LyricLine } from './lyrics';

export type Track = { id: string; title: string; artist: string; lyrics?: LyricLine[]; lyricsOffset?: number };

/** Where to stream Closer by GEHLEE (used by the "Stream Closer" section in the Gehlee corner). The YouTube link is the same video the BGM plays. */
export const closerLinks = {
  spotify: 'https://open.spotify.com/track/7D2ZnXa4KgOg68ojItelCe',
  youtube: 'https://www.youtube.com/watch?v=IdZEv52a1ig',
};

/** The song the site opens with (and the one the pink Gehlee card calls "my BGM"). */
export const defaultTrackId = 'IdZEv52a1ig';

const list: Track[] = [
  { id: 'IdZEv52a1ig', title: 'Closer', artist: 'GEHLEE', lyrics: closerLyrics, lyricsOffset: closerLyricsOffset },
  { id: 'F72iKzo9v_I', title: 'I Thought I Saw Your Face Today', artist: 'She & Him' },
  { id: 'aUeLWHqacz4', title: 'Paubaya', artist: 'Moira Dela Torre' },
  { id: 'TgVMcXwvV8g', title: 'One Step Forward, Three Steps Back', artist: 'Olivia Rodrigo' },
  { id: 'RKQYoY2g14A', title: 'Moon Song', artist: 'beabadoobee' },
  { id: '2xGaiGVPzdE', title: 'Fly Me to the Moon', artist: 'Frank Sinatra' },
  { id: 'JGFwjMXKF2c', title: 'Pretty Girl', artist: 'KARA' },
  { id: '2L2g5Aawvbs', title: 'Let You Break My Heart Again', artist: 'Laufey, The Philharmonia Orchestra' },
  { id: '_rHx1Uohqa0', title: 'Jaljayo Good Night', artist: 'TWICE' },
  { id: 'XVD-cUxZaxY', title: 'Can’t Help Falling in Love', artist: 'Elvis Presley' },
  { id: 'JxfSAjuoNtY', title: 'Build Me Up Buttercup', artist: 'The Foundations' },
];

/** A to Z by song title (not artist). */
export const tracks: Track[] = [...list].sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));

export const trackById = (id: string): Track => tracks.find((t) => t.id === id) ?? tracks.find((t) => t.id === defaultTrackId)!;
