'use client';
import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { FiX, FiChevronLeft, FiChevronRight, FiDownload, FiExternalLink } from 'react-icons/fi';
import { artPath, original, type Piece } from '@/lib/artworks';
import { ArtImg } from './ArtImg';
import { ShareActions } from './ShareActions';

/** Full-size viewer. `index` is the open item (null = closed). Focus returns to the opener on close. */
export function Lightbox({ items, index, onIndex }: { items: Piece[]; index: number | null; onIndex: (i: number | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const n = items.length;
  const step = useCallback((d: number) => onIndex(index === null ? null : (index + d + n) % n), [index, n, onIndex]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (index !== null && !el.open) { opener.current = document.activeElement; el.showModal(); }
    if (index === null && el.open) { el.close(); (opener.current as HTMLElement | null)?.focus?.(); }
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, step]);

  // The address bar shows the open artwork's name (e.g. /#bbq-with-winwyn) and goes back to what it was when the viewer closes.
  const wasOpen = useRef(false);
  const baseHash = useRef('');
  useEffect(() => {
    try {
      if (index !== null) {
        if (!wasOpen.current) { wasOpen.current = true; baseHash.current = window.location.hash; }
        window.history.replaceState(window.history.state, '', `#${items[index].slug}`);
      } else if (wasOpen.current) {
        wasOpen.current = false;
        window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${baseHash.current}`);
      }
    } catch { /* address bar stays as it is */ }
  }, [index, items]);

  const cur = index !== null ? items[index] : null;
  const shut = (e: React.MouseEvent) => { if (e.target === e.currentTarget) onIndex(null); };
  return (
    <dialog ref={dialog} className="lightbox" aria-label="Artwork viewer" onClose={() => onIndex(null)} onClick={shut}>
      {cur && (
        <div className="lb-inner" onClick={shut}>
          <ArtImg key={cur.src} p={cur} kind="full" />
          <div className="lb-actions">
            <a className="lb-dl" href={original(cur)} download={`${cur.slug}.${original(cur).split('.').pop()}`} title="Download the original, full-resolution file">
              <FiDownload aria-hidden /> <span className="lb-dl-label">Download {original(cur).split('.').pop()?.toUpperCase()}</span><span className="sr-only"> original, full quality: {cur.alt}</span>
            </a>
            <ShareActions path={artPath(cur)} title={`${cur.title} | lopsidedjooya`} variant="lightbox" />
            <Link className="lb-dl" href={artPath(cur)} title="Open this artwork on its own page">
              <FiExternalLink aria-hidden /> <span className="share-label">Open page</span><span className="sr-only">: {cur.title}</span>
            </Link>
          </div>
          <p className="lb-name"><b>{cur.title}</b><span>{artPath(cur)}</span></p>
          <button className="icon-btn lb-close" onClick={() => onIndex(null)} aria-label="Close"><FiX aria-hidden /></button>
          {n > 1 && (
            <>
              <button className="icon-btn lb-prev" onClick={() => step(-1)} aria-label="Previous artwork"><FiChevronLeft aria-hidden /></button>
              <button className="icon-btn lb-next" onClick={() => step(1)} aria-label="Next artwork"><FiChevronRight aria-hidden /></button>
              <p className="lb-count" aria-live="polite">{(index ?? 0) + 1} / {n}</p>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
