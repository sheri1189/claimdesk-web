import type { Metadata } from 'next';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Clock, Lightbulb } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/site/Chrome';
import { Reveal } from '@/components/site/Reveal';
import { StoreButtons } from '@/components/site/StoreButtons';
import { Track } from '@/components/site/Track';
import { DISCLAIMER, fmtPostDate, getPost, POSTS, related, slugify, type Block } from '@/lib/blog';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: 'article', publishedTime: post.date },
  };
}

function Body({ b }: { b: Block }) {
  switch (b.t) {
    case 'h2': return <h2 id={slugify(b.text)} className="mt-12 scroll-mt-24 text-2xl font-extrabold tracking-tight">{b.text}</h2>;
    case 'p': return <p className="mt-4 leading-relaxed text-soft">{b.text}</p>;
    case 'ul': return <ul className="mt-4 list-disc space-y-2 pl-6 text-soft marker:text-primary">{b.items.map((i) => <li key={i}>{i}</li>)}</ul>;
    case 'ol': return <ol className="mt-4 list-decimal space-y-2 pl-6 text-soft marker:font-bold marker:text-primary">{b.items.map((i) => <li key={i}>{i}</li>)}</ol>;
    case 'note': return (
      <aside className="mt-6 flex gap-3 rounded-2xl border border-primary/25 bg-primary-soft p-5">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
        <div><p className="font-bold">{b.title}</p><p className="mt-1 text-sm text-soft">{b.text}</p></div>
      </aside>
    );
    case 'table': return (
      <div className="scroll-thin mt-6 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead><tr className="bg-card-alt">{b.head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
          <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => j === 0 ? <th key={j} scope="row" className="bg-card-alt px-4 py-3 font-bold">{c}</th> : <td key={j} className="px-4 py-3 text-soft">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const toc = post.body.filter((b): b is Extract<Block, { t: 'h2' }> => b.t === 'h2');
  const more = related(post);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { '@type': 'Organization', name: 'ClaimDesk' },
    publisher: { '@type': 'Organization', name: 'ClaimDesk' },
  };
  return (
    <div className="min-h-screen bg-bg text-text">
      <Track />
      <SiteHeader />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <section className="cloud relative overflow-hidden px-5 pb-14 pt-16">
          <div className="relative mx-auto max-w-3xl">
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden /> All articles</Link>
            <Reveal><span className="mt-6 inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">{post.category}</span></Reveal>
            <Reveal delay={60}><h1 className="mt-4 text-3xl font-medium leading-tight tracking-tight sm:text-5xl">{post.title}</h1></Reveal>
            <Reveal delay={120}><p className="mt-4 text-lg text-soft">{post.excerpt}</p></Reveal>
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted"><span>By the ClaimDesk team</span><span>{fmtPostDate(post.date)}</span><span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden /> {post.minutes} min read</span></p>
          </div>
        </section>

        <article className="px-5 pt-10">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-line bg-card p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">Key takeaways</p>
              <ul className="mt-3 space-y-2">
                {post.takeaways.map((t) => <li key={t} className="flex gap-3 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden /><span>{t}</span></li>)}
              </ul>
            </div>

            {toc.length > 2 && (
              <nav aria-label="In this article" className="mt-8 rounded-2xl bg-card-alt p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-muted">In this article</p>
                <ol className="mt-3 space-y-1.5 text-sm">{toc.map((h) => <li key={h.text}><a href={`#${slugify(h.text)}`} className="font-semibold text-soft hover:text-primary">{h.text}</a></li>)}</ol>
              </nav>
            )}

            <div>{post.body.map((b, i) => <Body key={i} b={b} />)}</div>

            <div className="mt-12 flex gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-soft"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden /><p>{DISCLAIMER}</p></div>

            <div className="beam mt-14"><div className="bg-card p-8 text-center">
              <h2 className="text-2xl font-extrabold">Keep every deadline in one place</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">ClaimDesk works out the notice deadline and time bar from the delivery date and shows the rule behind each one.</p>
              <StoreButtons className="mt-6 justify-center" />
            </div></div>

            <section className="mt-16" aria-labelledby="more">
              <h2 id="more" className="text-xl font-extrabold">Keep reading</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-3">
                {more.map((p) => (
                  <li key={p.slug}><Link href={`/blog/${p.slug}`} className="card-soft group flex h-full flex-col p-5 transition hover:-translate-y-1">
                    <span className="text-xs font-bold text-primary">{p.category}</span>
                    <span className="mt-2 flex-1 font-bold leading-snug group-hover:text-primary">{p.title}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">Read <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
                  </Link></li>
                ))}
              </ul>
            </section>
          </div>
        </article>
        <div className="h-24" />
      </main>
      <SiteFooter />
    </div>
  );
}
