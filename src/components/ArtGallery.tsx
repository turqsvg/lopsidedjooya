'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { chibi, comics, manhwa, thumb, full, findEntry, type Piece } from '@/lib/artworks';
import { Lightbox } from './Lightbox';
import { ArtImg } from './ArtImg';

const tabs = [
  { id: 'chibi', label: 'Chibi', count: chibi.length },
  { id: 'comics', label: 'Comics', count: comics.reduce((n, s) => n + s.pages.length, 0) },
  { id: 'manhwa', label: 'Manhwa', count: manhwa.reduce((n, g) => n + g.pieces.length, 0) },
] as const;
type Tab = (typeof tabs)[number]['id'];

function Tile({ p, onOpen, className = '' }: { p: Piece; onOpen: () => void; className?: string }) {
  return (
    <button className={`tile ${className}`} onClick={onOpen} aria-label={`View ${p.alt}`}>
      <ArtImg p={p} kind="thumb" loading="lazy" decoding="async" />
    </button>
  );
}

type Deep = { initial: string | null; onUsed: () => void };

function Chibi({ initial, onUsed }: Deep) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (!initial) return;
    const i = chibi.findIndex((p) => p.slug === initial);
    if (i >= 0) setOpen(i);
    onUsed();
  }, [initial, onUsed]);
  return (
    <>
      <ul className="chibi-wall">
        {chibi.map((p, i) => <li key={p.src}><Tile p={p} onOpen={() => setOpen(i)} /></li>)}
      </ul>
      <Lightbox items={chibi} index={open} onIndex={setOpen} />
    </>
  );
}

function Comics({ initial, onUsed }: Deep) {
  const [s, setS] = useState(0);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (!initial) return;
    const i = comics[0].pages.findIndex((p) => p.slug === initial);
    if (i >= 0) { setPage(i); setOpen(i); }
    onUsed();
  }, [initial, onUsed]);
  const series = comics[s];
  const go = (d: number) => setPage((p) => Math.min(series.pages.length - 1, Math.max(0, p + d)));
  const cur = series.pages[page];
  return (
    <div className="reader" onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div className="reader-page">
        <button className="tile" onClick={() => setOpen(page)} aria-label={`Open ${cur.alt} full size`}>
          <img data-downloadable="" key={cur.src} src={full(cur)} width={cur.width} height={cur.height} alt={cur.alt} decoding="async" />
        </button>
      </div>
      <div className="reader-side">
        <p className="reader-kicker">Mini comic</p>
        <h3>{series.title}</h3>
        <ul className="reader-thumbs" aria-label="Pages">
          {series.pages.map((p, i) => (
            <li key={p.src}>
              <button aria-current={i === page ? 'page' : undefined} aria-label={`Page ${i + 1}`} onClick={() => setPage(i)}>
                <img data-downloadable="" src={thumb(p)} width={p.width} height={p.height} alt="" loading="lazy" decoding="async" />
                <span>{i + 1}</span>
              </button>
            </li>
          ))}
          <li className="more" aria-hidden><span>more<br />to come</span></li>
        </ul>
        <div className="reader-nav">
          <button className="icon-btn" onClick={() => go(-1)} disabled={page === 0} aria-label="Previous page"><FiChevronLeft aria-hidden /></button>
          <p aria-live="polite">Page {page + 1} / {series.pages.length}</p>
          <button className="icon-btn" onClick={() => go(1)} disabled={page === series.pages.length - 1} aria-label="Next page"><FiChevronRight aria-hidden /></button>
        </div>
      </div>
      <Lightbox items={series.pages} index={open} onIndex={(i) => { setOpen(i); if (i !== null) setPage(i); }} />
    </div>
  );
}

function Manhwa({ initial, onUsed }: Deep) {
  const [group, setGroup] = useState<string>('all');
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (!initial) return;
    const i = manhwa.flatMap((g) => g.pieces).findIndex((p) => p.slug === initial);
    if (i >= 0) setOpen(i);
    onUsed();
  }, [initial, onUsed]);
  const shown = manhwa.filter((g) => group === 'all' || g.id === group).flatMap((g) => g.pieces);
  return (
    <>
      <div className="chip-row" role="group" aria-label="Manhwa collections">
        {[{ id: 'all', label: 'All' }, ...manhwa].map((g) => (
          <button key={g.id} aria-pressed={group === g.id} onClick={() => { setGroup(g.id); setOpen(null); }}>{g.label}</button>
        ))}
      </div>
      <ul className="manhwa-grid">
        {shown.map((p, i) => (
          <li key={p.src} className={p.width > p.height ? 'wide' : undefined}><Tile p={p} onOpen={() => setOpen(i)} /></li>
        ))}
      </ul>
      <Lightbox items={shown} index={open} onIndex={setOpen} />
    </>
  );
}

export function ArtGallery() {
  const [tab, setTab] = useState<Tab>('chibi');
  const [initial, setInitial] = useState<string | null>(null);
  const used = useCallback(() => setInitial(null), []);
  // A link like /#bbq-with-winwyn opens that artwork. Otherwise, coming back from an artwork page (or pressing Back) returns to the category the visitor was in.
  useEffect(() => {
    let slug = '';
    try { slug = decodeURIComponent(window.location.hash.slice(1)); } catch {}
    const e = slug ? findEntry(slug) : undefined;
    if (e) {
      setTab(e.category === 'Chibi' ? 'chibi' : e.category === 'Comics' ? 'comics' : 'manhwa');
      setInitial(slug);
      requestAnimationFrame(() => document.getElementById('art')?.scrollIntoView());
      return;
    }
    try { const t = sessionStorage.getItem('art-tab'); if (tabs.some((x) => x.id === t)) setTab(t as Tab); } catch {}
  }, []);
  const pick = (t: Tab) => { setTab(t); try { sessionStorage.setItem('art-tab', t); } catch {} };
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    const t = tabs[(next + tabs.length) % tabs.length];
    pick(t.id);
    refs.current[t.id]?.focus();
  };
  return (
    <div className="folder">
      <div className="folder-tabs" role="tablist" aria-label="Artwork categories" onKeyDown={onKey}>
        {tabs.map((t) => (
          <button key={t.id} ref={(el) => { refs.current[t.id] = el; }} role="tab" id={`art-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="art-panel" tabIndex={tab === t.id ? 0 : -1} onClick={() => pick(t.id)}>
            {t.label}<small>{t.count}</small>
          </button>
        ))}
      </div>
      <div className="folder-body" id="art-panel" role="tabpanel" aria-labelledby={`art-tab-${tab}`} tabIndex={0}>
        {tab === 'chibi' && <Chibi initial={initial} onUsed={used} />}
        {tab === 'comics' && <Comics initial={initial} onUsed={used} />}
        {tab === 'manhwa' && <Manhwa initial={initial} onUsed={used} />}
      </div>
    </div>
  );
}
