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
export const lyricsOffset = 0.3; // seconds; positive = lyrics appear later, negative = earlier

const LRC = `
[00:01.50]What are you doing all the way over there?
[00:05.02]Like seriously?
[00:08.28]Get over here
[00:09.46]Closer, closer, come closer to me (Closer to me)
[00:15.14]Closer, closer, stay right here, baby
[00:19.50]Just a little closer (Just a little closer), just you and me
[00:24.42]Closer, closer, stay close to me
[00:29.98]Somethin' about you (Ah, yeah), I just can't get out of my mind (Mind)
[00:34.54]This feelings in my heart (In my heart), you ignite
[00:39.30](Ooh-ooh) And when you come close, can't meet your eyes
[00:43.42]You make me nervous, but I kinda like it
[00:48.96]Take it slowly (-ly), stay close to me (Ooh-ooh)
[00:53.76]I can be yours if you'll let me be
[00:59.12]No second guessing, I'm feeling you
[01:03.32]Maybe, baby, you feel it too
[01:08.42]Closer, closer, come closer to me (Closer to me)
[01:13.90]Closer, closer, stay right here, baby
[01:18.22]Just a little closer (Just a little closer), just you and me
[01:23.20]Closer, closer, stay close to me
[01:29.00]Whenever I'm with you, time goes so fast (Ooh)
[01:33.02]Wishin' somehow this moment could last
[01:37.88]Tell me your secrets (Ooh), I'll tell you mine (I'll tell you mine)
[01:42.50]And I wanna get to know you more tonight
[01:47.60]Closer, closer, come closer to me (Closer to me)
[01:52.62]Closer, closer, stay right here, baby
[01:58.00]Just a little closer (Just a little closer), just you and me
[02:02.46]Closer, closer, stay close to me, yeah
[02:10.16]Closer, closer, just a little closer
[02:15.14]Closer, closer, stay right here
[02:16.26]Stay close to me (Stay right here, baby)
[02:17.64]Just a little closer (Just a little closer), just you and me
[02:22.00]Closer, closer, stay close to me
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
