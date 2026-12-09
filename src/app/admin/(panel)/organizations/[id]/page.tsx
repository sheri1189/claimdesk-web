'use client';
import { Banknote, Briefcase, Pencil, Percent, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminHeader, Avatar, Back, DataTable, Kpi, Panel, WithData, type Col } from '@/components/admin/kit';
import { Bars, Donut } from '@/components/charts';
import { CompanyForm } from '@/components/admin/CompanyForm';
import { Badge, Button, Empty, Notice, Select } from '@/components/ui';
import { useAdminData } from '@/lib/admin/data';
import { supabase } from '@/lib/supabase/client';
import { countSeries, groupCount, makeBuckets, pct, totalsByCurrency } from '@/lib/admin/calc';
import { REGIME_LABEL, STATUS_META, day, money } from '@/lib/format';
import type { ClaimCase } from '@/lib/types';

export default function OrgDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { reload } = useAdminData();
  const [editing, setEditing] = useState(false);
  const [addUser, setAddUser] = useState('');
  const [addRole, setAddRole] = useState('member');
  const [msg, setMsg] = useState('');
  const rpc = async (fn: string, args: Record<string, unknown>) => { const { error } = await supabase().rpc(fn, args); if (error) setMsg(error.message); else { setMsg(''); await reload(); } };
  return (
    <WithData>{(d) => {
      const o = d.orgRows.find((x) => x.id === id);
      if (!o) return <Empty title="Company not found" />;
      const cases = d.cases.filter((c) => c.organization_id === id);
      const pays = d.payments.filter((p) => p.organization_id === id);
      const members = d.members.filter((m) => m.organization_id === id).map((m) => ({ ...m, user: d.users.find((u) => u.user_id === m.user_id) }));
      const t = totalsByCurrency(cases)[0];
      const b = makeBuckets(90);
      const series = countSeries(b, cases.map((c) => c.created_at));
      const cols: Col<ClaimCase>[] = [
        { id: 'c', header: 'Case', sort: (c) => c.title, csv: (c) => `${c.reference} ${c.title}`, cell: (c) => <Link className="font-semibold text-primary hover:underline" href={`/admin/cases/${c.id}`}>{c.title}<span className="block text-xs font-normal text-muted">{c.reference}</span></Link> },
        { id: 'r', header: 'Regime', cell: (c) => REGIME_LABEL[c.convention] },
        { id: 's', header: 'Status', sort: (c) => c.status, cell: (c) => <Badge tone={STATUS_META[c.status].tone}>{STATUS_META[c.status].label}</Badge> },
        { id: 'a', header: 'Claimed', sort: (c) => Number(c.claimed_amount ?? 0), cell: (c) => money(c.claimed_amount, c.currency) },
        { id: 'rc', header: 'Recovered', sort: (c) => Number(c.recovered_amount ?? 0), cell: (c) => money(c.recovered_amount, c.currency) },
        { id: 'd', header: 'Created', sort: (c) => c.created_at, cell: (c) => day(c.created_at) },
      ];
      return (
        <>
          <Back href="/admin/organizations" label="All companies" />
          <AdminHeader title={o.name} sub={`${o.country} · ${o.base_currency}${o.sdr_rate ? ` · SDR ${o.sdr_rate}` : ''} · created ${day(o.created_at)}`} right={<>
            <Link href={`/admin/cases/new?org=${o.id}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"><Plus className="h-4 w-4" aria-hidden /> Add case</Link>
            <button onClick={() => setEditing(!editing)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-semibold hover:bg-card-alt"><Pencil className="h-4 w-4" aria-hidden /> {editing ? 'Close' : 'Edit'}</button>
            <button onClick={async () => { if (!confirm(`Delete ${o.name} with ALL its cases, payments and members' links? This cannot be undone.`)) return; const { error } = await supabase().from('organizations').delete().eq('id', o.id); if (error) return setMsg(error.message); await reload(); router.push('/admin/organizations'); }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-danger-soft px-4 text-sm font-semibold text-danger"><Trash2 className="h-4 w-4" aria-hidden /> Delete</button>
          </>} />
          {msg ? <div className="mb-4"><Notice tone="danger">{msg}</Notice></div> : null}
          {editing ? <div className="mb-6 max-w-xl"><CompanyForm initial={o} onDone={() => setEditing(false)} /></div> : null}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi icon={Users} label="Members" value={members.length} tone="violet" />
            <Kpi icon={Briefcase} label="Cases" value={cases.length} sub={`${cases.filter((c) => !['recovered', 'rejected', 'closed'].includes(c.status)).length} open`} tone="accent" />
            <Kpi icon={Banknote} label="Claimed" value={t ? money(t.claimed, t.currency, true) : '—'} sub={`${pays.length} payments logged`} tone="warning" />
            <Kpi icon={Percent} label="Recovery rate" value={t ? `${pct(t.recovered, t.claimed)}%` : '—'} sub={t ? `${money(t.recovered, t.currency, true)} recovered` : undefined} tone="success" />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Panel title="Team" icon={Users}>
              <ul className="space-y-3">{members.map((m) => (
                <li key={m.user_id} className="flex items-center gap-2"><Avatar name={m.user?.full_name} email={m.user?.email} /><Link href={`/admin/users/${m.user_id}`} className="min-w-0 flex-1 hover:text-primary"><b className="block truncate text-sm">{m.user?.full_name ?? '—'}</b><span className="block truncate text-xs text-muted">{m.user?.email}</span></Link>
                  <select aria-label={`Role of ${m.user?.email}`} value={m.role} onChange={(e) => rpc('admin_set_member', { p_org: id, p_user: m.user_id, p_role: e.target.value })} className="h-9 rounded-lg border border-line bg-input px-2 text-xs font-semibold"><option>owner</option><option>admin</option><option>member</option></select>
                  <button aria-label="Remove member" className="rounded-lg p-2 text-danger hover:bg-danger-soft" onClick={() => confirm('Remove this person from the company?') && rpc('admin_remove_member', { p_org: id, p_user: m.user_id })}><Trash2 className="h-4 w-4" /></button></li>))}
                {members.length === 0 ? <li className="text-sm text-muted">No members yet.</li> : null}</ul>
              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase text-muted"><UserPlus className="h-4 w-4" aria-hidden /> Add a user</p>
                <Select aria-label="User" value={addUser} onChange={(e) => setAddUser(e.target.value)}><option value="">Choose a user…</option>{d.users.filter((u) => !members.some((m) => m.user_id === u.user_id)).map((u) => <option key={u.user_id} value={u.user_id}>{u.full_name ? `${u.full_name} (${u.email})` : u.email}</option>)}</Select>
                <div className="mt-2 flex gap-2"><Select aria-label="Role" value={addRole} onChange={(e) => setAddRole(e.target.value)}><option>member</option><option>admin</option><option>owner</option></Select><Button disabled={!addUser} onClick={async () => { await rpc('admin_set_member', { p_org: id, p_user: addUser, p_role: addRole }); setAddUser(''); }}>Add</Button></div>
              </div>
            </Panel>
            <Panel title="Cases by status"><Donut data={groupCount(cases, (c) => STATUS_META[c.status].label)} height={220} /></Panel>
            <Panel title="Cases created, last 90 days"><Bars data={b.labels.map((l, i) => ({ d: l, n: series[i] }))} xKey="d" yKey="n" height={220} /></Panel>
          </div>
          <div className="mt-6"><h2 className="mb-3 font-bold">Cases</h2><DataTable rows={cases} cols={cols} search={(c) => `${c.reference} ${c.title} ${c.carrier_name ?? ''} ${c.customer_name ?? ''}`} filename={`claimdesk-${o.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-cases`} href={(c) => `/admin/cases/${c.id}`} pageSize={10} defaultSort={{ id: 'd', dir: 'desc' }} /></div>
        </>
      );
    }}</WithData>
  );
}
