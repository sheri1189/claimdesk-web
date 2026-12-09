'use client';
import clsx from 'clsx';
import { ArrowLeft, ChevronDown, ChevronUp, Download, RefreshCw, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Notice, Spinner } from '@/components/ui';
import { initials, toCsv } from '@/lib/admin/calc';
import { useAdminData } from '@/lib/admin/data';

type Tone = 'primary' | 'success' | 'danger' | 'warning' | 'violet' | 'accent';
const toneBox: Record<Tone, string> = {
  primary: 'bg-primary-soft text-primary', success: 'bg-success-soft text-success', danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning', violet: 'bg-violet-soft text-violet', accent: 'bg-accent-soft text-accent',
};

export function Kpi({ icon: Icon, label, value, sub, tone = 'primary' }: { icon: LucideIcon; label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: Tone }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(11,19,36,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
        <span className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', toneBox[tone])}><Icon className="h-5 w-5" aria-hidden /></span>
      </div>
      <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </div>
  );
}

export function Panel({ title, icon: Icon, right, children, className, note }: { title: string; icon?: LucideIcon; right?: React.ReactNode; children: React.ReactNode; className?: string; note?: string }) {
  return (
    <section className={clsx('rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(11,19,36,0.04)]', className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold">{Icon ? <Icon className="h-5 w-5 text-muted" aria-hidden /> : null}{title}</h2>
        {right}
      </div>
      {children}
      {note ? <p className="mt-3 text-xs text-muted">{note}</p> : null}
    </section>
  );
}

export function Avatar({ name, email, size = 36 }: { name?: string | null; email?: string | null; size?: number }) {
  return <span style={{ width: size, height: size, fontSize: size * 0.36 }} className="flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-extrabold text-primary" aria-hidden>{initials(name, email)}</span>;
}

export function Back({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-primary"><ArrowLeft className="h-4 w-4" aria-hidden /> {label}</Link>;
}

export function AdminHeader({ title, sub, icon: Icon, right }: { title: string; sub?: React.ReactNode; icon?: LucideIcon; right?: React.ReactNode }) {
  const { reload, loading, loadedAt } = useAdminData();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon ? <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-soft text-violet"><Icon className="h-6 w-6" aria-hidden /></span> : null}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          {sub ? <p className="mt-0.5 text-sm text-muted">{sub}</p> : null}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {right}
        <button onClick={reload} disabled={loading} title={loadedAt ? `Loaded ${loadedAt.toLocaleTimeString()}` : 'Refresh'} aria-label="Refresh data"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-3 text-sm font-semibold text-soft hover:bg-card-alt disabled:opacity-60">
          <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} aria-hidden /> Refresh
        </button>
      </div>
    </div>
  );
}

export function RangeTabs({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const opts = [{ n: 7, l: '7 days' }, { n: 30, l: '30 days' }, { n: 90, l: '90 days' }, { n: 365, l: '1 year' }];
  return (
    <div role="tablist" aria-label="Date range" className="inline-flex rounded-xl border border-line bg-card p-1">
      {opts.map((o) => (
        <button key={o.n} role="tab" aria-selected={value === o.n} onClick={() => onChange(o.n)}
          className={clsx('whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-semibold sm:px-3', value === o.n ? 'bg-primary text-white' : 'text-soft hover:bg-card-alt')}>{o.l}</button>
      ))}
    </div>
  );
}

/** Wraps pages: shows loading / error until the shared data is ready. */
export function WithData({ children }: { children: (d: NonNullable<ReturnType<typeof useAdminData>['data']>) => React.ReactNode }) {
  const { data, error, loading } = useAdminData();
  if (error) return <Notice tone="danger">{error}. Check that 004_admin.sql has been run and that you are signed in as super admin.</Notice>;
  if (!data) return loading ? <Spinner label="Loading platform data…" /> : null;
  return <>{children(data)}{data.capped ? <p className="mt-6 text-xs text-warning">Some tables are very large, so only the newest rows are included in these figures.</p> : null}</>;
}

export function BarList({ items, format = (n: number) => String(n), color = 'var(--primary)' }: { items: { label: string; value: number; sub?: string; href?: string }[]; format?: (n: number) => string; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            {i.href ? <Link href={i.href} className="truncate font-semibold hover:text-primary">{i.label}</Link> : <span className="truncate font-semibold">{i.label}</span>}
            <span className="shrink-0 font-bold">{format(i.value)}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-card-alt"><div className="h-2 rounded-full" style={{ width: `${Math.max(3, (i.value / max) * 100)}%`, background: color }} /></div>
          {i.sub ? <p className="mt-0.5 text-xs text-muted">{i.sub}</p> : null}
        </li>
      ))}
    </ul>
  );
}

export interface Col<T> { id: string; header: string; cell: (r: T) => React.ReactNode; sort?: (r: T) => string | number | null; csv?: (r: T) => string | number | null; className?: string }

export function DataTable<T>({ rows, cols, search, placeholder = 'Search…', filename, href, toolbar, pageSize = 15, empty = 'Nothing to show.', defaultSort }: {
  rows: T[]; cols: Col<T>[]; search?: (r: T) => string; placeholder?: string; filename?: string; href?: (r: T) => string; toolbar?: React.ReactNode; pageSize?: number; empty?: string; defaultSort?: { id: string; dir: 'asc' | 'desc' };
}) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState(defaultSort ?? null);
  const [page, setPage] = useState(0);

  const shown = useMemo(() => {
    let r = rows;
    const term = q.trim().toLowerCase();
    if (term && search) r = r.filter((x) => search(x).toLowerCase().includes(term));
    if (sort) {
      const col = cols.find((c) => c.id === sort.id);
      if (col?.sort) {
        const f = col.sort;
        r = [...r].sort((a, b) => {
          const x = f(a), y = f(b);
          if (x === y) return 0;
          if (x === null) return 1;
          if (y === null) return -1;
          return (x < y ? -1 : 1) * (sort.dir === 'asc' ? 1 : -1);
        });
      }
    }
    return r;
  }, [rows, q, sort, cols, search]);

  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const slice = shown.slice(cur * pageSize, cur * pageSize + pageSize);

  function exportCsv() {
    const cc = cols.filter((c) => c.csv || c.sort);
    const csv = toCsv(cc.map((c) => c.header), shown.map((r) => cc.map((c) => (c.csv ?? c.sort)!(r))));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${filename ?? 'export'}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {search ? (
          <label className="relative min-w-56 flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={placeholder} aria-label="Search"
              className="h-10 w-full rounded-xl border border-line bg-input pl-9 pr-3 text-sm focus:border-primary focus:outline-2 focus:outline-primary/30" />
          </label>
        ) : null}
        {toolbar}
        <span className="ml-auto text-sm text-muted">{shown.length} {shown.length === 1 ? 'row' : 'rows'}</span>
        {filename ? <button onClick={exportCsv} disabled={!shown.length} className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-3 text-sm font-semibold text-soft hover:bg-card-alt disabled:opacity-50"><Download className="h-4 w-4" aria-hidden /> CSV</button> : null}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-card-alt/60 text-xs uppercase tracking-wide text-muted">
              {cols.map((c) => (
                <th key={c.id} className={clsx('px-4 py-3 font-bold', c.className)} aria-sort={sort?.id === c.id ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.sort ? (
                    <button className="inline-flex items-center gap-1 uppercase hover:text-text" onClick={() => setSort(sort?.id === c.id ? { id: c.id, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { id: c.id, dir: 'asc' })}>
                      {c.header}{sort?.id === c.id ? (sort.dir === 'asc' ? <ChevronUp className="h-3.5 w-3.5" aria-hidden /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden />) : null}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {slice.length === 0 ? <tr><td colSpan={cols.length} className="px-4 py-14 text-center text-muted">{empty}</td></tr> : slice.map((r, i) => (
              <tr key={i} className={clsx('hover:bg-card-alt/70', href && 'cursor-pointer')} onClick={href ? () => router.push(href(r)) : undefined}>
                {cols.map((c) => <td key={c.id} className={clsx('px-4 py-3 align-middle', c.className)}>{c.cell(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 ? (
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-muted">Page {cur + 1} of {pages}</span>
          <div className="flex gap-2">
            <button disabled={cur === 0} onClick={() => setPage(cur - 1)} className="h-9 rounded-xl border border-line-strong px-3 font-semibold disabled:opacity-40">Previous</button>
            <button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="h-9 rounded-xl border border-line-strong px-3 font-semibold disabled:opacity-40">Next</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
