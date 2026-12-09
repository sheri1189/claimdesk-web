'use client';
import { useState } from 'react';
import { Button, Card, Field, Notice, Select } from '@/components/ui';
import { useAdminData } from '@/lib/admin/data';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import type { Organization } from '@/lib/types';

const CURRENCIES = ['GBP', 'EUR', 'USD', 'AED', 'PKR', 'CAD', 'AUD', 'SAR', 'INR', 'TRY'];

export function CompanyForm({ initial, onDone }: { initial?: Organization; onDone: (id: string) => void }) {
  const { session } = useAuth();
  const { reload } = useAdminData();
  const [f, setF] = useState({ name: initial?.name ?? '', country: initial?.country ?? 'GB', currency: initial?.base_currency ?? 'GBP', sdr: initial?.sdr_rate ? String(initial.sdr_rate) : '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const sdr = f.sdr.trim() === '' ? null : Number(f.sdr);
    if (sdr !== null && !(sdr > 0)) return setErr('SDR rate must be a number above zero.');
    if (f.country.trim().length < 2) return setErr('Country needs a 2-letter code.');
    setBusy(true);
    const row = { name: f.name.trim(), country: f.country.trim().toUpperCase().slice(0, 2), base_currency: f.currency, sdr_rate: sdr };
    const { data, error } = initial
      ? await supabase().from('organizations').update(row).eq('id', initial.id).select('id').single()
      : await supabase().from('organizations').insert({ ...row, created_by: session?.user.id }).select('id').single();
    setBusy(false);
    if (error) return setErr(error.message);
    await reload();
    onDone((data as { id: string }).id);
  }

  return (
    <Card>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Company name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required minLength={2} maxLength={120} />
        <Field label="Country (2 letters)" value={f.country} maxLength={2} onChange={(e) => setF({ ...f, country: e.target.value.toUpperCase() })} required />
        <Select label="Currency" value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select>
        <Field className="sm:col-span-2" label={`SDR rate (${f.currency} per SDR)`} type="number" min="0" step="0.0001" value={f.sdr} onChange={(e) => setF({ ...f, sdr: e.target.value })} hint="Optional. From the IMF. Used to turn SDR limits into money." />
        {err ? <div className="sm:col-span-2"><Notice tone="danger">{err}</Notice></div> : null}
        <div className="sm:col-span-2"><Button type="submit" loading={busy}>{initial ? 'Save company' : 'Add company'}</Button></div>
      </form>
    </Card>
  );
}
