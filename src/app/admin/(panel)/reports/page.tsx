'use client';
import { Database, Download, FileBarChart, Scale, Truck } from 'lucide-react';
import { AdminHeader, DataTable, Panel, WithData, type Col } from '@/components/admin/kit';
import { pct, toCsv } from '@/lib/admin/calc';
import type { AdminData } from '@/lib/admin/data';
import { REGIME_LABEL, STATUS_META, money } from '@/lib/format';

interface Row { name: string; currency: string; cases: number; claimed: number; recovered: number; rejected: number; open: number }

function group(d: AdminData, key: (c: AdminData['cases'][number]) => string | null): Row[] {
  const m = new Map<string, Row>();
  for (const c of d.cases) {
    const k = key(c);
    if (!k) continue;
    const id = `${k}|${c.currency}`;
    const r = m.get(id) ?? { name: k, currency: c.currency, cases: 0, claimed: 0, recovered: 0, rejected: 0, open: 0 };
    r.cases += 1; r.claimed += Number(c.claimed_amount ?? 0); r.recovered += Number(c.recovered_amount ?? 0);
    if (c.status === 'rejected') r.rejected += 1;
    if (!['recovered', 'rejected', 'closed'].includes(c.status)) r.open += 1;
    m.set(id, r);
  }
  return [...m.values()];
}

const cols = (label: string): Col<Row>[] => [
  { id: 'n', header: label, sort: (r) => r.name.toLowerCase(), cell: (r) => <b>{r.name}</b> },
  { id: 'cur', header: 'Currency', sort: (r) => r.currency, cell: (r) => r.currency },
  { id: 'c', header: 'Cases', sort: (r) => r.cases, cell: (r) => r.cases },
  { id: 'o', header: 'Open', sort: (r) => r.open, cell: (r) => r.open },
  { id: 'cl', header: 'Claimed', sort: (r) => r.claimed, cell: (r) => money(r.claimed, r.currency) },
  { id: 'r', header: 'Recovered', sort: (r) => r.recovered, cell: (r) => <span className="text-success">{money(r.recovered, r.currency)}</span> },
  { id: 'p', header: 'Recovery %', sort: (r) => pct(r.recovered, r.claimed), cell: (r) => `${pct(r.recovered, r.claimed)}%` },
  { id: 'rj', header: 'Rejected', sort: (r) => r.rejected, cell: (r) => r.rejected },
];

function download(name: string, csv: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); URL.revokeObjectURL(a.href);
}

export default function Reports() {
  return (
    <>
      <AdminHeader title="Reports" icon={FileBarChart} sub="Cross-company reporting and full data exports. Currencies are never added together." />
      <WithData>{(d) => {
        const org = (id: string) => d.orgRows.find((o) => o.id === id)?.name ?? '';
        const exports: { label: string; run: () => void }[] = [
          { label: `Users (${d.users.length})`, run: () => download('claimdesk-users', toCsv(['Email', 'Name', 'Company', 'Cases', 'Joined', 'Last sign-in', 'Confirmed'], d.users.map((u) => [u.email, u.full_name, u.organizations, u.case_count, u.created_at, u.last_sign_in_at, u.email_confirmed ? 'yes' : 'no']))) },
          { label: `Companies (${d.orgs.length})`, run: () => download('claimdesk-companies', toCsv(['Company', 'Country', 'Currency', 'Members', 'Cases', 'Claimed', 'Recovered', 'Created'], d.orgs.map((o) => [o.name, o.country, o.base_currency, o.members, o.cases, o.claimed, o.recovered, o.created_at]))) },
          { label: `Cases (${d.cases.length})`, run: () => download('claimdesk-cases', toCsv(['Company', 'Reference', 'Title', 'Regime', 'Type', 'Status', 'Customer', 'Carrier', 'Document', 'Currency', 'Claimed', 'Recovered', 'Notice deadline', 'Time bar', 'Created'], d.cases.map((c) => [org(c.organization_id), c.reference, c.title, REGIME_LABEL[c.convention], c.claim_type, STATUS_META[c.status].label, c.customer_name, c.carrier_name, c.transport_doc, c.currency, c.claimed_amount, c.recovered_amount, c.notice_deadline, c.time_bar_date, c.created_at]))) },
          { label: `Payments (${d.payments.length})`, run: () => download('claimdesk-payments', toCsv(['Company', 'Received', 'Currency', 'Amount', 'Payer', 'Reference'], d.payments.map((p) => [org(p.organization_id), p.received_on, p.currency, p.amount, p.payer, p.reference]))) },
          { label: `Activity (${d.activity.length})`, run: () => download('claimdesk-activity', toCsv(['When', 'Company', 'Type', 'Event'], d.activity.map((a) => [a.created_at, org(a.organization_id), a.kind, a.message]))) },
        ];
        return (
          <div className="space-y-6">
            <Panel title="Data exports" icon={Database} note="CSV files open in Excel or Google Sheets. Text that starts with = + - or @ is neutralised so it cannot run as a formula.">
              <div className="flex flex-wrap gap-2">{exports.map((e) => <button key={e.label} onClick={e.run} className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-semibold hover:bg-card-alt"><Download className="h-4 w-4" aria-hidden /> {e.label}</button>)}</div>
            </Panel>
            <Panel title="Carrier scorecard (all companies)" icon={Truck} note="Grouped by the carrier name users typed, so spelling variants count separately. Small numbers are not a verdict on a carrier.">
              <DataTable rows={group(d, (c) => c.carrier_name?.trim() || null)} cols={cols('Carrier')} search={(r) => r.name} placeholder="Search carriers…" filename="claimdesk-carrier-scorecard" defaultSort={{ id: 'c', dir: 'desc' }} pageSize={10} empty="No carrier names recorded yet." />
            </Panel>
            <Panel title="By transport regime" icon={Scale}>
              <DataTable rows={group(d, (c) => REGIME_LABEL[c.convention])} cols={cols('Regime')} filename="claimdesk-regimes" defaultSort={{ id: 'c', dir: 'desc' }} pageSize={10} />
            </Panel>
            <Panel title="By customer (cargo owner)" icon={FileBarChart}>
              <DataTable rows={group(d, (c) => c.customer_name?.trim() || null)} cols={cols('Customer')} search={(r) => r.name} placeholder="Search customers…" filename="claimdesk-customers" defaultSort={{ id: 'cl', dir: 'desc' }} pageSize={10} empty="No customer names recorded yet." />
            </Panel>
          </div>
        );
      }}</WithData>
    </>
  );
}
