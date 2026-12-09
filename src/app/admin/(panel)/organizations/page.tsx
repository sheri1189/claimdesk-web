'use client';
import { Building2, Plus } from 'lucide-react';
import Link from 'next/link';
import { AdminHeader, DataTable, WithData, type Col } from '@/components/admin/kit';
import { pct } from '@/lib/admin/calc';
import type { AOrg } from '@/lib/admin/data';
import { dateTime, money } from '@/lib/format';

export default function Orgs() {
  const cols: Col<AOrg>[] = [
    { id: 'n', header: 'Company', sort: (o) => o.name.toLowerCase(), csv: (o) => o.name, cell: (o) => <span><b>{o.name}</b><span className="block text-xs text-muted">{o.country} · {o.base_currency}</span></span> },
    { id: 'm', header: 'Members', sort: (o) => o.members, cell: (o) => o.members },
    { id: 'c', header: 'Cases', sort: (o) => o.cases, cell: (o) => o.cases },
    { id: 'cl', header: 'Claimed', sort: (o) => o.claimed, cell: (o) => money(o.claimed, o.base_currency) },
    { id: 'r', header: 'Recovered', sort: (o) => o.recovered, cell: (o) => <span className="text-success">{money(o.recovered, o.base_currency)}</span> },
    { id: 'p', header: 'Rate', sort: (o) => pct(o.recovered, o.claimed), cell: (o) => `${pct(o.recovered, o.claimed)}%` },
    { id: 'l', header: 'Last case', sort: (o) => o.last_case_at, cell: (o) => dateTime(o.last_case_at) },
    { id: 'cr', header: 'Created', sort: (o) => o.created_at, cell: (o) => dateTime(o.created_at) },
  ];
  return (
    <>
      <AdminHeader title="Companies" icon={Building2} sub="Every company on the platform. Amounts are in each company's own currency." right={<Link href="/admin/organizations/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"><Plus className="h-4 w-4" aria-hidden /> Add company</Link>} />
      <WithData>{(d) => <DataTable rows={d.orgs} cols={cols} search={(o) => `${o.name} ${o.country}`} placeholder="Search companies…" filename="claimdesk-companies" href={(o) => `/admin/organizations/${o.organization_id}`} defaultSort={{ id: 'cr', dir: 'desc' }} />}</WithData>
    </>
  );
}
