'use client';
import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card, Field, Notice, PageHeader, Select, Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { day } from '@/lib/format';
import { supabase } from '@/lib/supabase/client';
import type { Member } from '@/lib/types';

interface Invite { id: string; email: string; role: string; created_at: string }

export default function Team() {
  const { organization: org, role, session } = useAuth();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [email, setEmail] = useState('');
  const [irole, setIrole] = useState('member');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const admin = role === 'owner' || role === 'admin';

  const load = useCallback(async () => {
    if (!org) return;
    const db = supabase();
    const [m, i] = await Promise.all([
      db.rpc('org_members', { p_org: org.id }),
      db.from('organization_invites').select('id,email,role,created_at').eq('organization_id', org.id).is('accepted_at', null),
    ]);
    setMembers((m.data ?? []) as Member[]);
    setInvites((i.data ?? []) as Invite[]);
  }, [org]);
  useEffect(() => { load(); }, [load]);

  async function invite(e: React.FormEvent) {
    e.preventDefault(); if (!org || !session) return; setErr(''); setOk('');
    const { error } = await supabase().from('organization_invites').insert({ organization_id: org.id, email: email.trim().toLowerCase(), role: irole, invited_by: session.user.id });
    if (error) return setErr(error.code === '23505' ? 'That email already has a pending invite.' : error.message);
    setOk(`Invite saved. Ask ${email} to sign up with that email and they will see it on first login.`); setEmail(''); load();
  }
  async function remove(uid: string) {
    if (!org || !confirm('Remove this person from the company?')) return;
    const { error } = await supabase().rpc('remove_member', { p_org: org.id, p_user: uid });
    if (error) setErr(error.message); else load();
  }
  if (!members) return <Spinner />;
  return (
    <>
      <PageHeader title="Team" sub="Only owners and admins can invite or remove people." />
      {err && <div className="mb-4"><Notice tone="danger">{err}</Notice></div>}
      {ok && <div className="mb-4"><Notice tone="success">{ok}</Notice></div>}
      <Card>
        <h2 className="mb-3 font-bold">Members ({members.length})</h2>
        <ul className="divide-y divide-line">
          {members.map((m) => (
            <li key={m.user_id} className="flex items-center justify-between gap-3 py-3">
              <span><b>{m.full_name ?? 'Unnamed'}{m.user_id === session?.user.id ? ' (you)' : ''}</b><br /><span className="text-sm text-muted">{m.email}</span></span>
              <span className="flex items-center gap-3"><Badge tone={m.role === 'owner' ? 'violet' : m.role === 'admin' ? 'primary' : 'muted'}>{m.role}</Badge>
                {admin && m.role !== 'owner' && m.user_id !== session?.user.id && <button onClick={() => remove(m.user_id)} className="text-xs font-semibold text-danger">Remove</button>}</span>
            </li>
          ))}
        </ul>
      </Card>
      {admin && (
        <Card className="mt-6">
          <h2 className="mb-3 font-bold">Invite a teammate</h2>
          <form onSubmit={invite} className="grid gap-3 sm:grid-cols-[1fr_160px_auto]">
            <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Select label="Role" value={irole} onChange={(e) => setIrole(e.target.value)}><option value="member">Member</option><option value="admin">Admin</option></Select>
            <Button type="submit" className="self-end">Invite</Button>
          </form>
          <h3 className="mb-2 mt-6 text-sm font-bold">Pending invites ({invites.length})</h3>
          <ul className="divide-y divide-line text-sm">
            {invites.length === 0 && <li className="py-2 text-muted">None.</li>}
            {invites.map((i) => (
              <li key={i.id} className="flex items-center justify-between py-2"><span>{i.email} <Badge>{i.role}</Badge> <span className="text-muted">· {day(i.created_at)}</span></span>
                <button className="text-xs font-semibold text-danger" onClick={async () => { await supabase().from('organization_invites').delete().eq('id', i.id); load(); }}>Cancel</button></li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
