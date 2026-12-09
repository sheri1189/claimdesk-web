'use client';
import { Banknote, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { AdminHeader, DataTable, Kpi, Panel, RangeTabs, WithData, type Col } from '@/components/admin/kit';
import { Bars } from '@/components/charts';
import { makeBuckets, sumSeries } from '@/lib/admin/calc';
import type { APayment } from '@/lib/admin/data';
import { day, money } from '@/lib/format';

export default function Payments() {
  const [range, setRange] = useState(90);
  return (
    <>
      <AdminHeader title="Payments" icon={Wallet} sub="Every recovery payment recorded by any company." right={<RangeTabs value={range} onChange={setRange} />} />
      <WithData>{(d) => {
        const org = (id: string) => d.orgRows.find((o) => o.id === id)?.name ?? '—';
        const cs = (id: string) => d.cases.find((c) => c.id === id);
        const totals = new Map<string, number>();
        d.payments.forEach((p) => totals.set(p.currency, (totals.get(p.currency) ?? 0) + Number(p.amount)));
        const list = [...totals].sort((a, z) => z[1] - a[1]);
        const main = list[0]?.[0];
        const b = makeBuckets(range);
        const s = sumSeries(b, d.payments.filter((p) => p.currency === main), (p) => p.received_on, (p) => Number(p.amount));
        const cols: Col<APayment>[] = [
          { id: 'd', header: 'Received', sort: (p) => p.received_on, cell: (p) => day(p.received_on) },
          { id: 'o', header: 'Company', sort: (p) => org(p.organization_id), cell: (p) => <Link className="font-semibold hover:text-primary" href={`/admin/organizations/${p.organization_id}`}>{org(p.organization_id)}</Link> },
          { id: 'c', header: 'Case', sort: (p) => cs(p.case_id)?.reference ?? '', cell: (p) => <Link className="text-primary hover:underline" href={`/admin/cases/${p.case_id}`}>{cs(p.case_id)?.reference ?? 'Case'}</Link> },
          { id: 'p', header: 'Payer', sort: (p) => p.payer ?? '', cell: (p) => p.payer ?? '—' },
          { id: 'r', header: 'Reference', sort: (p) => p.reference ?? '', cell: (p) => p.reference ?? '—' },
          { id: 'cur', header: 'Currency', sort: (p) => p.currency, cell: (p) => p.currency },
          { id: 'a', header: 'Amount', sort: (p) => Number(p.amount), cell: (p) => <b>{money(p.amount, p.currency)}</b> },
        ];
        return (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Kpi icon={Wallet} label="Payments logged" value={d.payments.length} />
              {list.slice(0, 2).map(([cur, v]) => <Kpi key={cur} icon={Banknote} label={`Recovered (${cur})`} value={money(v, cur, true)} tone="success" />)}
            </div>
            {main ? <Panel title={`Recovered per ${b.size === 1 ? 'day' : 'week'} (${main})`} className="mt-6"><Bars data={b.labels.map((l, i) => ({ d: l, v: s[i] }))} xKey="d" yKey="v" height={220} color="var(--success)" format={(n) => money(n, main, true)} /></Panel> : null}
            <div className="mt-6"><DataTable rows={d.payments} cols={cols} pageSize={20} search={(p) => `${org(p.organization_id)} ${cs(p.case_id)?.reference ?? ''} ${p.payer ?? ''} ${p.reference ?? ''}`} placeholder="Search company, case, payer…" filename="claimdesk-payments" defaultSort={{ id: 'd', dir: 'desc' }} /></div>
          </>
        );
      }}</WithData>
    </>
  );
}
