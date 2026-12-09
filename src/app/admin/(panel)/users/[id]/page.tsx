'use client';
import { Briefcase, Building2, Clock, Mail, ShieldCheck, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { AdminHeader, Back, DataTable, Kpi, Panel, WithData, type Col } from '@/components/admin/kit';
import { Badge, Button, Empty, Notice, Select } from '@/components/ui';
import { useAdminData } from '@/lib/admin/data';
import { supabase } from '@/lib/supabase/client';
import { REGIME_LABEL, STATUS_META, dateTime, day, money } from '@/lib/format';
import type { ClaimCase } from '@/lib/types';

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const { reload } = useAdminData();
  const [org, setOrg] = useState('');
  const [role, setRole] = useState('member');
  const [msg, setMsg] = useState('');
  const rpc = async (fn: string, args: Record<string, unknown>) => { const { error } = await supabase().rpc(fn, args); if (error) setMsg(error.message); else { setMsg(''); await reload(); } };
  return (
    <WithData>{(d) => {
      const u = d.users.find((x) => x.user_id === id);
      if (!u) return <Empty title="User not found" />;
      const memberships = d.members.filter((m) => m.user_id === id).map((m) => ({ ...m, org: d.orgRows.find((o) => o.id === m.organization_id) }));
      const cases = d.cases.filter((c) => c.created_by === id);
      const acts = d.activity.filter((a) => a.created_by === id).slice(0, 10);
      const cols: Col<ClaimCase>[] = [
        { id: 'c', header: 'Case', sort: (c) => c.title, cell: (c) => <Link className="font-semibold text-primary hover:underline" href={`/admin/cases/${c.id}`}>{c.title}<span className="block text-xs font-normal text-muted">{c.reference}</span></Link> },
        { id: 'r', header: 'Regime', cell: (c) => REGIME_LABEL[c.convention] },
        { id: 's', header: 'Status', sort: (c) => c.status, cell: (c) => <Badge tone={STATUS_META[c.status].tone}>{STATUS_META[c.status].label}</Badge> },
        { id: 'a', header: 'Claimed', sort: (c) => Number(c.claimed_amount ?? 0), cell: (c) => money(c.claimed_amount, c.currency) },
        { id: 'd', header: 'Created', sort: (c) => c.created_at, cell: (c) => day(c.created_at) },
      ];
      return (
        <>
          <Back href="/admin/users" label="All users" />
          <AdminHeader title={u.full_name ?? u.email} sub={u.email} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi icon={Mail} label="Email status" value={u.email_confirmed ? 'Confirmed' : 'Unconfirmed'} tone={u.email_confirmed ? 'success' : 'warning'} />
            <Kpi icon={Clock} label="Joined" value={day(u.created_at)} sub={`Last sign-in ${dateTime(u.last_sign_in_at)}`} />
            <Kpi icon={Building2} label="Companies" value={memberships.length} tone="violet" />
            <Kpi icon={Briefcase} label="Cases created" value={u.case_count} tone="accent" />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Panel title="Companies" icon={Building2}>
              {msg ? <div className="mb-3"><Notice tone="danger">{msg}</Notice></div> : null}
              {memberships.length === 0 ? <p className="text-sm text-muted">Not in a company yet.</p> : (
                <ul className="space-y-3">{memberships.map((m) => (
                  <li key={m.organization_id} className="flex items-center justify-between gap-2"><Link className="min-w-0 flex-1 truncate font-semibold hover:text-primary" href={`/admin/organizations/${m.organization_id}`}>{m.org?.name ?? 'Company'}</Link><Badge tone={m.role === 'owner' ? 'violet' : m.role === 'admin' ? 'primary' : 'muted'}>{m.role}</Badge>
                    <button aria-label="Remove from company" className="rounded-lg p-2 text-danger hover:bg-danger-soft" onClick={() => confirm('Remove this user from the company?') && rpc('admin_remove_member', { p_org: m.organization_id, p_user: id })}><Trash2 className="h-4 w-4" /></button></li>))}</ul>)}
              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-2 text-xs font-bold uppercase text-muted">Add to a company</p>
                <Select aria-label="Company" value={org} onChange={(e) => setOrg(e.target.value)}><option value="">Choose a company…</option>{d.orgRows.filter((o) => !memberships.some((m) => m.organization_id === o.id)).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</Select>
                <div className="mt-2 flex gap-2"><Select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}><option>member</option><option>admin</option><option>owner</option></Select><Button disabled={!org} onClick={async () => { await rpc('admin_set_member', { p_org: org, p_user: id, p_role: role }); setOrg(''); }}>Add</Button></div>
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted"><ShieldCheck className="h-4 w-4" aria-hidden /> Passwords are never visible. Users reset them from the app.</p>
            </Panel>
            <Panel title="Recent activity" className="lg:col-span-2">
              {acts.length === 0 ? <p className="text-sm text-muted">No recorded activity.</p> : <ul className="divide-y divide-line">{acts.map((a) => <li key={a.id} className="py-2 text-sm"><Badge className="mr-2">{a.kind}</Badge>{a.message}<span className="ml-2 text-xs text-muted">{dateTime(a.created_at)}</span></li>)}</ul>}
            </Panel>
          </div>
          <div className="mt-6"><h2 className="mb-3 font-bold">Cases created by this user</h2>
            <DataTable rows={cases} cols={cols} pageSize={8} empty="This user has not created any cases." /></div>
        </>
      );
    }}</WithData>
  );
}
