'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiPlay, FiPause, FiVolume2, FiVolumeX, FiMusic, FiArrowUpRight, FiType } from 'react-icons/fi';
import { lyrics, lyricsOffset } from '@content/lyrics';

/** The YouTube video used as background music (the part after v= in the link). */
const VIDEO_ID = 'IdZEv52a1ig';
const WATCH_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;
/** Optional: type the song title here to show it in the card. */
const SONG_TITLE = 'Closer';
const SONG_ARTIST = 'GEHLEE';
/** Try to start the music as soon as the site opens. Browsers often block sound until the first click or tap, so it then starts on that first interaction. */
const AUTOPLAY = true;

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
type Prefs = { volume: number; muted: boolean; wants: boolean; lyrics: boolean };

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
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLSpanElement>(null);
  const player = useRef<any>(null);
  const statusRef = useRef<Status>('idle');
  const prefs = useRef<Prefs>({ volume: 50, muted: false, wants: true, lyrics: true });

  const setStat = (s: Status) => { statusRef.current = s; setStatus(s); };
  const persist = (patch: Partial<Prefs>) => {
    prefs.current = { ...prefs.current, ...patch };
    try { localStorage.setItem('music', JSON.stringify(prefs.current)); } catch {}
  };

  const start = useCallback(async () => {
    if (player.current || !host.current) return;
    setStat('loading');
    try {
      await loadApi();
      if (player.current || !host.current) return;
      const mount = document.createElement('div');
      host.current.appendChild(mount);
      player.current = new window.YT.Player(mount, {
        width: '1', height: '1', videoId: VIDEO_ID, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, loop: 1, playlist: VIDEO_ID, playsinline: 1, rel: 0, origin: window.location.origin },
        events: {
          onReady: (e: any) => {
            e.target.setVolume(prefs.current.volume);
            if (prefs.current.muted) e.target.mute();
            if (prefs.current.wants) e.target.playVideo(); else setStat('paused');
          },
          onAutoplayBlocked: () => setStat('paused'),
          onStateChange: (e: any) => {
            const s = e.data;
            if (s === 1) setStat('playing');
            else if (s === 2) setStat('paused');
            else if (s === 0) { e.target.seekTo(0); e.target.playVideo(); }
          },
          onError: () => setStat('error'),
        },
      });
    } catch { setStat('error'); }
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('music') || 'null');
      if (saved && typeof saved.volume === 'number') {
        prefs.current = { volume: saved.volume, muted: !!saved.muted, wants: saved.wants !== false, lyrics: saved.lyrics !== false };
        setVolume(saved.volume); setMuted(!!saved.muted); setShowLyrics(saved.lyrics !== false);
      }
    } catch {}
    if (AUTOPLAY && prefs.current.wants) start();

    // Browsers only allow sound after a click, tap or key press: start (or resume) on the first one.
    const resume = (e: Event) => {
      if (box.current?.contains(e.target as Node)) return;
      if (!AUTOPLAY || !prefs.current.wants) return;
      const p = player.current;
      if (!p) { start(); return; }
      if (statusRef.current === 'paused') p.playVideo();
    };
    const evs = ['pointerdown', 'keydown', 'touchend'] as const;
    evs.forEach((n) => window.addEventListener(n, resume, { passive: true }));
    return () => {
      evs.forEach((n) => window.removeEventListener(n, resume));
      try { player.current?.destroy(); } catch {}
      player.current = null;
    };
  }, [start]);

  // Tell other parts of the page (the pink BGM card in the Gehlee section) what the player is doing,
  // and let them play/pause it.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('bgm:state', { detail: { status } }));
  }, [status]);
  useEffect(() => {
    const ask = () => window.dispatchEvent(new CustomEvent('bgm:state', { detail: { status: statusRef.current } }));
    const flip = () => toggleRef.current();
    window.addEventListener('bgm:request', ask);
    window.addEventListener('bgm:toggle', flip);
    ask();
    return () => { window.removeEventListener('bgm:request', ask); window.removeEventListener('bgm:toggle', flip); };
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

  // Follow the song to show the current lyric line.
  useEffect(() => {
    if (status !== 'playing' || !lyrics.length || !showLyrics) return;
    const tick = () => {
      const t = (player.current?.getCurrentTime?.() ?? 0) - lyricsOffset;
      let k = -1;
      for (let i = 0; i < lyrics.length; i++) { if (lyrics[i].t <= t) k = i; else break; }
      // Let a line fade away during long instrumental gaps instead of hanging on screen.
      if (k >= 0 && t - lyrics[k].t > 9 && (k + 1 >= lyrics.length || lyrics[k + 1].t - lyrics[k].t > 12)) k = -1;
      setLine((prev) => (prev === k ? prev : k));
    };
    tick();
    const id = window.setInterval(tick, 120);
    return () => window.clearInterval(id);
  }, [status, showLyrics]);

  const toggle = () => {
    const p = player.current;
    if (!p) { persist({ wants: true }); start(); return; }
    if (statusRef.current === 'playing') { persist({ wants: false }); p.pauseVideo(); }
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
  const now = line >= 0 ? lyrics[line] : null;
  const next = line + 1 < lyrics.length ? lyrics[line + 1] : null;

  return (
    <>
      {playing && showLyrics && now && (
        <div className="lyrics" aria-hidden>
          <p className="now" key={line}>{now.text}</p>
          {next && <p className="next">{next.text}</p>}
        </div>
      )}
      {playing && !lyrics.length && (
        <div className="lyrics lyrics-np" aria-hidden>
          <p className="now" key="np">♪ {SONG_TITLE} · {SONG_ARTIST}</p>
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
          <a className="music-thumb" href={WATCH_URL} target="_blank" rel="noopener noreferrer" aria-label="Watch and stream this song on YouTube (opens in a new tab)">
            {seen && <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" />}
            <span>Stream on YouTube <FiArrowUpRight aria-hidden /></span>
          </a>
          <p className="music-msg"><b>{SONG_TITLE} · {SONG_ARTIST}</b>Enjoying the song? Please stream it on YouTube ♡</p>
          <div className="music-ctl">
            <button className="icon-btn" onClick={toggle} aria-label={label} disabled={status === 'error' || status === 'loading'} title={label}>
              {playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
            </button>
            <button className="icon-btn" onClick={toggleMute} aria-label={muted ? 'Unmute music' : 'Mute music'} aria-pressed={muted} title={muted ? 'Unmute' : 'Mute'}>
              {muted || volume === 0 ? <FiVolumeX aria-hidden /> : <FiVolume2 aria-hidden />}
            </button>
            {lyrics.length > 0 && (
              <button className="icon-btn" onClick={toggleLyrics} aria-label="Show floating lyrics" aria-pressed={showLyrics} title="Lyrics">
                <FiType aria-hidden />
              </button>
            )}
            <input type="range" min={0} max={100} step={1} value={muted ? 0 : volume} onChange={(e) => changeVolume(Number(e.target.value))} aria-label="Music volume" />
          </div>
          {status === 'error' && <p className="music-err">Music can’t load right now.</p>}
          <p role="status" className="sr-only">{status === 'error' ? 'The music could not be loaded.' : status === 'loading' ? 'Loading music' : ''}</p>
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
