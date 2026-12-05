'use client';
import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiLink, FiMail, FiShare2 } from 'react-icons/fi';
import { FaFacebookF, FaRedditAlien, FaTelegram, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { siteUrl } from '@/lib/url';

/** Copies text. Uses the Clipboard API where allowed, then falls back to a hidden textarea (older mobile browsers, non-https). */
async function copyText(text: string, host: HTMLElement): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.readOnly = true;
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px'; // 16px stops iOS zooming in
    // Must live inside the open <dialog> when used from the lightbox, because everything outside a modal dialog is inert.
    (host.closest('dialog') ?? document.body).appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

/**
 * Share + Copy link for one artwork. `path` is its permanent address (/art/<slug>); the full URL always uses the canonical domain.
 * Share opens the phone/OS share sheet where the browser has one, otherwise a small menu of places to share to.
 */
export function ShareActions({ path, title, variant }: { path: string; title: string; variant: 'page' | 'lightbox' }) {
  const url = `${siteUrl}${path}`;
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);

  useEffect(() => { setCanNativeShare(typeof navigator.share === 'function'); }, []);
  useEffect(() => { setMenu(false); setManual(false); setCopied(false); }, [path]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!menu) return;
    const away = (e: Event) => { if (!root.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setMenu(false); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc, true); };
  }, [menu]);

  const copy = async () => {
    const ok = await copyText(url, root.current ?? document.body);
    setManual(!ok);
    setCopied(ok);
    window.clearTimeout(timer.current);
    if (ok) timer.current = window.setTimeout(() => setCopied(false), 2200);
  };
  const share = async () => {
    if (canNativeShare) {
      try { await navigator.share({ title, url }); } catch { /* the visitor closed the share sheet */ }
      return;
    }
    setMenu((m) => !m);
  };

  const main = variant === 'lightbox' ? 'lb-dl' : 'btn';
  const ghost = variant === 'lightbox' ? 'lb-dl' : 'btn btn-ghost';
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const targets = [
    { id: 'x', label: 'X / Twitter', href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, Icon: FaXTwitter },
    { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FaFacebookF },
    { id: 'reddit', label: 'Reddit', href: `https://www.reddit.com/submit?url=${u}&title=${t}`, Icon: FaRedditAlien },
    { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${u}&text=${t}`, Icon: FaTelegram },
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${t}%20${u}`, Icon: FaWhatsapp },
    { id: 'email', label: 'Email', href: `mailto:?subject=${t}&body=${u}`, Icon: FiMail },
  ];

  return (
    <div className={`share-actions share-${variant}`} ref={root}>
      <button type="button" className={`${main} share-btn`} onClick={share} aria-haspopup={canNativeShare ? undefined : 'true'} aria-expanded={canNativeShare ? undefined : menu}>
        <FiShare2 aria-hidden /> <span className="share-label">Share</span><span className="sr-only">: {title}</span>
      </button>
      <button type="button" className={`${ghost} copy-btn`} onClick={copy} data-copied={copied ? '' : undefined}>
        {copied ? <FiCheck aria-hidden /> : <FiLink aria-hidden />} <span className="share-label">{copied ? 'Copied!' : 'Copy link'}</span><span className="sr-only">{copied ? '' : `: ${title}`}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">{copied ? 'Link copied to clipboard' : ''}</span>
      {menu && (
        <ul className="share-menu" aria-label="Share this artwork on">
          {targets.map(({ id, label, href, Icon }) => (
            <li key={id}><a href={href} target="_blank" rel="noopener noreferrer" onClick={() => setMenu(false)}><Icon aria-hidden /> {label}</a></li>
          ))}
        </ul>
      )}
      {manual && (
        <label className="share-manual">
          <span>Copy this link:</span>
          <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} onClick={(e) => e.currentTarget.select()} autoFocus />
        </label>
      )}
    </div>
  );
}
