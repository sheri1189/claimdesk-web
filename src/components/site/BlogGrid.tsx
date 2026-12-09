'use client';
import { ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { CATEGORIES, fmtPostDate, type Post } from '@/lib/blog';

export function BlogGrid({ posts }: { posts: Post[] }) {
  const [cat, setCat] = useState<string>('All');
  const list = cat === 'All' ? posts : posts.filter((p) => p.category === cat);
  return (
    <>
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter articles by topic">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={clsx('h-10 rounded-full border px-4 text-sm font-bold transition', cat === c ? 'btn-grad border-transparent text-white' : 'border-line bg-card text-soft hover:text-primary')}>
            {c}
          </button>
        ))}
      </div>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="card-soft group flex h-full flex-col p-6 transition hover:-translate-y-1">
              <span className="inline-flex w-fit rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">{p.category}</span>
              <h2 className="mt-4 text-xl font-extrabold leading-snug tracking-tight group-hover:text-primary">{p.title}</h2>
              <p className="mt-3 flex-1 text-sm text-muted">{p.excerpt}</p>
              <div className="mt-5 flex items-center justify-between text-xs text-faint">
                <span>{fmtPostDate(p.date)}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden /> {p.minutes} min read</span>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-10 text-center text-muted">No articles in this topic yet.</p>}
    </>
  );
}
