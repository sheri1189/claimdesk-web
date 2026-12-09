'use client';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Bars, Donut } from '@/components/charts';
import { Badge, Card, Empty, Notice, PageHeader, Spinner, Stat, buttonClass } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { daysLeft, dueLabel } from '@/lib/cases';
import { CLOSED, REGIME_LABEL, STATUS_META, STATUS_ORDER, money } from '@/lib/format';
import { todayISO } from '@/lib/rules';
import { useCases } from '@/lib/useCases';

export default function Overview() {
  const { organization: org, profile } = useAuth();
  const { cases, error } = useCases();
  if (error) return <Notice tone="danger">{error}</Notice>;
  if (!cases || !org) return <Spinner />;
  const cur = org.base_currency;
  const today = todayISO();
  const active = cases.filter((c) => !CLOSED.has(c.status));
  const sum = (a: typeof cases, k: 'claimed_amount' | 'recovered_amount') => a.reduce((s, c) => s + Number(c[k] ?? 0), 0);
  const claimed = sum(cases, 'claimed_amount');
  const recovered = sum(cases, 'recovered_amount');
  const exposure = active.reduce((s, c) => s + Math.max(0, Number(c.claimed_amount ?? 0) - Number(c.recovered_amount ?? 0)), 0);
  const withDays = active.map((c) => ({ c, d: daysLeft(c, today) })).filter((x) => x.d !== null) as { c: (typeof cases)[number]; d: number }[];
  const urgent = withDays.filter((x) => x.d <= 7).sort((a, b) => a.d - b.d);
  const buckets = [
    { b: 'Overdue', n: withDays.filter((x) => x.d < 0).length },
    { b: '≤7d', n: withDays.filter((x) => x.d >= 0 && x.d <= 7).length },
    { b: '8–30d', n: withDays.filter((x) => x.d > 7 && x.d <= 30).length },
    { b: '31–90d', n: withDays.filter((x) => x.d > 30 && x.d <= 90).length },
    { b: '90d+', n: withDays.filter((x) => x.d > 90).length },
  ];
  const byStatus = STATUS_ORDER.map((s) => ({ name: STATUS_META[s].label, value: cases.filter((c) => c.status === s).length })).filter((x) => x.value);
  const byRegime = Object.keys(REGIME_LABEL).map((k) => ({ name: REGIME_LABEL[k], value: cases.filter((c) => c.convention === k).length })).filter((x) => x.value);
  const rate = claimed > 0 ? Math.round((recovered / claimed) * 100) : 0;

  return (
    <>
      <PageHeader title={`Hello${profile?.full_name ? ', ' + profile.full_name.split(' ')[0] : ''}`} sub={org.name}
        right={<Link href="/app/cases/new" className={buttonClass('primary')}><Plus className="h-4 w-4" /> New case</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open exposure" value={money(exposure, cur, true)} sub={`${active.length} active cases`} tone="primary" />
        <Stat label="Total claimed" value={money(claimed, cur, true)} sub={`${cases.length} cases`} />
        <Stat label="Recovered" value={money(recovered, cur, true)} sub={`${rate}% recovery rate`} tone="success" />
        <Stat label="Due within 7 days" value={urgent.length} tone={urgent.length ? 'danger' : undefined} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-bold">Needs attention</h2>
          {urgent.length === 0 ? <Empty title="Nothing urgent" text="No deadline falls in the next 7 days." /> : (
            <ul className="divide-y divide-line">
              {urgent.slice(0, 6).map(({ c, d }) => (
                <li key={c.id}><Link href={`/app/cases/${c.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                  <span className="min-w-0"><span className="block truncate font-semibold">{c.title}</span><span className="text-xs text-muted">{c.reference} · {REGIME_LABEL[c.convention]}</span></span>
                  <Badge tone={dueLabel(d).tone}>{dueLabel(d).text}</Badge>
                </Link></li>
              ))}
            </ul>
          )}
        </Card>
        <Card><h2 className="mb-3 font-bold">Deadline pipeline</h2><Bars data={buckets} xKey="b" yKey="n" /></Card>
        <Card><h2 className="mb-3 font-bold">Cases by status</h2>{byStatus.length ? <Donut data={byStatus} /> : <Empty title="No cases yet" />}</Card>
        <Card><h2 className="mb-3 font-bold">Cases by regime</h2>{byRegime.length ? <Donut data={byRegime} /> : <Empty title="No cases yet" />}</Card>
      </div>
    </>
  );
}
