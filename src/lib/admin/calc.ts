import type { ClaimCase } from '../types';

export const DAY = 86400000;

export function localDay(d: Date = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export interface Buckets {
  keys: string[];
  labels: string[];
  keyOf: (iso: string | null | undefined) => string | null;
  size: number;
}

/** Time buckets for a range in days: daily up to 31 days, weekly beyond that. Always zero-filled. */
export function makeBuckets(rangeDays: number, now: Date = new Date()): Buckets {
  const size = rangeDays <= 31 ? 1 : 7;
  const end = localDay(now);
  const start = new Date(end.getTime() - (rangeDays - 1) * DAY);
  const count = Math.ceil(rangeDays / size);
  const keys: string[] = [];
  const labels: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = new Date(start.getTime() + i * size * DAY);
    keys.push(String(i));
    labels.push(t.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }));
  }
  const keyOf = (iso: string | null | undefined) => {
    if (!iso) return null;
    const t = iso.length <= 10 ? new Date(`${iso}T00:00:00`) : new Date(iso);
    if (Number.isNaN(t.getTime())) return null;
    const idx = Math.floor((localDay(t).getTime() - start.getTime()) / (size * DAY));
    return idx < 0 || idx >= count ? null : String(idx);
  };
  return { keys, labels, keyOf, size };
}

/** Count events per bucket. */
export function countSeries(b: Buckets, dates: (string | null | undefined)[]): number[] {
  const out = b.keys.map(() => 0);
  for (const d of dates) {
    const k = b.keyOf(d);
    if (k !== null) out[Number(k)] += 1;
  }
  return out;
}

/** Sum values per bucket. */
export function sumSeries<T>(b: Buckets, rows: T[], date: (r: T) => string | null | undefined, val: (r: T) => number): number[] {
  const out = b.keys.map(() => 0);
  for (const r of rows) {
    const k = b.keyOf(date(r));
    if (k !== null) out[Number(k)] += val(r);
  }
  return out;
}

export interface CurrencyTotals { currency: string; claimed: number; recovered: number; outstandingActive: number; cases: number }

/** Claimed / recovered per currency. Never mixes currencies. */
export function totalsByCurrency(cases: Pick<ClaimCase, 'currency' | 'claimed_amount' | 'recovered_amount' | 'status'>[]): CurrencyTotals[] {
  const m = new Map<string, CurrencyTotals>();
  for (const c of cases) {
    const t = m.get(c.currency) ?? { currency: c.currency, claimed: 0, recovered: 0, outstandingActive: 0, cases: 0 };
    const cl = Number(c.claimed_amount ?? 0);
    const rc = Number(c.recovered_amount ?? 0);
    t.claimed += cl;
    t.recovered += rc;
    t.cases += 1;
    if (!['recovered', 'rejected', 'closed'].includes(c.status)) t.outstandingActive += Math.max(0, cl - rc);
    m.set(c.currency, t);
  }
  return [...m.values()].sort((a, b) => b.claimed - a.claimed);
}

export function pct(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export function groupCount<T>(rows: T[], key: (r: T) => string | null | undefined): { name: string; value: number }[] {
  const m = new Map<string, number>();
  for (const r of rows) {
    const k = key(r) ?? 'Unknown';
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function initials(name: string | null | undefined, email?: string | null): string {
  const src = (name && name.trim()) || (email ?? '?');
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function csvEscape(v: unknown): string {
  let s = String(v ?? '');
  // Stop spreadsheet formula injection from user-entered text.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(head: string[], rows: (string | number | null | undefined)[][]): string {
  return [head.map(csvEscape).join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n');
}
