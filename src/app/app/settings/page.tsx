'use client';
import { useState } from 'react';
import { Button, Card, Field, Notice, PageHeader, ThemeToggle } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';

export default function SettingsPage() {
  const { organization: org, profile, role, session, refresh } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [sdr, setSdr] = useState(org?.sdr_rate ? String(org.sdr_rate) : '');
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const admin = role === 'owner' || role === 'admin';
  if (!org || !session) return null;

  async function saveProfile() {
    const { error } = await supabase().from('profiles').update({ full_name: name.trim() }).eq('id', session!.user.id);
    setMsg(error ? { tone: 'danger', text: error.message } : { tone: 'success', text: 'Profile saved.' }); if (!error) refresh();
  }
  async function saveSdr() {
    const v = sdr.trim() === '' ? null : Number(sdr);
    if (v !== null && !(v > 0)) return setMsg({ tone: 'danger', text: 'SDR rate must be a number above zero.' });
    const { error } = await supabase().from('organizations').update({ sdr_rate: v }).eq('id', org!.id);
    setMsg(error ? { tone: 'danger', text: error.message } : { tone: 'success', text: 'SDR rate saved.' }); if (!error) refresh();
  }
  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-xl space-y-6">
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <Card><h2 className="mb-3 font-bold">Appearance</h2><div className="flex items-center gap-3 text-sm text-soft"><ThemeToggle /> Switch light and dark</div></Card>
        <Card>
          <h2 className="mb-3 font-bold">Workspace</h2>
          <dl className="grid grid-cols-3 gap-2 text-sm"><dt className="text-muted">Company</dt><dd className="col-span-2 font-semibold">{org.name}</dd><dt className="text-muted">Country</dt><dd className="col-span-2 font-semibold">{org.country}</dd><dt className="text-muted">Currency</dt><dd className="col-span-2 font-semibold">{org.base_currency}</dd><dt className="text-muted">Your role</dt><dd className="col-span-2 font-semibold">{role}</dd></dl>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-bold">Your profile</h2>
          <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={saveProfile}>Save profile</Button>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-bold">Default SDR rate</h2>
          <Field label={`${org.base_currency} per SDR`} type="number" min="0" step="0.0001" value={sdr} onChange={(e) => setSdr(e.target.value)} disabled={!admin} hint="Owners and admins only. The rate moves daily; update it from the IMF site. ClaimDesk never guesses it." />
          <div className="flex gap-2"><Button onClick={saveSdr} disabled={!admin}>Save rate</Button>
            <a className="inline-flex h-11 items-center rounded-xl border border-line-strong px-4 text-sm font-semibold" href="https://www.imf.org/external/np/fin/data/rms_sdrv.aspx" target="_blank" rel="noreferrer">IMF rates</a></div>
        </Card>
      </div>
    </>
  );
}
