# lopsidedjooya

A personal site for Pai (paijoo): introduction, about, skills, social links and development inquiries.
Next.js 16, React 19, TypeScript, plain CSS. Fonts are self-hosted through npm.

## Run it

Needs Node 20.9 or newer.

    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

## Profile icon and banner

Put your two images in `public/profile/`, named:

- `avatar.png` (or .jpg, .jpeg, .webp, .gif, .avif)
- `banner.png` (same formats)

They are served exactly as supplied: no cropping, recompression or stretching.
Keep each under about 2 MB. The icon is also used in the navigation bar, About section and browser tab.
The favicon is `public/icon.png` (a 192px copy of the icon).
If `npm run dev` is already running, run `npm run images` after changing them.

## Sticker cutouts (joo1 to joo16)

| What | Where |
| --- | --- |
| Untouched originals | `assets/originals/` (not deployed) |
| Background-removed PNGs (regenerate with `assets-src/cutout.py`, needs rembg) | `assets/cutouts-raw/` |
| Optimized transparent WebP cutouts | `public/assets/cutouts/joo1.webp` ... |
| Die-cut sticker WebP (white outline), used on the site | `public/assets/stickers/joo1.webp` ... |
| Rebuild script (needs Python, Pillow, scipy) | `assets-src/build_assets.py` |

Placement lives in `src/app/page.tsx`. Each `<Sticker n={9} d={...} m={...} />` takes percentages of its
parent: `d` is the desktop position, `m` the mobile position (omit to reuse `d`, `null` to hide on mobile).
Floating stickers stop moving when the visitor prefers reduced motion.

## Edit content

| What | Where |
| --- | --- |
| Name, nicknames, role lines, availability, email, social links | `content/site.ts` |
| About text and skills | `content/about.ts` |
| Inquiry topics | `src/components/Commission.tsx` |
| Colours and layout | `src/app/globals.css` |

## Gehlee corner

The `#gehlee` section is the only pink part of the site and has its own light and dark palettes (`--pk-*` variables at the top of the fan-corner block in `globals.css`).
The floating music button and lyrics turn pink only while that section is on screen.

| What | Where |
| --- | --- |
| Story text, NaN video links (`nanVideos`) | `content/about.ts` |
| Meeting-chapter photos (die-cut, original proportions) | `assets/gehlee-originals/` -> `public/assets/gehlee/` via `python3 assets-src/gehlee_cutouts.py` |
| Collage positions | `meet` array in `src/components/FanCorner.tsx` |
| Floating lyrics | `content/lyrics.ts` (paste timed lines in LRC format; see the comment there) |
| Share image / thumbnail | `assets-src/og.html`, rebuild with `python3 assets-src/build_og.py` |

## Deploy

Pushing to the GitHub repository connected to Vercel redeploys the site.
No environment variables are required. With a custom domain, set `NEXT_PUBLIC_SITE_URL`.
