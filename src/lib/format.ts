import type { CaseStatus } from './types';

export function money(amount: number | null | undefined, currency = 'GBP', compact = false): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      maximumFractionDigits: compact ? 1 : 2,
      notation: compact ? 'compact' : 'standard',
    }).format(Number(amount));
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`;
  }
}

export function dateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function day(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso.length <= 10 ? `${iso}T00:00:00` : iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const CLOSED = new Set<CaseStatus>(['recovered', 'rejected', 'closed']);
export const STATUS_ORDER: CaseStatus[] = ['open', 'notified', 'claim_submitted', 'negotiating', 'recovered', 'rejected', 'closed'];

export const STATUS_META: Record<CaseStatus, { label: string; tone: Tone }> = {
  open: { label: 'Open', tone: 'primary' },
  notified: { label: 'Carrier notified', tone: 'violet' },
  claim_submitted: { label: 'Claim submitted', tone: 'accent' },
  negotiating: { label: 'Negotiating', tone: 'warning' },
  recovered: { label: 'Recovered', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  closed: { label: 'Closed', tone: 'muted' },
};

export type Tone = 'primary' | 'violet' | 'accent' | 'warning' | 'success' | 'danger' | 'muted';

export const REGIME_LABEL: Record<string, string> = {
  montreal: 'Air · Montreal',
  cmr: 'Road · CMR',
  hague_visby: 'Sea · Hague-Visby',
  bifa: 'UK · BIFA',
};

export const TYPE_LABEL: Record<string, string> = { damage: 'Damage', loss: 'Loss', delay: 'Delay' };

/** Colours for charts (CSS variables so they follow the theme). */
export const CHART_COLORS = ['var(--primary)', 'var(--accent)', 'var(--violet)', 'var(--warning)', 'var(--danger)', 'var(--success)', 'var(--faint)'];
