'use client';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { FiHeart } from 'react-icons/fi';
import { site } from '@content/site';

/**
 * Visitor-side customisation, shared by everything on the page (both copies of the nav bar, the hero, the mobile menu...).
 * Nothing here is saved: a refresh always returns to the original name, lopsided layout and colours.
 *   name  - what the visitor wants to call you (any of site.nicknames)
 *   level - the "straighten everything" version of the site   -> <html data-level>
 *   pink  - the "pinkify everything" colour scheme            -> <html data-pinkify>
 */
type Ctx = { name: string; setName: (n: string) => void; level: boolean; toggleLevel: () => void; pink: boolean; togglePink: () => void };
const noop = () => {};
const Personalize = createContext<Ctx>({ name: site.nicknames[0], setName: noop, level: false, toggleLevel: noop, pink: false, togglePink: noop });
export const useCustomize = () => useContext(Personalize);

export function PersonalizeProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<string>(site.nicknames[0]);
  const [level, setLevel] = useState(false);
  const [pink, setPink] = useState(false);

  useEffect(() => { document.documentElement.toggleAttribute('data-level', level); }, [level]);

  const first = useRef(true);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute('data-pinkify', pink);
    if (first.current) { first.current = false; return; }
    // Short colour crossfade while switching (skipped for visitors who prefer reduced motion).
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.setAttribute('data-recolor', '');
    const t = setTimeout(() => root.removeAttribute('data-recolor'), 500);
    return () => clearTimeout(t);
  }, [pink]);

  const value = useMemo<Ctx>(() => ({
    name, setName, level, pink,
    toggleLevel: () => setLevel((v) => !v),
    togglePink: () => setPink((v) => !v),
  }), [name, level, pink]);

  return <Personalize.Provider value={value}>{children}</Personalize.Provider>;
}

/** The chosen name, as plain text. */
export function Name() {
  return <>{useCustomize().name}</>;
}

/**
 * Text with placeholders: {name} becomes the chosen name, {aka} adds the "(paijoo)" pronunciation after the default name.
 * Server-rendered pages hand their copy through this, so every mention follows the visitor's choice.
 */
export function Tpl({ text }: { text: string }) {
  const { name } = useCustomize();
  return <>{text.replace(/\{name\}/g, () => name).replace(/\{aka\}/g, () => (name === site.name ? ' (paijoo)' : ''))}</>;
}

/** Labelled switch for the pink colour scheme (hero + mobile menu). */
export function PinkifyButton({ className = '' }: { className?: string }) {
  const { pink, togglePink } = useCustomize();
  return (
    <button className={`pinkify ${className}`.trim()} aria-pressed={pink} onClick={togglePink}>
      <FiHeart aria-hidden />
      {pink ? 'Back to the original colours' : 'Pinkify everything'}
    </button>
  );
}

/** Labelled switch for the straightened-up version (mobile menu on very small screens; the nav bar has the icon version). */
export function LevelButton({ className = '' }: { className?: string }) {
  const { level, toggleLevel } = useCustomize();
  return (
    <button className={`level ${className}`.trim()} aria-pressed={level} onClick={toggleLevel}>
      <span className="vial" aria-hidden><i /></span>
      {level ? 'Make it lopsided again' : 'Straighten everything'}
    </button>
  );
}
