import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft, FiArrowRight, FiDownload } from 'react-icons/fi';
import { site } from '@content/site';
import { artPath, entries, findEntry, original, previewImage } from '@/lib/artworks';
import { ArtImg } from '@/components/ArtImg';
import { ShareActions } from '@/components/ShareActions';

type Params = { slug: string };

// Only the artworks listed in src/lib/artworks.ts exist; any other /art/... address is a normal 404.
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return entries.map((e) => ({ slug: e.piece.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const e = findEntry((await params).slug);
  if (!e) return {};
  const { piece } = e;
  // Sharing a piece shows that piece itself as the link preview (the homepage keeps the site image).
  const image = { url: previewImage(piece), width: piece.width, height: piece.height, alt: piece.alt };
  const title = `${piece.title} | ${site.alias}`;
  return {
    title: piece.title,
    alternates: { canonical: artPath(piece) },
    openGraph: { type: 'website', url: artPath(piece), title, images: [image] },
    twitter: { card: 'summary_large_image', creator: '@lopsidedjooya', title, images: [image.url] },
  };
}


export default async function ArtPage({ params }: { params: Promise<Params> }) {
  const e = findEntry((await params).slug);
  if (!e) notFound();
  const { piece, category, collection } = e;
  const group = entries.filter((x) => x.category === category);
  const i = group.findIndex((x) => x.piece.slug === piece.slug);
  const prev = group[(i - 1 + group.length) % group.length].piece;
  const next = group[(i + 1) % group.length].piece;
  const file = original(piece);

  return (
    <section className="section artpage" aria-labelledby="artpage-title">
      <p className="artpage-back"><Link href="/#art"><FiArrowLeft aria-hidden /> Back to Artwork</Link></p>
      <h1 id="artpage-title" className="artpage-title">{piece.title}</h1>
      <p className="artpage-meta">{category}{collection !== category ? ` · ${collection}` : ''}</p>

      <figure className="artpage-fig">
        <ArtImg p={piece} kind="full" fetchPriority="high" />
      </figure>

      <div className="artpage-actions">
        <a className="btn" href={file} download={`lopsidedjooya-art-${file.split('/').pop()}`} title="Download the original, full-resolution file">
          <FiDownload aria-hidden /> Download {file.split('.').pop()?.toUpperCase()}<span className="sr-only"> original, full quality: {piece.alt}</span>
        </a>
        <ShareActions path={artPath(piece)} title={`${piece.title} | ${site.alias}`} variant="page" />
      </div>

      {group.length > 1 && (
        <nav className="artpage-pager" aria-label={`More ${category} artwork`}>
          <Link href={artPath(prev)} rel="prev"><FiArrowLeft aria-hidden /> <span>{prev.title}</span></Link>
          <Link href={artPath(next)} rel="next"><span>{next.title}</span> <FiArrowRight aria-hidden /></Link>
        </nav>
      )}
    </section>
  );
}
