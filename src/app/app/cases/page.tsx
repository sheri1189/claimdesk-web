'use client';
import Link from 'next/link';
import { Download, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge, Empty, Notice, PageHeader, Spinner, Table, buttonClass } from '@/components/ui';
import { daysLeft, dueLabel } from '@/lib/cases';
import { CLOSED, REGIME_LABEL, STATUS_META, day, money } from '@/lib/format';
import { todayISO } from '@/lib/rules';
import { useCases } from '@/lib/useCases';

const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export default function Cases() {
  const { cases, error } = useCases();
  const [q, setQ] = useState('');
  const [view, setView] = useState<'active' | 'urgent' | 'closed' | 'all'>('active');
  const [mode, setMode] = useState('all');
  const today = todayISO();

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (cases ?? []).filter((c) => {
      const d = daysLeft(c, today);
      if (view === 'active' && CLOSED.has(c.status)) return false;
      if (view === 'closed' && !CLOSED.has(c.status)) return false;
      if (view === 'urgent' && (d === null || d > 14)) return false;
      if (mode !== 'all' && c.convention !== mode) return false;
      if (!term) return true;
      return [c.reference, c.title, c.customer_name, c.carrier_name, c.transport_doc].some((x) => (x ?? '').toLowerCase().includes(term));
    });
  }, [cases, q, view, mode, today]);

  function exportCsv() {
    const head = ['Reference', 'Title', 'Regime', 'Type', 'Status', 'Customer', 'Carrier', 'Document', 'Currency', 'Claimed', 'Recovered', 'Notice deadline', 'Time bar'];
    const lines = [head.join(',')].concat(rows.map((c) => [c.reference, c.title, REGIME_LABEL[c.convention], c.claim_type, STATUS_META[c.status].label, c.customer_name, c.carrier_name, c.transport_doc, c.currency, c.claimed_amount, c.recovered_amount, c.notice_deadline, c.time_bar_date].map(csvCell).join(',')));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    a.download = 'claimdesk-cases.csv'; a.click(); URL.revokeObjectURL(a.href);
  }

  if (error) return <Notice tone="danger">{error}</Notice>;
  if (!cases) return <Spinner />;
  const pill = (on: boolean) => `rounded-full px-3.5 py-1.5 text-sm font-semibold border ${on ? 'bg-primary text-white border-primary' : 'bg-card text-soft border-line'}`;
  return (
    <>
      <PageHeader title="Cases" sub={`${rows.length} shown of ${cases.length}`} right={
        <div className="flex gap-2">
          <button onClick={exportCsv} className={buttonClass('outline')}><Download className="h-4 w-4" /> CSV</button>
          <Link href="/app/cases/new" className={buttonClass('primary')}><Plus className="h-4 w-4" /> New case</Link>
        </div>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ref, title, customer, carrier, AWB…" aria-label="Search cases"
            className="h-10 w-full rounded-xl border border-line bg-input pl-9 pr-3 text-sm" />
        </label>
        {(['active', 'urgent', 'closed', 'all'] as const).map((v) => <button key={v} className={pill(view === v)} onClick={() => setView(v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}
        <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Filter by regime" className="h-10 rounded-xl border border-line bg-input px-3 text-sm">
          <option value="all">All regimes</option>
          {Object.entries(REGIME_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      {rows.length === 0 ? <Empty title="No cases match" text="Try a different filter or log a new case." /> : (
        <Table head={['Case', 'Regime', 'Status', 'Deadline', 'Claimed', 'Carrier']}>
          {rows.map((c) => {
            const dl = dueLabel(daysLeft(c, today));
            return (
              <tr key={c.id} className="hover:bg-card-alt">
                <td className="px-4 py-3"><Link href={`/app/cases/${c.id}`} className="font-semibold text-primary hover:underline">{c.title}</Link><div className="text-xs text-muted">{c.reference}</div></td>
                <td className="px-4 py-3">{REGIME_LABEL[c.convention]}</td>
                <td className="px-4 py-3"><Badge tone={STATUS_META[c.status].tone}>{STATUS_META[c.status].label}</Badge></td>
                <td className="px-4 py-3"><Badge tone={dl.tone}>{dl.text}</Badge><div className="mt-0.5 text-xs text-muted">{day(c.notice_deadline ?? c.time_bar_date)}</div></td>
                <td className="px-4 py-3">{money(c.claimed_amount, c.currency)}</td>
                <td className="px-4 py-3 text-muted">{c.carrier_name ?? '—'}</td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
