/**
 * Floating lyrics for the background music (Gehlee, "Closer").
 *
 * HOW IT WORKS
 * The player reads the line of text below, in the standard LRC format, and shows each line
 * at its timestamp while the song plays. It follows seeking, pausing and looping on its own.
 *
 * HOW TO ADD THE LYRICS
 * 1. Paste timed lines between the backticks, one per line:   [mm:ss.xx] lyric text
 *    Timestamps count from the start of the YouTube video used as the BGM (see MusicPlayer.tsx).
 * 2. If every line feels early or late by the same amount, change `lyricsOffset` (seconds).
 * 3. Save. The lyrics button appears in the music card automatically once there is at least one valid line.
 *
 * Where to get timed lyrics you are allowed to display: the official lyric/captions track from the
 * label, or lines you time yourself while listening. Spotify does not offer synced lyrics to websites
 * (its public API has no lyrics endpoint, and its lyrics come from Musixmatch under licence),
 * so they cannot be pulled in automatically.
 *
 * Optional lines starting with [ar:], [ti:] etc. are ignored. Several timestamps before one text
 * ("[00:10.0][01:20.0] chorus") are supported.
 */
export const lyricsOffset = 0; // seconds; positive = lyrics appear later, negative = earlier

const LRC = `
`;

export type LyricLine = { t: number; text: string };

export function parseLrc(src: string): LyricLine[] {
  const out: LyricLine[] = [];
  for (const raw of src.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    if (!stamps.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, '').trim();
    if (!text) continue;
    for (const m of stamps) {
      const frac = m[3] ? Number(`0.${m[3]}`) : 0;
      out.push({ t: Number(m[1]) * 60 + Number(m[2]) + frac, text });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

export const lyrics: LyricLine[] = parseLrc(LRC);
