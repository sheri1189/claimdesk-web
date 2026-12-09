import { calculateClaim, type ClaimInput, type ClaimResult } from './rules';
import type { ClaimCase } from './types';

export function caseToInput(c: Pick<ClaimCase,
  'convention' | 'claim_type' | 'delivery_date' | 'expected_delivery_date' | 'takeover_date' | 'aware_date' |
  'event_date' | 'apparent' | 'wilful_misconduct' | 'weight_kg' | 'packages' | 'cargo_value' | 'currency'>,
  sdrRate: number | null): ClaimInput {
  return {
    convention: c.convention, claimType: c.claim_type,
    deliveryDate: c.delivery_date ?? undefined, expectedDeliveryDate: c.expected_delivery_date ?? undefined,
    takeoverDate: c.takeover_date ?? undefined, awareDate: c.aware_date ?? undefined, eventDate: c.event_date ?? undefined,
    apparent: c.apparent ?? undefined, wilfulMisconduct: c.wilful_misconduct,
    weightKg: c.weight_kg ?? undefined, packages: c.packages ?? undefined, cargoValue: c.cargo_value ?? undefined,
    sdrRate: sdrRate ?? undefined, currency: c.currency,
  };
}

export function derivedColumns(r: ClaimResult) {
  return {
    notice_deadline: r.deadlines.find((d) => d.kind === 'notice')?.date ?? null,
    time_bar_date: r.deadlines.find((d) => d.kind === 'time_bar')?.date ?? null,
    limit_sdr: r.limit.sdr,
    limit_amount: r.limit.amount,
  };
}

export { calculateClaim };

/** Days until the soonest open deadline (negative = overdue), or null. */
export function daysLeft(c: Pick<ClaimCase, 'notice_deadline' | 'time_bar_date' | 'status'>, today: string): number | null {
  if (['recovered', 'rejected', 'closed'].includes(c.status)) return null;
  const ds = [c.notice_deadline, c.time_bar_date].filter(Boolean) as string[];
  if (!ds.length) return null;
  const t = new Date(today + 'T00:00:00').getTime();
  return Math.min(...ds.map((d) => Math.round((new Date(d + 'T00:00:00').getTime() - t) / 86400000)));
}

export function dueLabel(n: number | null): { text: string; tone: 'danger' | 'warning' | 'success' | 'muted' } {
  if (n === null) return { text: 'No deadline', tone: 'muted' };
  if (n < 0) return { text: `${-n}d overdue`, tone: 'danger' };
  if (n === 0) return { text: 'Due today', tone: 'danger' };
  if (n <= 7) return { text: `${n}d left`, tone: 'danger' };
  if (n <= 30) return { text: `${n}d left`, tone: 'warning' };
  return { text: `${n}d left`, tone: 'success' };
}
