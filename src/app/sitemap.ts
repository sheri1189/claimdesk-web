import type { MetadataRoute } from 'next';
import { POSTS } from '@/lib/blog';

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/case-study', '/blog', '/privacy'].map((p) => ({ url: `${site}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : 0.7 }));
  const posts = POSTS.map((p) => ({ url: `${site}/blog/${p.slug}`, lastModified: p.date, changeFrequency: 'yearly' as const, priority: 0.6 }));
  return [...pages, ...posts];
}
