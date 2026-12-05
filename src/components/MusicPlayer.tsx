'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiPlay, FiPause, FiVolume2, FiVolumeX, FiMusic, FiArrowUpRight, FiType, FiSkipBack, FiSkipForward, FiShuffle, FiList, FiChevronDown, FiRepeat, FiArrowRight } from 'react-icons/fi';
import { tracks, trackById, defaultTrackId } from '@content/music';

/** The songs (and which one opens first) live in content/music.ts. */
const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const shuffled = <T,>(a: T[]): T[] => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
/** Try to start the music as soon as the site opens. Browsers often block sound until the first click or tap, so it then starts on that first interaction. */
const AUTOPLAY = true;
/** What the other tabs are playing right now (song, position, playing or not). A new tab continues from it while it is recent. */
const NOW_KEY = 'music-now';
const FRESH_MS = 30 * 60 * 1000;

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }

let apiPromise: Promise<void> | null = null;
function loadApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { apiPromise = null; reject(new Error('YouTube API blocked')); };
    document.head.appendChild(s);
  });
  return apiPromise;
}

type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
type Mode = 'one' | 'once' | 'all';
type Prefs = { volume: number; muted: boolean; wants: boolean; lyrics: boolean; mode: Mode; shuffle: boolean };
/** How the playlist behaves when a song ends. Shuffle is separate and works with every mode. */
const modes: { id: Mode; label: string; title: string; note: string }[] = [
  { id: 'one', label: 'Repeat 1', title: 'Repeat one: this song plays again and again', note: 'Repeat one · this song loops' },
  { id: 'once', label: 'Play once', title: 'Play all once: the whole list one time, then stop', note: 'Play once · the whole list, then it stops' },
  { id: 'all', label: 'Marathon', title: 'Marathon: the whole list, again and again', note: 'Marathon · the list starts over when it ends' },
];
const isMode = (m: unknown): m is Mode => m === 'one' || m === 'once' || m === 'all';

export function MusicPlayer() {
  const [status, setStatus] = useState<Status>('idle');
  const [volume, setVolume] = useState(50);
  const [muted, setMuted] = useState(false);
  const [showLyrics, setShowLyrics] = useState(true);
  const [line, setLine] = useState(-1);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false); // closed on purpose: stay closed until the pointer leaves and comes back
  const [seen, setSeen] = useState(false);
  const [trackId, setTrackId] = useState(defaultTrackId);
  const [shuffle, setShuffle] = useState(false);
  const [mode, setModeState] = useState<Mode>('all');
  const [finished, setFinished] = useState(false); // 'Play once' reached the end of the list
  const [listOpen, setListOpen] = useState(false);
  const [bad, setBad] = useState<string[]>([]); // songs YouTube would not play here (embedding off, removed...)
  const [trackErr, setTrackErr] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLSpanElement>(null);
  const player = useRef<any>(null);
  const statusRef = useRef<Status>('idle');
  const prefs = useRef<Prefs>({ volume: 50, muted: false, wants: true, lyrics: true, mode: 'all', shuffle: false });
  const trackRef = useRef(defaultTrackId);       // the song that should be playing right now
  const shuffleRef = useRef(false);
  const modeRef = useRef<Mode>('all');
  const endedRef = useRef(false);                // 'Play once' finished: do not auto-restart on the next click
  const queue = useRef<{ order: string[]; pos: number }>({ order: [], pos: 0 }); // shuffle order: current song first, then the rest
  const badRef = useRef(new Set<string>());
  const readyRef = useRef(false);
  const loadedRef = useRef(defaultTrackId);       // the song the player was created with
  const timers = useRef<{ load: number; err: number }>({ load: 0, err: 0 });
  const tabId = useRef(Math.random().toString(36).slice(2));
  const chan = useRef<BroadcastChannel | null>(null);   // talks to the other open tabs of this site
  const seekOnReady = useRef(0);                         // continue a song another tab was playing from here (seconds)
  const wasPlaying = useRef(false);

  const setStat = (s: Status) => { statusRef.current = s; setStatus(s); };
  const persist = (patch: Partial<Prefs>) => {
    prefs.current = { ...prefs.current, ...patch };
    try { localStorage.setItem('music', JSON.stringify(prefs.current)); } catch {}
  };

  /** Tell the other tabs (through storage) which song this tab is on and how far in it is. */
  const writeNow = (t?: number, playing?: boolean) => {
    try { localStorage.setItem(NOW_KEY, JSON.stringify({ id: trackRef.current, t: t ?? player.current?.getCurrentTime?.() ?? 0, playing: playing ?? statusRef.current === 'playing', at: Date.now() })); } catch {}
  };

  const start = useCallback(async () => {
    if (player.current || !host.current) return;
    setStat('loading');
    try {
      await loadApi();
      if (player.current || !host.current) return;
      const mount = document.createElement('div');
      host.current.appendChild(mount);
      loadedRef.current = trackRef.current;
      player.current = new window.YT.Player(mount, {
        width: '1', height: '1', videoId: trackRef.current, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, origin: window.location.origin },
        events: {
          onReady: (e: any) => {
            readyRef.current = true;
            e.target.setVolume(prefs.current.volume);
            if (prefs.current.muted) e.target.mute();
            // A song was picked while the player was still starting up: switch to it now.
            if (trackRef.current !== loadedRef.current) { setStat('loading'); e.target.loadVideoById(trackRef.current); return; }
            if (seekOnReady.current > 1) { try { e.target.seekTo(seekOnReady.current, true); } catch {} }
            seekOnReady.current = 0;
            if (prefs.current.wants) e.target.playVideo(); else setStat('paused');
          },
          onAutoplayBlocked: () => setStat('paused'),
          onStateChange: (e: any) => {
            const s = e.data;
            if (s === 1) { window.clearTimeout(timers.current.load); setStat('playing'); }
            else if (s === 2 || s === 5) setStat('paused');
            else if (s === 0) onEndedRef.current();
          },
          onError: () => onTrackErrorRef.current(),
        },
      });
    } catch { setStat('error'); }
  }, []);

  useEffect(() => {
    // Pick up where the other tabs are: the song they last played, and how far into it they are.
    try {
      const n = JSON.parse(localStorage.getItem(NOW_KEY) || 'null');
      if (n && typeof n.id === 'string' && Date.now() - n.at < FRESH_MS && tracks.some((t) => t.id === n.id)) {
        trackRef.current = n.id; loadedRef.current = n.id; setTrackId(n.id);
        if (n.playing && Date.now() - n.at < 8000) seekOnReady.current = (n.t || 0) + (Date.now() - n.at) / 1000;
      }
    } catch {}
    // Settings (volume, mode, shuffle, lyrics, play/pause wish) are shared by every tab.
    const apply = (saved: any, live: boolean) => {
      if (!saved || typeof saved.volume !== 'number') return;
      const m: Mode = isMode(saved.mode) ? saved.mode : 'all';
      prefs.current = { volume: saved.volume, muted: !!saved.muted, wants: saved.wants !== false, lyrics: saved.lyrics !== false, mode: m, shuffle: !!saved.shuffle };
      setVolume(saved.volume); setMuted(!!saved.muted); setShowLyrics(saved.lyrics !== false);
      modeRef.current = m; setModeState(m);
      const sh = !!saved.shuffle;
      if (sh !== shuffleRef.current) { shuffleRef.current = sh; setShuffle(sh); if (sh) rebuildQueue(trackRef.current); }
      if (live) {
        const p = player.current;
        if (p && readyRef.current) { try { p.setVolume(saved.volume); if (saved.muted) p.mute(); else p.unMute(); } catch {} }
      }
    };
    try { apply(JSON.parse(localStorage.getItem('music') || 'null'), false); } catch {}
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'music' || !e.newValue) return;
      try { apply(JSON.parse(e.newValue), true); } catch {}
    };
    window.addEventListener('storage', onStorage);
    // Only one tab plays at a time: when another tab starts a song, this one goes quiet and shows the same song.
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel('lopsided-music');
      chan.current = ch;
      ch.onmessage = (ev) => {
        const m = ev.data;
        if (!m || m.type !== 'playing' || m.from === tabId.current) return;
        const p = player.current;
        if (p && statusRef.current === 'playing') { try { p.pauseVideo(); } catch {} } // not saved: the music is still wanted, just in the other tab
        if (typeof m.id === 'string' && m.id !== trackRef.current && tracks.some((t) => t.id === m.id)) {
          trackRef.current = m.id; setTrackId(m.id); setLine(-1);
          if (shuffleRef.current) rebuildQueue(m.id);
          if (p && readyRef.current) { try { p.cueVideoById(m.id); } catch {} } // loads the song without playing it
        }
      };
    } catch {}
    if (AUTOPLAY && prefs.current.wants) start();

    // Browsers only allow sound after a click, tap or key press: start (or resume) on the first one.
    const resume = (e: Event) => {
      if (box.current?.contains(e.target as Node)) return;
      if (!AUTOPLAY || !prefs.current.wants || endedRef.current) return;
      const p = player.current;
      if (!p) { start(); return; }
      if (statusRef.current === 'paused') p.playVideo();
    };
    const evs = ['pointerdown', 'keydown', 'touchend'] as const;
    evs.forEach((n) => window.addEventListener(n, resume, { passive: true }));
    return () => {
      evs.forEach((n) => window.removeEventListener(n, resume));
      window.removeEventListener('storage', onStorage);
      try { ch?.close(); } catch {}
      chan.current = null;
      try { player.current?.destroy(); } catch {}
      player.current = null; readyRef.current = false;
      window.clearTimeout(timers.current.load); window.clearTimeout(timers.current.err);
    };
  }, [start]);

  // Tell other parts of the page (the pink BGM card in the Gehlee section) what the player is doing,
  // and let them play/pause it.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('bgm:state', { detail: { status } }));
  }, [status]);
  // While this tab plays: tell the other tabs (they go quiet and show the same song) and keep the shared position fresh.
  useEffect(() => {
    if (status !== 'playing') { if (wasPlaying.current) { wasPlaying.current = false; writeNow(undefined, false); } return; }
    wasPlaying.current = true;
    try { chan.current?.postMessage({ type: 'playing', id: trackRef.current, from: tabId.current }); } catch {}
    writeNow();
    const id = window.setInterval(() => writeNow(), 2000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);
  useEffect(() => {
    const t = trackById(trackId);
    window.dispatchEvent(new CustomEvent('bgm:track', { detail: { id: t.id, title: t.title, artist: t.artist } }));
  }, [trackId]);
  useEffect(() => {
    const ask = () => {
      window.dispatchEvent(new CustomEvent('bgm:state', { detail: { status: statusRef.current } }));
      const t = trackById(trackRef.current);
      window.dispatchEvent(new CustomEvent('bgm:track', { detail: { id: t.id, title: t.title, artist: t.artist } }));
    };
    const flip = () => toggleRef.current();
    const choose = (e: Event) => { const id = (e as CustomEvent<{ id?: string }>).detail?.id; if (id) selectRef.current(id); };
    window.addEventListener('bgm:request', ask);
    window.addEventListener('bgm:toggle', flip);
    const hush = () => { const p = player.current; if (p && statusRef.current === 'playing') { persist({ wants: false }); p.pauseVideo(); } };
    window.addEventListener('bgm:select', choose);
    window.addEventListener('bgm:pause', hush);
    ask();
    return () => { window.removeEventListener('bgm:request', ask); window.removeEventListener('bgm:toggle', flip); window.removeEventListener('bgm:select', choose); window.removeEventListener('bgm:pause', hush); };
  }, []);

  // The player and the lyrics blend into the Gehlee section's pink as that section's edge passes them.
  // --zone is 0 (usual turquoise/yellow) .. 1 (pink), tied to where the section really is on screen:
  // the reference line is the player's own height near the bottom of the viewport.
  useEffect(() => {
    const el = document.getElementById('gehlee');
    if (!el) return;
    const RAMP = 70; // px of scroll over which the colours blend while the edge crosses the player
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const ref = window.innerHeight - 46;
      const z = Math.min(1, Math.max(0, (ref - r.top) / RAMP + 0.5)) * Math.min(1, Math.max(0, (r.bottom - ref) / RAMP + 0.5));
      document.body.style.setProperty('--zone', z.toFixed(3));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue);
      if (raf) cancelAnimationFrame(raf);
      document.body.style.removeProperty('--zone');
    };
  }, []);

  // Follow the song to show the current lyric line. Lyrics belong to one song (content/music.ts); the line is cleared the
  // moment the song changes, and the clock is only trusted once the player has really switched to the new video.
  useEffect(() => { setLine(-1); }, [trackId]);
  useEffect(() => {
    const cur = trackById(trackId);
    const ly = cur.lyrics ?? [];
    const offset = cur.lyricsOffset ?? 0;
    if (status !== 'playing' || !ly.length || !showLyrics) return;
    const tick = () => {
      const p = player.current;
      if (p?.getVideoData?.()?.video_id !== trackId) { setLine((prev) => (prev === -1 ? prev : -1)); return; }
      const t = (p?.getCurrentTime?.() ?? 0) - offset;
      let k = -1;
      for (let i = 0; i < ly.length; i++) { if (ly[i].t <= t) k = i; else break; }
      // Let a line fade away during long instrumental gaps instead of hanging on screen.
      if (k >= 0 && t - ly[k].t > 9 && (k + 1 >= ly.length || ly[k + 1].t - ly[k].t > 12)) k = -1;
      setLine((prev) => (prev === k ? prev : k));
    };
    tick();
    const id = window.setInterval(tick, 120);
    return () => window.clearInterval(id);
  }, [status, showLyrics, trackId]);

  // ---- playlist: pick a song, next / previous, shuffle ----
  const playableIds = () => tracks.filter((t) => !badRef.current.has(t.id)).map((t) => t.id);
  const rebuildQueue = (first: string) => { queue.current = { order: [first, ...shuffled(playableIds().filter((id) => id !== first))], pos: 0 }; };

  /** Switch the player to a song (every way of changing songs ends up here). */
  const load = (id: string) => {
    persist({ wants: true });
    endedRef.current = false; setFinished(false);
    window.clearTimeout(timers.current.err); setTrackErr('');
    trackRef.current = id; setTrackId(id);
    writeNow(0, false); // other tabs (and new ones) now know which song this is
    setLine(-1); // never leave the previous song's lyric on screen
    const p = player.current;
    if (!p) { start(); return; }        // not created yet (or the API had failed): create it with this song
    if (!readyRef.current) return;      // still starting up: onReady switches to trackRef
    setStat('loading');
    try { p.loadVideoById(id); } catch { setStat('error'); return; }
    window.clearTimeout(timers.current.load);
    timers.current.load = window.setTimeout(() => { if (statusRef.current === 'loading') setStat('paused'); }, 10000);
  };
  /** Choose a song from the list. Clicking the song that is already current plays / pauses it. */
  const pick = (id: string) => {
    if (id === trackRef.current && player.current && readyRef.current) { toggleRef.current(); return; }
    if (shuffleRef.current) rebuildQueue(id);
    load(id);
  };
  /** Used by the Gehlee section: play this exact song (never pauses it, never turns shuffle on). */
  const select = (id: string) => {
    if (badRef.current.has(id)) return;
    if (id === trackRef.current && player.current && readyRef.current) { if (statusRef.current !== 'playing') toggleRef.current(); return; }
    if (shuffleRef.current) rebuildQueue(id);
    load(id);
  };
  const selectRef = useRef<(id: string) => void>(() => {});
  selectRef.current = select;
  const restart = () => { const p = player.current; if (p) { endedRef.current = false; setFinished(false); p.seekTo(0, true); p.playVideo(); persist({ wants: true }); } };
  /** dir 1 = next, -1 = previous. Follows the shuffle order when shuffle is on, the A-Z list otherwise. */
  const step = (dir: 1 | -1) => {
    const ids = playableIds();
    if (!ids.length) return;
    if (dir === -1 && (player.current?.getCurrentTime?.() ?? 0) > 3) { restart(); return; } // like most players: first press restarts the song
    if (shuffleRef.current) {
      const q = queue.current;
      let pos = q.pos + dir;
      while (pos >= 0 && pos < q.order.length && badRef.current.has(q.order[pos])) pos += dir;
      if (pos < 0) { restart(); return; }
      if (pos >= q.order.length) { // played everything: reshuffle, without repeating the song that just finished
        const fresh = shuffled(ids);
        if (fresh.length > 1 && fresh[0] === trackRef.current) fresh.push(fresh.shift()!);
        queue.current = { order: fresh, pos: 0 };
        load(fresh[0]); return;
      }
      q.pos = pos; load(q.order[pos]); return;
    }
    const n = tracks.length;
    const i = tracks.findIndex((t) => t.id === trackRef.current);
    for (let k = 1; k <= n; k++) {
      const t = tracks[(((i + dir * k) % n) + n) % n];
      if (!badRef.current.has(t.id)) { load(t.id); return; }
    }
  };
  const toggleShuffle = () => {
    const next = !shuffleRef.current;
    shuffleRef.current = next; setShuffle(next); persist({ shuffle: next });
    if (next) rebuildQueue(trackRef.current);
  };
  const setMode = (m: Mode) => { modeRef.current = m; setModeState(m); persist({ mode: m }); };
  /** The song that follows the current one WITHOUT wrapping round (used by 'Play once'); null at the end of the list. */
  const upcoming = (): { id: string; pos: number } | null => {
    if (shuffleRef.current) {
      const q = queue.current;
      let pos = q.pos + 1;
      while (pos < q.order.length && badRef.current.has(q.order[pos])) pos++;
      return pos < q.order.length ? { id: q.order[pos], pos } : null;
    }
    const i = tracks.findIndex((t) => t.id === trackRef.current);
    for (let k = i + 1; k < tracks.length; k++) if (!badRef.current.has(tracks[k].id)) return { id: tracks[k].id, pos: 0 };
    return null;
  };
  /** 'Play once' reached the end: stop, and remember it so the next press of play starts the list again from the top. */
  const finish = () => {
    endedRef.current = true; setFinished(true); setLine(-1);
    try { player.current?.stopVideo(); } catch {}
    setStat('paused');
  };
  const replayAll = () => {
    const ids = playableIds();
    if (!ids.length) return;
    if (shuffleRef.current) { const order = shuffled(ids); queue.current = { order, pos: 0 }; load(order[0]); } else load(ids[0]);
  };
  // A song ended: shuffle moves on to a random one, otherwise the chosen song repeats (as the BGM always did).
  const onEndedRef = useRef<() => void>(() => {});
  onEndedRef.current = () => {
    const m = modeRef.current;
    if (m === 'one') { restart(); return; }
    if (m === 'all') { step(1); return; } // follows A to Z, or the shuffle order; wraps round (reshuffles) at the end
    const nx = upcoming();                // 'once'
    if (!nx) { finish(); return; }
    if (shuffleRef.current) queue.current.pos = nx.pos;
    load(nx.id);
  };
  // YouTube refused this song (embedding switched off, removed, region...): remember it, say so, and move to one that plays.
  const onTrackErrorRef = useRef<() => void>(() => {});
  onTrackErrorRef.current = () => {
    const id = trackRef.current;
    badRef.current.add(id); setBad([...badRef.current]);
    window.clearTimeout(timers.current.load);
    if (playableIds().length) {
      if (shuffleRef.current) { const q = queue.current; const at = q.order.indexOf(id); if (at >= 0) { q.order.splice(at, 1); q.pos = at - 1; } }
      if (modeRef.current === 'once' && !upcoming()) finish(); else step(1); // switching clears any old message, so the notice is set after it
      setTrackErr(`“${trackById(id).title}” can’t be played here, so it was skipped.`);
      window.clearTimeout(timers.current.err);
      timers.current.err = window.setTimeout(() => setTrackErr(''), 9000);
    } else { setTrackErr('None of the songs can be played right now.'); setStat('error'); }
  };

  const toggle = () => {
    const p = player.current;
    if (!p) { persist({ wants: true }); start(); return; }
    if (endedRef.current && statusRef.current !== 'playing') { replayAll(); return; }
    if (statusRef.current === 'playing') { persist({ wants: false }); p.pauseVideo(); }
    else if (badRef.current.has(trackRef.current)) { step(1); }
    else { persist({ wants: true }); p.playVideo(); }
  };
  const toggleRef = useRef<() => void>(() => {});
  toggleRef.current = toggle;
  const toggleMute = () => {
    const next = !muted;
    setMuted(next); persist({ muted: next });
    const p = player.current;
    if (p) { if (next) p.mute(); else p.unMute(); }
  };
  const changeVolume = (v: number) => {
    const m = v === 0;
    setVolume(v); setMuted(m); persist({ volume: v, muted: m });
    const p = player.current;
    if (p) { p.setVolume(v); if (m) p.mute(); else p.unMute(); }
  };
  const toggleLyrics = () => { const n = !showLyrics; setShowLyrics(n); persist({ lyrics: n }); if (!n) setLine(-1); };

  const playing = status === 'playing';
  const open = pinned || focused || (hover && !dismissed);
  // Close the card no matter what opened it (hover, click-to-pin or keyboard focus).
  const close = () => {
    setPinned(false); setFocused(false); setHover(false); setDismissed(true);
    const a = document.activeElement as HTMLElement | null;
    if (a && box.current?.contains(a)) a.blur();
  };
  // Esc, or a press anywhere outside the player, closes it.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', down, true);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', down, true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (open && !seen) setSeen(true);
  const label = status === 'error' ? 'Music unavailable' : playing ? 'Pause music' : 'Play music';
  const track = trackById(trackId);
  const trackLyrics = track.lyrics ?? [];
  const now = line >= 0 ? trackLyrics[line] ?? null : null;
  const next = line >= 0 && line + 1 < trackLyrics.length ? trackLyrics[line + 1] : null;

  return (
    <>
      {playing && showLyrics && now && (
        <div className="lyrics" aria-hidden>
          <p className="now" key={line}>{now.text}</p>
          {next && <p className="next">{next.text}</p>}
        </div>
      )}
      {playing && !trackLyrics.length && (
        <div className="lyrics lyrics-np" aria-hidden key={trackId}>
          <p className="now">♪ {track.title} · {track.artist}</p>
        </div>
      )}
      <div
        ref={box}
        className={`music${status === 'idle' || status === 'paused' ? ' idle' : ''}`}
        data-open={open ? '' : undefined}
        data-playing={playing ? '' : undefined}
        role="group"
        aria-label="Background music"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') { setHover(false); setDismissed(false); } }}
        onFocus={(e) => {
          // Only keyboard focus keeps it open; a mouse click on a button must not leave it stuck open.
          let kb = true; try { kb = (e.target as HTMLElement).matches(':focus-visible'); } catch { /* old browser: treat as keyboard */ }
          if (kb) setFocused(true);
        }}
        onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setFocused(false); }}
      >
        <span ref={host} className="music-host" aria-hidden />
        <div className="music-card" id="music-card" inert={!open}>
          <div className="music-hero">
            {seen && <span className="music-hero-art" aria-hidden><img key={trackId} src={`https://i.ytimg.com/vi/${trackId}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" /></span>}
            <div className="music-now">
              <a className="music-thumb" href={watchUrl(trackId)} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden>
                {seen && <img key={trackId} src={`https://i.ytimg.com/vi/${trackId}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" />}
              </a>
              <p className="music-msg">
                <b>{track.title}</b>
                <span>{track.artist}</span>
                <a className="music-yt" href={watchUrl(trackId)} target="_blank" rel="noopener noreferrer" aria-label={`Watch and stream ${track.title} by ${track.artist} on YouTube (opens in a new tab)`}>Stream on YouTube <FiArrowUpRight aria-hidden /></a>
              </p>
            </div>
            <div className="music-ctl transport">
              <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous song" title="Previous song"><FiSkipBack aria-hidden /></button>
              <button className="icon-btn play" onClick={toggle} aria-label={label} disabled={status === 'error' || status === 'loading'} title={label}>
                {playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
              </button>
              <button className="icon-btn" onClick={() => step(1)} aria-label="Next song" title="Next song"><FiSkipForward aria-hidden /></button>
              <button className="icon-btn shuf" onClick={toggleShuffle} aria-label="Shuffle" aria-pressed={shuffle} title={shuffle ? 'Shuffle is on: random order' : 'Shuffle is off: A to Z order'}><FiShuffle aria-hidden /></button>
            </div>
          </div>
          <div className="music-modes" role="group" aria-label="Playback mode">
            {modes.map((m) => (
              <button key={m.id} className="music-modebtn" aria-pressed={mode === m.id} onClick={() => setMode(m.id)} title={m.title}>
                {m.id === 'one' ? <span className="mode-ico"><FiRepeat aria-hidden /><i aria-hidden>1</i></span> : m.id === 'once' ? <FiArrowRight aria-hidden /> : <FiRepeat aria-hidden />}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
          {finished && <p className="music-mode" role="status">The list is finished · press play to start it again</p>}
          <div className="music-ctl">
            <button className="icon-btn" onClick={toggleMute} aria-label={muted ? 'Unmute music' : 'Mute music'} aria-pressed={muted} title={muted ? 'Unmute' : 'Mute'}>
              {muted || volume === 0 ? <FiVolumeX aria-hidden /> : <FiVolume2 aria-hidden />}
            </button>
            {trackLyrics.length > 0 && (
              <button className="icon-btn" onClick={toggleLyrics} aria-label="Show floating lyrics" aria-pressed={showLyrics} title="Lyrics">
                <FiType aria-hidden />
              </button>
            )}
            <input type="range" min={0} max={100} step={1} value={muted ? 0 : volume} onChange={(e) => changeVolume(Number(e.target.value))} aria-label="Music volume" />
          </div>
          <button className="music-listbtn" aria-expanded={listOpen} aria-controls="music-list" onClick={() => setListOpen((v) => !v)}>
            <span><FiList aria-hidden /> Song list <small>{tracks.length}</small></span><FiChevronDown aria-hidden />
          </button>
          {listOpen && (
            <ol className="music-list" id="music-list" aria-label="Songs, A to Z by title">
              {tracks.map((t, i) => {
                const cur = t.id === trackId;
                const off = bad.includes(t.id);
                return (
                  <li key={t.id}>
                    <button aria-current={cur ? 'true' : undefined} disabled={off} onClick={() => pick(t.id)}>
                      <span className="music-idx" aria-hidden>{cur && playing ? <span className="music-eq"><i /><i /><i /></span> : String(i + 1).padStart(2, '0')}</span>
                      <span className="music-song"><b>{t.title}</b><small>{t.artist}{off ? ' · unavailable here' : ''}</small></span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          {trackErr && <p className="music-err" role="status">{trackErr}</p>}
          {status === 'error' && <p className="music-err">Music can’t load right now.</p>}
          <p role="status" className="sr-only">{status === 'error' ? 'The music could not be loaded.' : status === 'loading' ? 'Loading music' : playing ? `Now playing ${track.title} by ${track.artist}` : ''}</p>
        </div>
        <span className="disc-wrap">
          {playing && <span className="music-notes" aria-hidden><i>♪</i><i>♫</i><i>♪</i></span>}
          <button className="disc" aria-expanded={open} aria-controls="music-card" aria-label="Music player" onClick={() => { if (open) close(); else { setDismissed(false); setPinned(true); } }}>
            <span className="disc-label"><FiMusic aria-hidden /></span>
          </button>
        </span>
      </div>
    </>
  );
}
