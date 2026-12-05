import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/instrument-sans';
import './globals.css';
import { site, socials } from '@content/site';
import { siteUrl } from '@/lib/url';
import { Nav } from '@/components/Nav';
import { PersonalizeProvider } from '@/components/Personalize';
import { Socials } from '@/components/Socials';
import { Avatar } from '@/components/Avatar';
import { Sticker } from '@/components/Sticker';
import { MusicPlayer } from '@/components/MusicPlayer';
import { ImageGuard } from '@/components/ImageGuard';

// Link preview (Discord, X, Facebook, iMessage, Slack...): ONE image and ONE title, nothing else.
// There is deliberately no description tag and no src/app/opengraph-image.* or twitter-image.* file:
// Next.js would add a second og:image next to the one below.
// To change the preview image, replace public/og/lopsidedjooya.png (1200x630) and bump OG_VERSION so platforms refetch it.
const OG_VERSION = 2;
const ogImage = { url: `/og/lopsidedjooya.png?v=${OG_VERSION}`, width: 1200, height: 630, alt: site.alias, type: 'image/png' };
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.alias, template: `%s | ${site.alias}` },
  keywords: [...site.keywords],
  applicationName: site.alias,
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  icons: { icon: '/icon.png', apple: '/icon.png' },
  openGraph: { type: 'website', url: siteUrl, locale: 'en_US', title: site.alias, images: [ogImage] },
  twitter: { card: 'summary_large_image', creator: '@lopsidedjooya', title: site.alias, images: [ogImage.url] },
  // Paste the code from Google Search Console into NEXT_PUBLIC_GOOGLE_VERIFICATION (optional).
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } : undefined,
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: site.alias,
      alternateName: [site.name, ...site.nicknames],
      description: site.description,
      inLanguage: 'en',
      publisher: { '@id': `${siteUrl}/#person` },
    },
    {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: site.name,
      alternateName: [site.alias, ...site.nicknames],
      url: siteUrl,
      image: `${siteUrl}/icon.png`,
      jobTitle: 'Full-Stack Developer',
      description: site.description,
      knowsAbout: [...site.stack, ...site.focus, 'Discord bots', 'Automation', 'Wiki development'],
      sameAs: socials.map((x) => x.url),
    },
  ],
};

const themeScript = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      </head>
      <body>
        <ImageGuard />
        <PersonalizeProvider>
        <a className="skip" href="#main">Skip to content</a>
        <Nav mark={<Avatar className="brand-mark" decorative />} />
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="foot-pile" aria-hidden>
            <Sticker n={15} d={{ x: '0', y: '0', w: '100%', r: '-6deg' }} />
            <Sticker n={2} d={{ x: '0', y: '0', w: '100%', r: '4deg' }} />
            <Sticker n={16} d={{ x: '0', y: '0', w: '100%', r: '-3deg' }} />
          </div>
          <p className="footer-name" aria-hidden>{site.alias}</p>
          <Socials />
          <p><small>© {new Date().getFullYear()} {site.alias}</small></p>
        </footer>
        <MusicPlayer />
        </PersonalizeProvider>
      </body>
    </html>
  );
}
