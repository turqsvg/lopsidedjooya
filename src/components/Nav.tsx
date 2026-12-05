'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX, FiSun, FiMoon, FiHeart } from 'react-icons/fi';
import { site } from '@content/site';
import { Socials } from './Socials';
import { useCustomize, PinkifyButton, LevelButton } from './Personalize';

const links = [['about', 'About'], ['gehlee', 'Gehlee'], ['art', 'Art'], ['skills', 'Skills'], ['social', 'Social'], ['contact', 'Contact']] as const;

function ThemeToggle({ twin }: { twin?: boolean }) {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  };
  return (
    <button className="icon-btn theme-toggle" onClick={toggle} aria-label="Switch between light and dark theme" tabIndex={twin ? -1 : undefined}>
      <FiSun className="on-dark" aria-hidden /><FiMoon className="on-light" aria-hidden />
    </button>
  );
}

/** Version toggle: lopsided <-> straightened. The little spirit level straightens out when it is on. */
function LevelToggle({ twin }: { twin?: boolean }) {
  const { level, toggleLevel } = useCustomize();
  return (
    <button className="icon-btn level-toggle" aria-pressed={level} aria-label="Straighten everything" title={level ? 'Make it lopsided again' : 'Straighten everything'} onClick={toggleLevel} tabIndex={twin ? -1 : undefined}>
      <svg className="level-ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <rect x="2" y="7.5" width="20" height="9" rx="4.5" /><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
      </svg>
    </button>
  );
}

/** Pinkify toggle (wide screens; smaller screens get the labelled button in the hero and the mobile menu). */
function PinkToggle({ twin }: { twin?: boolean }) {
  const { pink, togglePink } = useCustomize();
  return (
    <button className="icon-btn pink-toggle" aria-pressed={pink} aria-label="Pinkify everything" title={pink ? 'Back to the original colours' : 'Pinkify everything'} onClick={togglePink} tabIndex={twin ? -1 : undefined}>
      <FiHeart aria-hidden />
    </button>
  );
}

/** The three site-wide switches, the same size and shape: version, pink, light/dark. */
function NavTools({ twin }: { twin?: boolean }) {
  return <><LevelToggle twin={twin} /><PinkToggle twin={twin} /><ThemeToggle twin={twin} /></>;
}

export function Nav({ mark }: { mark: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (path !== '/') { setActive(''); return; }
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let current = '';
      for (const [id] of links) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [path]);

  // The pink twin of the bar is revealed exactly where Gehlee's section is physically under the bar, so the colour
  // boundary is the section's real edge and moves 1:1 with scrolling (no easing, no lag). --ct / --cb are how many px
  // to clip off the top / bottom of the pink twin; data-pink marks when the bar's middle is inside the section.
  useEffect(() => {
    const bar = header.current;
    if (!bar) return;
    const el = path === '/' ? document.getElementById('gehlee') : null;
    const H = 64; // bar height
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!el) { bar.style.setProperty('--ct', H + 'px'); bar.style.setProperty('--cb', '0px'); delete bar.dataset.pink; return; }
      const r = el.getBoundingClientRect();
      const top = Math.min(H, Math.max(0, r.top));
      const bottom = Math.min(H, Math.max(0, H - r.bottom));
      bar.style.setProperty('--ct', top + 'px');
      bar.style.setProperty('--cb', bottom + 'px');
      if (r.top <= H / 2 && r.bottom >= H / 2) bar.dataset.pink = ''; else delete bar.dataset.pink;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const main = document.querySelectorAll<HTMLElement>('main, footer');
    main.forEach((m) => (m.inert = true));
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    const wide = window.matchMedia('(min-width: 861px)');
    const resize = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', key);
    wide.addEventListener('change', resize);
    return () => {
      main.forEach((m) => (m.inert = false));
      document.body.style.overflow = '';
      window.removeEventListener('keydown', key);
      wide.removeEventListener('change', resize);
    };
  }, [open]);

  const makeItems = (twin?: boolean) => links.map(([id, label]) => (
    <li key={id}>
      <Link href={`/#${id}`} aria-current={active === id ? 'location' : undefined} tabIndex={twin ? -1 : undefined} onClick={() => setOpen(false)}>{label}</Link>
    </li>
  ));
  const items = makeItems();

  return (
    <header className="nav" ref={header}>
      <div className="nav-bar">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>{mark}{site.alias}</Link>
        <nav aria-label="Main" className="nav-desktop"><ul>{items}</ul></nav>
        <div className="nav-actions">
          <NavTools />
          <button ref={button} className="icon-btn menu-btn" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
          </button>
        </div>
      </div>
      {/* Pink twin: same bar in Gehlee's palette, clipped to the part of the bar that overlaps the Gehlee section. */}
      <div className="nav-bar nav-bar-pink" aria-hidden="true">
        <Link href="/" className="brand" tabIndex={-1} onClick={() => setOpen(false)}>{mark}{site.alias}</Link>
        <nav className="nav-desktop"><ul>{makeItems(true)}</ul></nav>
        <div className="nav-actions">
<<<<<<< HEAD
          <ThemeToggle twin />
=======
          <NavTools twin />
>>>>>>> 74f307c (Update site: BGM playlist with Closer in Gehlee section, plus other updates)
          <button className="icon-btn menu-btn" tabIndex={-1} onClick={() => setOpen(!open)}>
            {open ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="nav-mobile">
          <nav aria-label="Mobile"><ul>{items}</ul></nav>
          <div className="menu-extras"><PinkifyButton /><LevelButton className="only-xs" /></div>
          <Socials />
        </div>
      )}
    </header>
  );
}
