'use client';
import { useCallback, useEffect, useRef } from 'react';
import { FiX, FiChevronLeft, FiChevronRight, FiDownload } from 'react-icons/fi';
import { original, type Piece } from '@/lib/artworks';
import { ArtImg } from './ArtImg';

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

  const cur = index !== null ? items[index] : null;
  const shut = (e: React.MouseEvent) => { if (e.target === e.currentTarget) onIndex(null); };
  return (
    <dialog ref={dialog} className="lightbox" aria-label="Artwork viewer" onClose={() => onIndex(null)} onClick={shut}>
      {cur && (
        <div className="lb-inner" onClick={shut}>
          <ArtImg key={cur.src} p={cur} kind="full" />
          <a className="lb-dl" href={original(cur)} download={`lopsidedjooya-art-${original(cur).split('/').pop()}`} title="Download the original, full-resolution file">
            <FiDownload aria-hidden /> Download {original(cur).split('.').pop()?.toUpperCase()}<span className="sr-only"> original, full quality: {cur.alt}</span>
          </a>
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
