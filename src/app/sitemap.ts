import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/url';
import { artPath, entries } from '@/lib/artworks';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    ...entries.map((e) => ({ url: `${siteUrl}${artPath(e.piece)}`, changeFrequency: 'yearly' as const, priority: 0.5 })),
  ];
}
