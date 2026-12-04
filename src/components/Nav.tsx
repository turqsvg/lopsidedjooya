'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX, FiSun, FiMoon } from 'react-icons/fi';
import { site } from '@content/site';
import { Socials } from './Socials';

const links = [['about', 'About'], ['gehlee', 'Gehlee'], ['art', 'Art'], ['skills', 'Skills'], ['social', 'Social'], ['contact', 'Contact']] as const;

function ThemeToggle() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  };
  return (
    <button className="icon-btn theme-toggle" onClick={toggle} aria-label="Switch between light and dark theme">
      <FiSun className="on-dark" aria-hidden /><FiMoon className="on-light" aria-hidden />
    </button>
  );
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

  // The bar blends into Gehlee's pink while that section is under it. --nz is 0 (usual colours) .. 1 (pink), tied to where
  // the section's edge really is relative to the middle of the bar, and eased in CSS so the switch is smooth.
  useEffect(() => {
    const bar = header.current;
    const el = document.getElementById('gehlee');
    if (!bar) return;
    if (path !== '/' || !el) { bar.style.setProperty('--nz', '0'); return; }
    const RAMP = 48; // px of scroll over which the colours blend while the edge crosses the bar
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const ref = 32; // middle of the 64px bar
      const z = Math.min(1, Math.max(0, (ref - r.top) / RAMP + 0.5)) * Math.min(1, Math.max(0, (r.bottom - ref) / RAMP + 0.5));
      bar.style.setProperty('--nz', z.toFixed(3));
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

  const items = links.map(([id, label]) => (
    <li key={id}>
      <Link href={`/#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</Link>
    </li>
  ));

  return (
    <header className="nav" ref={header}>
      <div className="nav-bar">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>{mark}{site.alias}</Link>
        <nav aria-label="Main" className="nav-desktop"><ul>{items}</ul></nav>
        <div className="nav-actions">
          <ThemeToggle />
          <button ref={button} className="icon-btn menu-btn" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="nav-mobile">
          <nav aria-label="Mobile"><ul>{items}</ul></nav>
          <Socials />
        </div>
      )}
    </header>
  );
}
