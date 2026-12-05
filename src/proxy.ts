import { NextResponse, type NextRequest } from 'next/server';

/**
 * Hotlink / direct-open guard for the PROTECTED image folders only.
 * Artwork (/assets/art, /assets/art-hq) is deliberately not listed here: it stays openable, linkable and downloadable.
 *
 * - Opening a protected image address as a page (typed in the bar, "open image in new tab", dragged into a tab, iframe) is refused.
 * - Other websites cannot embed these images (Cross-Origin-Resource-Policy) and search engines are told not to index them.
 * - Normal use is untouched: the site's own <img> tags and CSS send Sec-Fetch-Dest: image from the same origin.
 *
 * Browsers that send no Sec-Fetch headers (old ones, curl, scripts) are let through; this is a deterrent against casual
 * saving, not access control. Anyone can still copy what their browser loads.
 */
export function proxy(req: NextRequest) {
  const dest = req.headers.get('sec-fetch-dest');
  const site = req.headers.get('sec-fetch-site');
  const wrongUse = (dest !== null && dest !== 'image') || site === 'cross-site';
  if (wrongUse) {
    return new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  const res = NextResponse.next();
  res.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  res.headers.set('X-Robots-Tag', 'noimageindex');
  res.headers.append('Vary', 'Sec-Fetch-Dest');
  res.headers.append('Vary', 'Sec-Fetch-Site');
  return res;
}

export const config = {
  matcher: ['/assets/stickers/:path*', '/assets/cutouts/:path*', '/assets/gehlee/:path*', '/profile/:path*'],
};
