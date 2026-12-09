import { describe, expect, it } from 'vitest';
import { countSeries, csvEscape, initials, makeBuckets, pct, totalsByCurrency } from './calc';

describe('admin calc', () => {
  it('buckets are zero-filled and daily for short ranges', () => {
    const now = new Date(2026, 11, 8, 15, 0, 0);
    const b = makeBuckets(7, now);
    expect(b.keys).toHaveLength(7);
    const s = countSeries(b, [new Date(2026, 11, 8, 1).toISOString(), new Date(2026, 11, 8, 20).toISOString(), new Date(2026, 11, 2).toISOString(), new Date(2026, 10, 1).toISOString()]);
    expect(s[6]).toBe(2); // today
    expect(s[0]).toBe(1); // 2 Dec is the first day of the 7-day window
    expect(s.reduce((a, c) => a + c, 0)).toBe(3); // 1 Nov is outside
  });
  it('weekly buckets for long ranges', () => {
    expect(makeBuckets(90, new Date(2026, 11, 8)).keys).toHaveLength(13);
  });
  it('never mixes currencies', () => {
    const t = totalsByCurrency([
      { currency: 'GBP', claimed_amount: 100, recovered_amount: 40, status: 'open' },
      { currency: 'USD', claimed_amount: 50, recovered_amount: 0, status: 'closed' },
      { currency: 'GBP', claimed_amount: 20, recovered_amount: 20, status: 'recovered' },
    ]);
    expect(t[0]).toMatchObject({ currency: 'GBP', claimed: 120, recovered: 60, outstandingActive: 60 });
    expect(t[1]).toMatchObject({ currency: 'USD', claimed: 50, outstandingActive: 0 });
  });
  it('helpers', () => {
    expect(pct(1, 3)).toBe(33);
    expect(pct(1, 0)).toBe(0);
    expect(initials('Demo user')).toBe('DU');
    expect(initials(null, 'a.b@x.com')).toBe('AB');
    expect(csvEscape('=SUM(A1)')).toBe(`"'=SUM(A1)"`);
    expect(csvEscape('a"b')).toBe('"a""b"');
  });
});
