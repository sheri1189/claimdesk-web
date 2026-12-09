'use client';
import { Users as UsersIcon } from 'lucide-react';
import { useState } from 'react';
import { AdminHeader, Avatar, DataTable, WithData, type Col } from '@/components/admin/kit';
import { Badge } from '@/components/ui';
import type { AUser } from '@/lib/admin/data';
import { dateTime } from '@/lib/format';

const FILTERS = [['all', 'All'], ['active', 'Active 30d'], ['inactive', 'Inactive 30d'], ['nocompany', 'No company'], ['unconfirmed', 'Unconfirmed']] as const;

export default function UsersPage() {
  const [f, setF] = useState<(typeof FILTERS)[number][0]>('all');
  const cutoff = Date.now() - 30 * 86400000;
  const cols: Col<AUser>[] = [
    { id: 'user', header: 'User', sort: (u) => (u.full_name ?? u.email).toLowerCase(), csv: (u) => `${u.full_name ?? ''} <${u.email}>`, cell: (u) => (
      <span className="flex items-center gap-3"><Avatar name={u.full_name} email={u.email} /><span className="min-w-0"><b className="block truncate">{u.full_name ?? '—'}</b><span className="text-xs text-muted">{u.email}</span></span></span>) },
    { id: 'company', header: 'Company', sort: (u) => u.organizations ?? '', cell: (u) => u.organizations ?? <span className="text-muted">None</span> },
    { id: 'cases', header: 'Cases', sort: (u) => u.case_count, cell: (u) => u.case_count },
    { id: 'joined', header: 'Joined', sort: (u) => u.created_at, cell: (u) => dateTime(u.created_at) },
    { id: 'last', header: 'Last sign-in', sort: (u) => u.last_sign_in_at, cell: (u) => dateTime(u.last_sign_in_at) },
    { id: 'status', header: 'Email', sort: (u) => (u.email_confirmed ? 1 : 0), csv: (u) => (u.email_confirmed ? 'confirmed' : 'unconfirmed'), cell: (u) => <Badge tone={u.email_confirmed ? 'success' : 'warning'}>{u.email_confirmed ? 'confirmed' : 'unconfirmed'}</Badge> },
  ];
  return (
    <>
      <AdminHeader title="Users" icon={UsersIcon} sub="Everyone who has an account. Click a row for details." />
      <WithData>{(d) => {
        const rows = d.users.filter((u) => f === 'all' ? true : f === 'active' ? u.last_sign_in_at && new Date(u.last_sign_in_at).getTime() >= cutoff : f === 'inactive' ? !u.last_sign_in_at || new Date(u.last_sign_in_at).getTime() < cutoff : f === 'nocompany' ? !u.organizations : !u.email_confirmed);
        return (
          <DataTable rows={rows} cols={cols} search={(u) => `${u.email} ${u.full_name ?? ''} ${u.organizations ?? ''}`} placeholder="Search name, email, company…" filename="claimdesk-users"
            href={(u) => `/admin/users/${u.user_id}`} defaultSort={{ id: 'joined', dir: 'desc' }}
            toolbar={<select value={f} onChange={(e) => setF(e.target.value as typeof f)} aria-label="Filter users" className="h-10 rounded-xl border border-line bg-input px-3 text-sm">{FILTERS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>} />
        );
      }}</WithData>
    </>
  );
}
