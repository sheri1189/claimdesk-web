'use client';
import { Briefcase, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { AdminHeader, DataTable, WithData, type Col } from '@/components/admin/kit';
import { Badge } from '@/components/ui';
import { daysLeft, dueLabel } from '@/lib/cases';
import { CLOSED, REGIME_LABEL, STATUS_META, STATUS_ORDER, TYPE_LABEL, day, money } from '@/lib/format';
import { todayISO } from '@/lib/rules';
import type { ClaimCase } from '@/lib/types';

export default function AllCases() {
  const [st, setSt] = useState('all'); const [rg, setRg] = useState('all'); const [view, setView] = useState('all');
  const today = todayISO();
  return (
    <>
      <AdminHeader title="All cases" icon={Briefcase} sub="Every claim across every company. Click a row to open, edit or update it." right={<Link href="/admin/cases/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"><Plus className="h-4 w-4" aria-hidden /> Add case</Link>} />
      <WithData>{(d) => {
        const org = (id: string) => d.orgRows.find((o) => o.id === id)?.name ?? '—';
        const rows = d.cases.filter((c) => (st === 'all' || c.status === st) && (rg === 'all' || c.convention === rg) &&
          (view === 'all' || (view === 'open' && !CLOSED.has(c.status)) || (view === 'urgent' && (daysLeft(c, today) ?? 99) <= 7)));
        const cols: Col<ClaimCase>[] = [
          { id: 'c', header: 'Case', sort: (c) => c.title.toLowerCase(), csv: (c) => `${c.reference} | ${c.title}`, cell: (c) => <Link href={`/admin/cases/${c.id}`} className="font-semibold text-primary hover:underline">{c.title}<span className="block text-xs font-normal text-muted">{c.reference}</span></Link> },
          { id: 'o', header: 'Company', sort: (c) => org(c.organization_id), cell: (c) => org(c.organization_id) },
          { id: 'r', header: 'Regime', sort: (c) => c.convention, cell: (c) => <span>{REGIME_LABEL[c.convention]}<span className="block text-xs text-muted">{TYPE_LABEL[c.claim_type]}</span></span> },
          { id: 's', header: 'Status', sort: (c) => c.status, csv: (c) => STATUS_META[c.status].label, cell: (c) => <Badge tone={STATUS_META[c.status].tone}>{STATUS_META[c.status].label}</Badge> },
          { id: 'dl', header: 'Deadline', sort: (c) => daysLeft(c, today) ?? 99999, csv: (c) => c.notice_deadline ?? c.time_bar_date, cell: (c) => { const n = dueLabel(daysLeft(c, today)); return <Badge tone={n.tone}>{n.text}</Badge>; } },
          { id: 'a', header: 'Claimed', sort: (c) => Number(c.claimed_amount ?? 0), cell: (c) => money(c.claimed_amount, c.currency) },
          { id: 'rc', header: 'Recovered', sort: (c) => Number(c.recovered_amount ?? 0), cell: (c) => money(c.recovered_amount, c.currency) },
          { id: 'k', header: 'Carrier', sort: (c) => c.carrier_name ?? '', cell: (c) => c.carrier_name ?? '—' },
          { id: 'd', header: 'Created', sort: (c) => c.created_at, cell: (c) => day(c.created_at) },
        ];
        const sel = 'h-10 rounded-xl border border-line bg-input px-3 text-sm';
        return <DataTable rows={rows} cols={cols} pageSize={20} search={(c) => `${c.reference} ${c.title} ${c.customer_name ?? ''} ${c.carrier_name ?? ''} ${c.transport_doc ?? ''} ${org(c.organization_id)}`} placeholder="Search reference, title, carrier, company…" filename="claimdesk-cases" href={(c) => `/admin/cases/${c.id}`} defaultSort={{ id: 'd', dir: 'desc' }}
          toolbar={<>
            <select value={view} onChange={(e) => setView(e.target.value)} aria-label="View" className={sel}><option value="all">All</option><option value="open">Open only</option><option value="urgent">Due ≤ 7 days</option></select>
            <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status" className={sel}><option value="all">All statuses</option>{STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}</select>
            <select value={rg} onChange={(e) => setRg(e.target.value)} aria-label="Regime" className={sel}><option value="all">All regimes</option>{Object.entries(REGIME_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </>} />;
      }}</WithData>
    </>
  );
}
