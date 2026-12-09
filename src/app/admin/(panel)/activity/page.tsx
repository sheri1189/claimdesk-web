'use client';
import { Activity as ActivityIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { AdminHeader, DataTable, WithData, type Col } from '@/components/admin/kit';
import { Badge } from '@/components/ui';
import type { AActivity } from '@/lib/admin/data';
import { dateTime } from '@/lib/format';

const KINDS = ['created', 'status', 'note', 'evidence', 'letter', 'payment', 'follow_up', 'edit'];

export default function ActivityLog() {
  const [kind, setKind] = useState('all');
  return (
    <>
      <AdminHeader title="Activity log" icon={ActivityIcon} sub="Every recorded action on every case (newest 3000)." />
      <WithData>{(d) => {
        const org = (id: string) => d.orgRows.find((o) => o.id === id)?.name ?? '—';
        const who = (id: string | null) => d.users.find((u) => u.user_id === id);
        const rows = d.activity.filter((a) => kind === 'all' || a.kind === kind);
        const cols: Col<AActivity>[] = [
          { id: 't', header: 'When', sort: (a) => a.created_at, cell: (a) => <span className="whitespace-nowrap">{dateTime(a.created_at)}</span> },
          { id: 'k', header: 'Type', sort: (a) => a.kind, cell: (a) => <Badge>{a.kind}</Badge> },
          { id: 'm', header: 'Event', sort: (a) => a.message, cell: (a) => <Link className="hover:text-primary" href={`/admin/cases/${a.case_id}`}>{a.message}</Link> },
          { id: 'o', header: 'Company', sort: (a) => org(a.organization_id), cell: (a) => org(a.organization_id) },
          { id: 'u', header: 'By', sort: (a) => who(a.created_by)?.email ?? '', cell: (a) => who(a.created_by)?.email ?? '—' },
        ];
        return <DataTable rows={rows} cols={cols} pageSize={25} search={(a) => `${a.message} ${org(a.organization_id)} ${who(a.created_by)?.email ?? ''}`} placeholder="Search events, companies, users…" filename="claimdesk-activity" defaultSort={{ id: 't', dir: 'desc' }}
          toolbar={<select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Event type" className="h-10 rounded-xl border border-line bg-input px-3 text-sm"><option value="all">All types</option>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>} />;
      }}</WithData>
    </>
  );
}
