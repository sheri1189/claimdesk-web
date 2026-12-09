'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Badge, Button, Card, Field, Notice, PageHeader, Select, TextArea } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { calculateClaim, caseToInput, derivedColumns } from '@/lib/cases';
import { day, money } from '@/lib/format';
import { CONVENTIONS, isValidISODate, todayISO, type ClaimType, type Convention } from '@/lib/rules';
import { supabase } from '@/lib/supabase/client';
import type { ClaimCase } from '@/lib/types';

const num = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? null : Number(s));
const nz = (s: string) => (s.trim() ? s.trim() : null);
const dt = (s: string) => (isValidISODate(s) ? s : null);

export default function NewCase() {
  const { organization: org, session, refresh } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({
    reference: `CL-${todayISO().slice(2).replace(/-/g, '')}-${String(new Date().getHours()).padStart(2, '0')}${String(new Date().getMinutes()).padStart(2, '0')}`,
    title: '', customer: '', carrier: '', doc: '', convention: 'montreal' as Convention, type: 'damage' as ClaimType,
    delivery: '', expected: '', takeover: '', aware: '', event: '', apparent: '' as '' | 'yes' | 'no', wilful: false,
    weight: '', packages: '', value: '', claimed: '', currency: org?.base_currency ?? 'GBP', sdr: org?.sdr_rate ? String(org.sdr_rate) : '', notes: '',
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const draft = useMemo(() => ({
    convention: f.convention, claim_type: f.type, delivery_date: dt(f.delivery), expected_delivery_date: dt(f.expected), takeover_date: dt(f.takeover),
    aware_date: dt(f.aware), event_date: dt(f.event), apparent: f.apparent === '' ? null : f.apparent === 'yes', wilful_misconduct: f.wilful,
    weight_kg: num(f.weight), packages: num(f.packages), cargo_value: num(f.value), currency: f.currency,
  }), [f]);
  const sdr = num(f.sdr);
  const result = useMemo(() => calculateClaim(caseToInput(draft, sdr)), [draft, sdr]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!org || !session) return;
    if (result.errors.length) return setErr(result.errors.join(' '));
    setBusy(true);
    const { data, error } = await supabase().from('cases').insert({
      ...draft, organization_id: org.id, created_by: session.user.id, status: 'open',
      reference: f.reference.trim(), title: f.title.trim(), customer_name: nz(f.customer), carrier_name: nz(f.carrier), transport_doc: nz(f.doc),
      claimed_amount: num(f.claimed), recovered_amount: 0, notes: nz(f.notes), checklist: {}, ...derivedColumns(result),
    }).select('id').single();
    setBusy(false);
    if (error) return setErr(error.message);
    await refresh();
    router.push(`/app/cases/${(data as Pick<ClaimCase, 'id'>).id}`);
  }

  const c = f.convention;
  return (
    <>
      <PageHeader title="New claim case" sub="Deadlines and limits update as you type." />
      <form onSubmit={save} className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card className="grid gap-4 sm:grid-cols-2">
            <Field label="Reference" value={f.reference} onChange={set('reference')} required />
            <Field label="Title" value={f.title} onChange={set('title')} placeholder="e.g. Crushed cartons, LHR air import" required />
            <Field label="Customer (cargo owner)" value={f.customer} onChange={set('customer')} />
            <Field label="Carrier" value={f.carrier} onChange={set('carrier')} placeholder="Airline, haulier or shipping line" />
            <Field label="AWB / CMR / B/L number" value={f.doc} onChange={set('doc')} />
            <Field label={`Amount claimed (${f.currency})`} type="number" min="0" step="0.01" value={f.claimed} onChange={set('claimed')} />
          </Card>
          <Card className="grid gap-4 sm:grid-cols-2">
            <Select label="Transport regime" value={c} onChange={set('convention')}>
              {Object.entries(CONVENTIONS).map(([k, v]) => <option key={k} value={k}>{v.mode} · {v.name}</option>)}
            </Select>
            <Select label="Claim type" value={f.type} onChange={set('type')}><option value="damage">Damage</option><option value="loss">Loss</option><option value="delay">Delay</option></Select>
            <Field label={c === 'bifa' ? 'Date of event' : 'Date cargo was received / delivered'} type="date" value={c === 'bifa' ? f.event : f.delivery} onChange={set(c === 'bifa' ? 'event' : 'delivery')} />
            {(f.type !== 'damage') && <Field label="Agreed / expected delivery date" type="date" value={f.expected} onChange={set('expected')} />}
            {c === 'cmr' && <Field label="Date carrier took over the goods" type="date" value={f.takeover} onChange={set('takeover')} />}
            {c === 'bifa' && <Field label="Date customer became aware" type="date" value={f.aware} onChange={set('aware')} />}
            {(c === 'cmr' || c === 'hague_visby') && f.type === 'damage' && (
              <Select label="Was the damage apparent at delivery?" value={f.apparent} onChange={set('apparent')}><option value="">Not sure</option><option value="yes">Yes, apparent</option><option value="no">No, hidden</option></Select>
            )}
            {c === 'cmr' && <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold text-soft"><input type="checkbox" checked={f.wilful} onChange={(e) => setF({ ...f, wilful: e.target.checked })} /> Wilful misconduct alleged</label>}
            <Field label="Gross weight affected (kg)" type="number" min="0" step="0.01" value={f.weight} onChange={set('weight')} />
            {c === 'hague_visby' && <Field label="Packages / units affected" type="number" min="0" value={f.packages} onChange={set('packages')} />}
            <Field label={`Cargo value (${f.currency})`} type="number" min="0" step="0.01" value={f.value} onChange={set('value')} />
            <Field label={`SDR rate (${f.currency} per SDR)`} type="number" min="0" step="0.0001" value={f.sdr} onChange={set('sdr')} hint="Enter today's IMF rate. ClaimDesk never guesses it." />
          </Card>
          <Card><TextArea label="Notes" value={f.notes} onChange={set('notes')} /></Card>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="!bg-primary !text-white">
            <p className="text-xs font-bold tracking-widest opacity-80">CARRIER LIABILITY LIMIT</p>
            <p className="mt-2 text-3xl font-extrabold">{result.limit.amount !== null ? money(result.limit.amount, result.limit.currency ?? f.currency) : result.limit.sdr !== null ? `${result.limit.sdr.toFixed(0)} SDR` : '—'}</p>
            <p className="mt-2 text-sm opacity-90">{result.limit.basis}</p>
            <p className="mt-2 text-xs italic opacity-70">{result.limit.source}</p>
          </Card>
          {result.deadlines.map((d) => (
            <Card key={d.kind}>
              <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase text-muted">{d.kind === 'notice' ? 'Notice deadline' : 'Time bar'}</p><Badge tone={d.date ? 'primary' : 'muted'}>{d.date ? day(d.date) : 'No date'}</Badge></div>
              <p className="mt-1 font-bold">{d.label}</p><p className="mt-1 text-sm text-muted">{d.rule}</p><p className="mt-1 text-xs italic text-faint">{d.source}</p>
            </Card>
          ))}
          {result.warnings.map((w) => <Notice key={w} tone="warning">{w}</Notice>)}
          {result.errors.map((w) => <Notice key={w} tone="danger">{w}</Notice>)}
          {err && <Notice tone="danger">{err}</Notice>}
          <Button type="submit" loading={busy} className="w-full" size="lg">Save case</Button>
          <p className="text-xs text-muted">Decision support, not legal advice. Check dates and limits against your contract.</p>
        </aside>
      </form>
    </>
  );
}
