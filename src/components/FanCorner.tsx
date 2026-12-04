'use client';
import { useEffect, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiHeart, FiMapPin, FiPause, FiPlay, FiUsers, FiArrowUpRight } from 'react-icons/fi';
import { fanChapters, fanReasons, nanVideos } from '@content/about';

const pad = (n: number) => String(n + 1).padStart(2, '0');
const BGM_ID = 'IdZEv52a1ig';

/** YouTube thumbnail that hides itself (showing the pink gradient behind it) if it cannot load, even if it failed before hydration. */
function Thumb({ id }: { id: string }) {
  const hide = (img: HTMLImageElement | null) => { if (img && img.complete && img.naturalWidth === 0) img.style.visibility = 'hidden'; };
  return <img ref={hide} src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />;
}

/* ---------- pink BGM card (controls the shared floating player) ---------- */
function BgmCard() {
  const [status, setStatus] = useState<string>('idle');
  useEffect(() => {
    const on = (e: Event) => setStatus((e as CustomEvent<{ status: string }>).detail.status);
    window.addEventListener('bgm:state', on);
    window.dispatchEvent(new Event('bgm:request'));
    return () => window.removeEventListener('bgm:state', on);
  }, []);
  const playing = status === 'playing';
  const err = status === 'error';
  return (
    <section className="fc-bgm" data-playing={playing ? '' : undefined} aria-label="Gehlee background music">
      <a className="fc-bgm-art" href={`https://www.youtube.com/watch?v=${BGM_ID}`} target="_blank" rel="noopener noreferrer" aria-label="Watch the Closer music video on YouTube (opens in a new tab)">
        <Thumb id={BGM_ID} />
        <span>MV <FiArrowUpRight aria-hidden /></span>
      </a>
      <div className="fc-bgm-body">
        <small>{playing ? 'now playing' : 'my BGM'}</small>
        <b>Closer</b>
        <span>GEHLEE</span>
        <span className="eq" aria-hidden><i /><i /><i /><i /><i /></span>
      </div>
      <button className="fc-bgm-btn" onClick={() => window.dispatchEvent(new Event('bgm:toggle'))} disabled={err} aria-pressed={playing} aria-label={playing ? 'Pause music' : 'Play music'}>
        {playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
      </button>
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

/* ---------- meeting collage ---------- */
type P = { x: number; y: number; w: number; r: number; z: number; mx: number; my: number; mw: number; mr: number; mz: number };
const meet: { src: string; w: number; h: number; alt: string; p: P }[] = [
  { src: '/assets/art/chibi/HXDHbBvaEAAim4e-t.webp', w: 880, h: 900, alt: 'Chibi Gehlee wrapped in an orange blanket', p: { x: 1, y: 4, w: 29, r: -6, z: 2, mx: 0, my: 8, mw: 40, mr: -6, mz: 2 } },
  { src: '/assets/art/chibi/HXavXTnbUAAC6-J-t.webp', w: 900, h: 900, alt: 'Chibi Gehlee striking a pose with her name tag', p: { x: 33, y: 1, w: 34, r: 3, z: 3, mx: 40, my: 0, mw: 56, mr: 3, mz: 3 } },
  { src: '/assets/art/manhwa/gehjemon/HYcEYwlbMAATIv5-t.webp', w: 636, h: 900, alt: 'Manhwa-style Gehlee in a pink off-the-shoulder dress', p: { x: 71, y: 5, w: 26, r: -4, z: 2, mx: 1, my: 54, mw: 34, mr: -4, mz: 2 } },
  { src: '/assets/art/chibi/HYqRAc5bwAAt8Jj-t.webp', w: 900, h: 900, alt: 'Chibi Gehlee in a blue puff-sleeve dress, three poses', p: { x: 3, y: 50, w: 35, r: 4, z: 4, mx: 30, my: 55, mw: 42, mr: 4, mz: 4 } },
  { src: '/assets/art/comics/bandana-scene/HXUbRSea4AAfSLm-t.webp', w: 675, h: 900, alt: 'Gehlee in her bandana, from the Bandana scene comic', p: { x: 54, y: 51, w: 28, r: -5, z: 3, mx: 66, my: 57, mw: 31, mr: -5, mz: 3 } },
];

const Spark = ({ className }: { className: string }) => (
  <svg className={`mt-spark ${className}`} viewBox="0 0 24 24" aria-hidden><path d="M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12C6.6 11.1 11.1 6.6 12 0Z" /></svg>
);

function MeetCollage() {
  return (
    <div className="mt">
      <div className="mt-stage">
        <span className="mt-paper" aria-hidden />
        <Spark className="s1" /><Spark className="s2" /><Spark className="s3" />
        <svg className="mt-heart h1" viewBox="0 0 24 22" aria-hidden><path d="M12 21C5 15.6 1 12 1 7.4 1 4.4 3.3 2 6.2 2c2.2 0 4.2 1.2 5.8 3.4C13.6 3.2 15.6 2 17.8 2 20.7 2 23 4.4 23 7.4 23 12 19 15.6 12 21Z" /></svg>
        <svg className="mt-heart h2" viewBox="0 0 24 22" aria-hidden><path d="M12 21C5 15.6 1 12 1 7.4 1 4.4 3.3 2 6.2 2c2.2 0 4.2 1.2 5.8 3.4C13.6 3.2 15.6 2 17.8 2 20.7 2 23 4.4 23 7.4 23 12 19 15.6 12 21Z" /></svg>
        {meet.map(({ src, w, h, alt, p }) => (
          <img
            key={src}
            className="mt-img art"
            src={src}
            width={w} height={h}
            alt={alt} loading="lazy" decoding="async"
            style={{ '--x': `${p.x}%`, '--y': `${p.y}%`, '--w': `${p.w}%`, '--r': `${p.r}deg`, '--z': p.z, '--mx': `${p.mx}%`, '--my': `${p.my}%`, '--mw': `${p.mw}%`, '--mr': `${p.mr}deg`, '--mz': p.mz } as React.CSSProperties}
          />
        ))}
      </div>
      <ul className="mt-tags" aria-label="Where we met">
        <li><FiMapPin aria-hidden /><b>Cebu</b><small>met her</small></li>
        <li><FiMapPin aria-hidden /><b>Korea</b><small>met her</small></li>
      </ul>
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
  if (id === 'met') return <MeetCollage />;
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
    <div className="fc-grid">
      <div className="fc-side">
        <div className="fc-card">
          <button className="fc-flip" aria-pressed={flip} onClick={() => setFlip(!flip)} aria-label="Gehlee photocard. Flip to see why she is my bias.">
            <span className="fc-face fc-front">
              <img src="/assets/art/manhwa/gehlee/HXaetyCaUAA3TXd-t.webp" width={900} height={506} alt="Illustration of Gehlee wearing a Princess Pareh name tag" loading="lazy" decoding="async" />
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
  );
}
