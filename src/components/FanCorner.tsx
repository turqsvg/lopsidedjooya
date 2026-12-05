'use client';
import { useEffect, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiHeart, FiMapPin, FiPause, FiPlay, FiUsers, FiArrowUpRight } from 'react-icons/fi';
import { FaSpotify, FaYoutube } from 'react-icons/fa';
import { fanChapters, fanReasons, nanVideos } from '@content/about';
import { closerLinks } from '@content/music';

import { meetSize } from '@/lib/gehlee';

const pad = (n: number) => String(n + 1).padStart(2, '0');
const BGM_ID = 'IdZEv52a1ig'; // Closer by GEHLEE (same video as closerLinks.youtube)

/** YouTube thumbnail that hides itself (showing the pink gradient behind it) if it cannot load, even if it failed before hydration. */
function Thumb({ id }: { id: string }) {
  const hide = (img: HTMLImageElement | null) => { if (img && img.complete && img.naturalWidth === 0) img.style.visibility = 'hidden'; };
  return <img ref={hide} src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />;
}

/* ---------- pink BGM card (controls the shared floating player) ---------- */
function BgmCard() {
  const [status, setStatus] = useState<string>('idle');
  // The card shows whichever song the floating player is on (pick any song in the floating player, or hit “Play Gehlee’s Closer” here).
  const [track, setTrack] = useState({ id: BGM_ID, title: 'Closer', artist: 'GEHLEE' });
  useEffect(() => {
    const on = (e: Event) => setStatus((e as CustomEvent<{ status: string }>).detail.status);
    const onTrack = (e: Event) => setTrack((e as CustomEvent<typeof track>).detail);
    window.addEventListener('bgm:state', on);
    window.addEventListener('bgm:track', onTrack);
    window.dispatchEvent(new Event('bgm:request'));
    return () => { window.removeEventListener('bgm:state', on); window.removeEventListener('bgm:track', onTrack); };
  }, []);
  const playing = status === 'playing';
  const err = status === 'error';
  const isDefault = track.id === BGM_ID;
  return (
    <section className="fc-bgm" data-playing={playing ? '' : undefined} data-long={track.title.length > 18 ? '' : undefined} aria-label="Background music">
      <span className="fc-bgm-bg" aria-hidden><img key={track.id} src={`https://i.ytimg.com/vi/${track.id}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" /></span>
      <div className="fc-bgm-body">
        <small>{playing ? 'now playing' : isDefault ? 'gehlee · closer' : 'selected song'}</small>
        <b>{track.title}</b>
        <span>{track.artist}</span>
        <a className="fc-bgm-yt" href={`https://www.youtube.com/watch?v=${track.id}`} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${track.title} by ${track.artist} on YouTube (opens in a new tab)`}>{isDefault ? 'Watch the MV' : 'Stream on YouTube'} <FiArrowUpRight aria-hidden /></a>
        <span className="eq" aria-hidden><i /><i /><i /><i /><i /></span>
      </div>      <button className="fc-bgm-btn" onClick={() => window.dispatchEvent(new Event('bgm:toggle'))} disabled={err} aria-pressed={playing} aria-label={playing ? 'Pause music' : 'Play music'}>
        {playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
      </button>
      <button className="fc-bgm-pick" onClick={() => window.dispatchEvent(new CustomEvent('bgm:select', { detail: { id: BGM_ID } }))} disabled={err} aria-pressed={isDefault && playing} aria-label={isDefault ? (playing ? 'Closer by GEHLEE is playing' : 'Play Closer by GEHLEE') : 'Switch to Closer by GEHLEE'}>
        <FiHeart aria-hidden /> {isDefault && playing ? 'Playing Closer' : 'Play Gehlee’s Closer'} <small>lyrics on</small>
      </button>
    </section>
  );
}

/* ---------- “Stream Closer” (Spotify + YouTube) ---------- */
function StreamCloser() {
  const [status, setStatus] = useState('idle');
  const [id, setId] = useState('');
  useEffect(() => {
    const on = (e: Event) => setStatus((e as CustomEvent<{ status: string }>).detail.status);
    const onTrack = (e: Event) => setId((e as CustomEvent<{ id: string }>).detail.id);
    window.addEventListener('bgm:state', on);
    window.addEventListener('bgm:track', onTrack);
    window.dispatchEvent(new Event('bgm:request'));
    return () => { window.removeEventListener('bgm:state', on); window.removeEventListener('bgm:track', onTrack); };
  }, []);
  const hereNow = id === BGM_ID && status === 'playing';
  // Streaming opens in a new tab: pause the site's BGM first so the two never play over each other.
  const hush = () => window.dispatchEvent(new Event('bgm:pause'));
  return (
    <section className="fc-stream" data-playing={hereNow ? '' : undefined} aria-labelledby="fc-stream-h">
      <Spark className="k1" /><Spark className="k2" /><Heart className="k3" />
      <div className="fc-stream-art" aria-hidden>
        <Thumb id={BGM_ID} />
        <span className="eq"><i /><i /><i /><i /><i /></span>
      </div>
      <div className="fc-stream-body">
        <small>new on repeat ♡</small>
        <h3 id="fc-stream-h">Stream “Closer”</h3>
        <p>Gehlee’s <b>“Closer”</b> is out on Spotify and YouTube. Pick your favourite place to listen. Every play is a little cheer for her.</p>
        <div className="fc-stream-btns">
          <a className="fc-stream-btn spotify" href={closerLinks.spotify} target="_blank" rel="noopener noreferrer" onClick={hush} aria-label="Listen to Closer by GEHLEE on Spotify (opens in a new tab)">
            <FaSpotify aria-hidden /><span><small>Listen on</small><b>Spotify</b></span><FiArrowUpRight aria-hidden />
          </a>
          <a className="fc-stream-btn youtube" href={closerLinks.youtube} target="_blank" rel="noopener noreferrer" onClick={hush} aria-label="Watch Closer by GEHLEE on YouTube (opens in a new tab)">
            <FaYoutube aria-hidden /><span><small>Watch on</small><b>YouTube</b></span><FiArrowUpRight aria-hidden />
          </a>
        </div>
        <button className="fc-stream-here" onClick={() => window.dispatchEvent(new CustomEvent('bgm:select', { detail: { id: BGM_ID } }))} aria-pressed={hereNow}>
          {hereNow ? <FiHeart aria-hidden /> : <FiPlay aria-hidden />} {hereNow ? 'Playing here with floating lyrics' : 'Play it here, with floating lyrics'}
        </button>
      </div>
    </section>
  );
}

/* ---------- “NaN” videos ---------- */
function NanVideos() {
  return (
    <ul className="fc-vids" aria-label="Watch the NaN performance on YouTube">
      {nanVideos.map((v) => (
        <li key={v.id} className={`fc-vid ${v.kind}`}>
          <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" aria-label={`${v.title}: NaN performance, opens on YouTube in a new tab`}>
            <span className="fc-vid-shot">
              <Thumb id={v.id} />
              <span className="fc-vid-badge">{v.kind === 'focus' ? <FiHeart aria-hidden /> : <FiUsers aria-hidden />}{v.badge}</span>
              <span className="fc-vid-play" aria-hidden><FiPlay /></span>
            </span>
            <span className="fc-vid-meta">
              <b>{v.title}</b>
              <small>{v.note}</small>
              <span className="fc-vid-go">Watch on YouTube <FiArrowUpRight aria-hidden /></span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ---------- small pink decorations ---------- */
const Spark = ({ className }: { className: string }) => (
  <svg className={`fc-spark ${className}`} viewBox="0 0 24 24" aria-hidden><path d="M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12C6.6 11.1 11.1 6.6 12 0Z" /></svg>
);
const Heart = ({ className }: { className: string }) => (
  <svg className={`fc-heart ${className}`} viewBox="0 0 24 22" aria-hidden><path d="M12 21C5 15.6 1 12 1 7.4 1 4.4 3.3 2 6.2 2c2.2 0 4.2 1.2 5.8 3.4C13.6 3.2 15.6 2 17.8 2 20.7 2 23 4.4 23 7.4 23 12 19 15.6 12 21Z" /></svg>
);

/* ---------- Gehlee die-cuts peeking over the top of the story ticket ---------- */
const peek: { n: number; cls: string }[] = [
  { n: 2, cls: 'p1' },
  { n: 3, cls: 'p2' },
  { n: 4, cls: 'p3' },
  { n: 5, cls: 'p4' },
];
function PeekOver() {
  return (
    <div className="fc-peek" aria-hidden>
      <Spark className="k1" /><Spark className="k2" /><Heart className="k3" />
      {peek.map(({ n, cls }) => (
        <img key={n} className={`fc-peek-img ${cls}`} src={`/assets/gehlee/meet${n}.webp`} width={meetSize[n][0]} height={meetSize[n][1]} alt="" loading="lazy" decoding="async" />
      ))}
    </div>
  );
}

function Visual({ id }: { id: string }) {
  if (id === 'ticket') return (
    <ul className="fc-chips" aria-label="Where it started">
      <li>Universe Ticket</li><li>Vanesya</li><li className="hot">“Tell Me” · Wonder Girls</li>
    </ul>
  );
  if (id === 'nan') return (
    <>
      <div className="fc-nan" aria-hidden>
        <span className="eq"><i /><i /><i /><i /><i /><i /><i /></span>
        <b>NaN</b>
      </div>
      <NanVideos />
    </>
  );
  if (id === 'met') return null;
  return (
    <ul className="fc-chips reasons" aria-label="Why Gehlee">
      {fanReasons.map((r) => <li key={r}>{r}</li>)}
    </ul>
  );
}

export function FanCorner() {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = fanChapters.length;
  const c = fanChapters[i];

  const onKey = (e: React.KeyboardEvent) => {
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    const t = (next + n) % n;
    setI(t);
    refs.current[t]?.focus();
  };

  return (
    <>
    <div className="fc-grid">
      <div className="fc-side">
        <div className="fc-card">
          <button className="fc-flip" aria-pressed={flip} onClick={() => setFlip(!flip)} aria-label="Gehlee photocard. Flip to see why she is my bias.">
            <span className="fc-face fc-front">
              <Spark className="k1" /><Spark className="k2" /><Heart className="k3" />
              <img src="/assets/gehlee/meet1.webp" width={meetSize[1][0]} height={meetSize[1][1]} alt="Gehlee smiling in a pale pink puffer jacket" decoding="async" />
              <span className="fc-label"><b>Gehlee</b><small>my bias</small></span>
            </span>
            <span className="fc-face fc-back">
              <b>Why her?</b>
              <span className="fc-list">{fanReasons.map((r) => <span key={r}>{r}</span>)}</span>
              <small>It’s simply nice being her fan.</small>
            </span>
          </button>
          <p className="fc-hint" aria-hidden>tap the card to flip it</p>
        </div>
        <BgmCard />
      </div>

      <div className="fc-main">
      <PeekOver />
      <div className="fc-ticket" data-chapter={c.id}>
        <div className="fc-tabs" role="tablist" aria-label="My Gehlee story" onKeyDown={onKey}>
          {fanChapters.map((t, k) => (
            <button key={t.id} ref={(el) => { refs.current[k] = el; }} role="tab" id={`fc-tab-${t.id}`} aria-selected={i === k} aria-controls="fc-panel" tabIndex={i === k ? 0 : -1} onClick={() => setI(k)}>
              <b>{pad(k)}</b><span>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="fc-panel" id="fc-panel" role="tabpanel" aria-labelledby={`fc-tab-${c.id}`} key={c.id}>
          <span className="fc-num" aria-hidden>{pad(i)}</span>
          <h3>{c.title}</h3>
          {c.body.map((p) => <p key={p}>{p}</p>)}
          <Visual id={c.id} />
          {c.id === 'why' && <p className="fc-quote">It’s simply nice being her fan.</p>}
        </div>
        <div className="fc-foot">
          <button className="icon-btn" onClick={() => setI((i + n - 1) % n)} aria-label="Previous chapter"><FiChevronLeft aria-hidden /></button>
          <ol className="fc-dots" aria-hidden>{fanChapters.map((t, k) => <li key={t.id} className={k <= i ? 'on' : ''} />)}</ol>
          <button className="icon-btn" onClick={() => setI((i + 1) % n)} aria-label="Next chapter"><FiChevronRight aria-hidden /></button>
        </div>
      </div>
      </div>
    </div>
    <StreamCloser />
    </>
  );
}
