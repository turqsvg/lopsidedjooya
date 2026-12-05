'use client';
import { useEffect } from 'react';

/**
 * Casual-download deterrents for every image on the site EXCEPT artwork.
 *
 * The rule is one attribute: anything inside an element with `data-downloadable` is an artwork and is never touched
 * (ArtImg and the artwork pages add it). Every other <img>, <picture>, <svg>, <canvas> or CSS background image is protected.
 *
 * What this does: blocks right-click / long-press menus on protected images (so no "Save image as", "Copy image address",
 * "Open image in new tab"), blocks dragging them out of the page, and blocks the usual view-source / save-page / DevTools
 * shortcuts. globals.css adds the CSS half (no drag, no selection, no iOS callout, hidden in print) and proxy.ts makes the
 * image files refuse to open as a page. It cannot stop screenshots, the Network tab, or someone who disables JavaScript.
 */
const ART = '[data-downloadable]';
const MEDIA = 'img, picture, svg, canvas, video';
const hasBackgroundImage = (el: Element) => /url\(/.test(getComputedStyle(el).backgroundImage);

function isProtectedImage(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(ART)) return false;
  return !!target.closest(MEDIA) || hasBackgroundImage(target);
}

export function ImageGuard() {
  useEffect(() => {
    const block = (e: Event) => { if (isProtectedImage(e.target)) e.preventDefault(); };

    const keys = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      const devtools = e.key === 'F12' || (mod && e.shiftKey && ['i', 'j', 'c'].includes(k)) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k));
      const source = mod && !e.shiftKey && k === 'u';
      // "Save page as" would pull every image along, but is left alone on artwork pages.
      const save = mod && !e.shiftKey && k === 's' && !location.pathname.startsWith('/art/');
      if (devtools || source || save) { e.preventDefault(); e.stopPropagation(); }
    };

    document.addEventListener('contextmenu', block, true);
    document.addEventListener('dragstart', block, true);
    // Keyboard shortcuts are only blocked on the live site, so they keep working while you build it.
    const shortcuts = process.env.NODE_ENV === 'production';
    if (shortcuts) document.addEventListener('keydown', keys, true);

    if (shortcuts) {
      console.log('%cHey there ♡', 'font:700 22px system-ui;color:#19d3c5');
      console.log('The artwork on this site is free to download (Artwork section). Everything else, including the stickers, profile images and Gehlee photos, is not. Please ask before reusing it: @lopsidedjooya');
    }
    return () => {
      document.removeEventListener('contextmenu', block, true);
      document.removeEventListener('dragstart', block, true);
      document.removeEventListener('keydown', keys, true);
    };
  }, []);
  return null;
}
