import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '@/components/site/Chrome';
import { BlogGrid } from '@/components/site/BlogGrid';
import { Reveal } from '@/components/site/Reveal';
import { Track } from '@/components/site/Track';
import { sortedPosts } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'Blog: cargo claims guides for freight forwarders',
  description: 'Plain-English guides on cargo claim deadlines, liability limits and evidence for air, road and sea freight.',
  alternates: { canonical: '/blog' },
};

export default function BlogIndex() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <Track />
      <SiteHeader />
      <main>
        <section className="cloud relative overflow-hidden px-5 pb-14 pt-20">
          <div className="relative mx-auto max-w-3xl text-center">
            <Reveal><span className="card-soft inline-flex items-center gap-2 !rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide text-soft">THE CLAIMDESK BLOG</span></Reveal>
            <Reveal delay={80}><h1 className="mt-6 text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Cargo claims, <span className="serif-i text-primary">explained plainly</span></h1></Reveal>
            <Reveal delay={160}><p className="mt-5 text-lg text-soft">Deadlines, liability limits and evidence for air, road and sea freight. Written for the people who handle claims every day.</p></Reveal>
          </div>
        </section>
        <section className="px-5 pb-24 pt-10">
          <div className="mx-auto max-w-6xl"><BlogGrid posts={sortedPosts()} /></div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
