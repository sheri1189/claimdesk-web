'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import { Button, Card, Field, Logo, Notice, Select } from '@/components/ui';

interface Invite { invite_id: string; organization_name: string; role: string }

export function Onboarding() {
  const { refresh, signOut } = useAuth();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('GB');
  const [currency, setCurrency] = useState('GBP');
  const [invites, setInvites] = useState<Invite[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    supabase().rpc('my_pending_invites').then(({ data }: { data: Invite[] | null }) => setInvites(data ?? []));
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await supabase().rpc('create_organization', { p_name: name, p_country: country, p_currency: currency });
    if (error) setErr(error.message); else await refresh();
    setBusy(false);
  }
  async function accept(id: string) {
    setBusy(true); setErr('');
    const { error } = await supabase().rpc('accept_invite', { p_invite: id });
    if (error) setErr(error.message); else await refresh();
    setBusy(false);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-5 p-5">
      <Logo />
      {invites.map((i) => (
        <Card key={i.invite_id}>
          <p className="font-bold">You were invited to {i.organization_name}</p>
          <p className="text-sm text-muted">Role: {i.role}</p>
          <Button className="mt-3" loading={busy} onClick={() => accept(i.invite_id)}>Join company</Button>
        </Card>
      ))}
      <Card>
        <h1 className="text-xl font-extrabold">Set up your company</h1>
        <p className="mb-4 text-sm text-muted">Your cases stay private to this company.</p>
        <form onSubmit={create} className="space-y-4">
          <Field label="Company name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Country (2 letters)" value={country} maxLength={2} onChange={(e) => setCountry(e.target.value.toUpperCase())} />
            <Select label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {['GBP', 'EUR', 'USD', 'AED', 'PKR', 'CAD'].map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
          {err && <Notice tone="danger">{err}</Notice>}
          <Button type="submit" loading={busy} className="w-full">Create company</Button>
        </form>
      </Card>
      <button onClick={signOut} className="text-sm text-muted underline">Sign out</button>
    </div>
  );
}
