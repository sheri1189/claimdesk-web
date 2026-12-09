'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Area2 } from '@/components/charts';
import { Empty, Notice, PageHeader, Spinner, Stat, Table } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { day, money } from '@/lib/format';
import { supabase } from '@/lib/supabase/client';
import type { Payment } from '@/lib/types';
import { useCases } from '@/lib/useCases';

export default function Ledger() {
  const { organization: org } = useAuth();
  const { cases, error } = useCases();
  const [pays, setPays] = useState<Payment[] | null>(null);
  useEffect(() => {
    if (!org) return;
    supabase().from('case_payments').select('*').eq('organization_id', org.id).order('received_on', { ascending: false })
      .then(({ data }: { data: Payment[] | null }) => setPays(data ?? []));
  }, [org]);
  if (error) return <Notice tone="danger">{error}</Notice>;
  if (!cases || !pays || !org) return <Spinner />;
  const total = pays.reduce((s, p) => s + Number(p.amount), 0);
  const claimed = cases.reduce((s, c) => s + Number(c.claimed_amount ?? 0), 0);
  const byMonth = new Map<string, number>();
  [...pays].reverse().forEach((p) => { const k = p.received_on.slice(0, 7); byMonth.set(k, (byMonth.get(k) ?? 0) + Number(p.amount)); });
  const chart = [...byMonth].map(([m, v]) => ({ m, v }));
  const title = (id: string) => cases.find((c) => c.id === id);
  return (
    <>
      <PageHeader title="Recovery ledger" sub={`Amounts shown in ${org.base_currency}; payments in other currencies are not converted.`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Recovered" value={money(total, org.base_currency)} tone="success" />
        <Stat label="Claimed" value={money(claimed, org.base_currency)} />
        <Stat label="Outstanding" value={money(Math.max(0, claimed - total), org.base_currency)} tone="warning" />
      </div>
      {chart.length > 0 && <div className="mt-6 rounded-2xl border border-line bg-card p-5"><h2 className="mb-3 font-bold">Recovered per month</h2><Area2 data={chart} xKey="m" series={[{ key: 'v', name: 'Recovered', color: 'var(--success)' }]} /></div>}
      <div className="mt-6">
        {pays.length === 0 ? <Empty title="No payments yet" text="Record payments on a case and they appear here." /> : (
          <Table head={['Received', 'Case', 'Payer', 'Reference', 'Amount']}>
            {pays.map((p) => (
              <tr key={p.id}><td className="px-4 py-3">{day(p.received_on)}</td>
                <td className="px-4 py-3"><Link className="font-semibold text-primary hover:underline" href={`/app/cases/${p.case_id}`}>{title(p.case_id)?.reference ?? 'Case'}</Link></td>
                <td className="px-4 py-3">{p.payer ?? '—'}</td><td className="px-4 py-3">{p.reference ?? '—'}</td>
                <td className="px-4 py-3 font-semibold">{money(p.amount, p.currency)}</td></tr>
            ))}
          </Table>
        )}
      </div>
    </>
  );
}
