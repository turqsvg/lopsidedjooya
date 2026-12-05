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

const title = `${site.alias}: ${site.name}, developer`;
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${site.alias}` },
  description: site.description,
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
  openGraph: { type: 'website', url: siteUrl, siteName: site.alias, locale: 'en_US', title, description: site.description },
  twitter: { card: 'summary_large_image', creator: '@lopsidedjooya', title, description: site.description },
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
