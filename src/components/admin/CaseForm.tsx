'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Badge, Button, Card, Field, Notice, Select, TextArea } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { calculateClaim, caseToInput, derivedColumns } from '@/lib/cases';
import { useAdminData } from '@/lib/admin/data';
import { STATUS_META, STATUS_ORDER, day, money } from '@/lib/format';
import { CONVENTIONS, isValidISODate, todayISO, type ClaimType, type Convention } from '@/lib/rules';
import { supabase } from '@/lib/supabase/client';
import type { CaseStatus, ClaimCase, Organization } from '@/lib/types';

const num = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? null : Number(s));
const nz = (s: string) => (s.trim() ? s.trim() : null);
const dt = (s: string) => (isValidISODate(s) ? s : null);
const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));

export function CaseForm({ initial, orgs, presetOrg }: { initial?: ClaimCase; orgs: Organization[]; presetOrg?: string }) {
  const router = useRouter();
  const { session } = useAuth();
  const { reload } = useAdminData();
  const edit = Boolean(initial);
  const first = orgs.find((o) => o.id === (initial?.organization_id ?? presetOrg)) ?? orgs[0];
  const [orgId, setOrgId] = useState(first?.id ?? '');
  const org = orgs.find((o) => o.id === orgId);
  const [f, setF] = useState({
    reference: initial?.reference ?? `CL-${todayISO().slice(2).replace(/-/g, '')}-${String(new Date().getHours()).padStart(2, '0')}${String(new Date().getMinutes()).padStart(2, '0')}`,
    title: initial?.title ?? '', customer: str(initial?.customer_name), carrier: str(initial?.carrier_name), doc: str(initial?.transport_doc),
    convention: (initial?.convention ?? 'montreal') as Convention, type: (initial?.claim_type ?? 'damage') as ClaimType, status: (initial?.status ?? 'open') as CaseStatus,
    delivery: str(initial?.delivery_date), expected: str(initial?.expected_delivery_date), takeover: str(initial?.takeover_date), aware: str(initial?.aware_date), event: str(initial?.event_date),
    apparent: initial?.apparent === null || initial?.apparent === undefined ? '' : initial.apparent ? 'yes' : 'no', wilful: initial?.wilful_misconduct ?? false,
    weight: str(initial?.weight_kg), packages: str(initial?.packages), value: str(initial?.cargo_value), claimed: str(initial?.claimed_amount), currency: initial?.currency ?? first?.base_currency ?? 'GBP',
    followUp: str(initial?.next_follow_up), notes: str(initial?.notes),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const draft = useMemo(() => ({
    convention: f.convention, claim_type: f.type, delivery_date: dt(f.delivery), expected_delivery_date: dt(f.expected), takeover_date: dt(f.takeover),
    aware_date: dt(f.aware), event_date: dt(f.event), apparent: f.apparent === '' ? null : f.apparent === 'yes', wilful_misconduct: f.wilful,
    weight_kg: num(f.weight), packages: num(f.packages), cargo_value: num(f.value), currency: f.currency,
  }), [f]);
  const result = useMemo(() => calculateClaim(caseToInput(draft, org?.sdr_rate ?? null)), [draft, org]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (!org || !session) return setErr('Choose a company first.');
    if (result.errors.length) return setErr(result.errors.join(' '));
    setBusy(true);
    const row = {
      ...draft, reference: f.reference.trim(), title: f.title.trim(), customer_name: nz(f.customer), carrier_name: nz(f.carrier), transport_doc: nz(f.doc),
      claimed_amount: num(f.claimed), notes: nz(f.notes), status: f.status, next_follow_up: dt(f.followUp), ...derivedColumns(result),
    };
    const q = edit
      ? supabase().from('cases').update(row).eq('id', initial!.id).select('id').single()
      : supabase().from('cases').insert({ ...row, organization_id: org.id, created_by: session.user.id, recovered_amount: 0, checklist: {} }).select('id').single();
    const { data, error } = await q;
    setBusy(false);
    if (error) return setErr(error.code === '23505' ? 'That reference already exists in this company.' : error.message);
    await reload();
    router.push(`/admin/cases/${(data as { id: string }).id}`);
  }

  const c = f.convention;
  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Card className="grid gap-4 sm:grid-cols-2">
          <Select label="Company" value={orgId} onChange={(e) => { setOrgId(e.target.value); const o = orgs.find((x) => x.id === e.target.value); if (o && !edit) setF({ ...f, currency: o.base_currency }); }} disabled={edit} required>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
          <Select label="Status" value={f.status} onChange={set('status')}>{STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}</Select>
          <Field label="Reference" value={f.reference} onChange={set('reference')} required />
          <Field label="Title" value={f.title} onChange={set('title')} placeholder="e.g. Crushed cartons, LHR air import" required />
          <Field label="Customer (cargo owner)" value={f.customer} onChange={set('customer')} />
          <Field label="Carrier" value={f.carrier} onChange={set('carrier')} />
          <Field label="AWB / CMR / B/L number" value={f.doc} onChange={set('doc')} />
          <Field label={`Amount claimed (${f.currency})`} type="number" min="0" step="0.01" value={f.claimed} onChange={set('claimed')} />
        </Card>
        <Card className="grid gap-4 sm:grid-cols-2">
          <Select label="Transport regime" value={c} onChange={set('convention')}>{Object.entries(CONVENTIONS).map(([k, v]) => <option key={k} value={k}>{v.mode} · {v.name}</option>)}</Select>
          <Select label="Claim type" value={f.type} onChange={set('type')}><option value="damage">Damage</option><option value="loss">Loss</option><option value="delay">Delay</option></Select>
          <Field label={c === 'bifa' ? 'Date of event' : 'Date cargo was received / delivered'} type="date" value={c === 'bifa' ? f.event : f.delivery} onChange={set(c === 'bifa' ? 'event' : 'delivery')} />
          {f.type !== 'damage' && <Field label="Agreed / expected delivery date" type="date" value={f.expected} onChange={set('expected')} />}
          {c === 'cmr' && <Field label="Date carrier took over the goods" type="date" value={f.takeover} onChange={set('takeover')} />}
          {c === 'bifa' && <Field label="Date customer became aware" type="date" value={f.aware} onChange={set('aware')} />}
          {(c === 'cmr' || c === 'hague_visby') && f.type === 'damage' && (
            <Select label="Was the damage apparent at delivery?" value={f.apparent} onChange={set('apparent')}><option value="">Not sure</option><option value="yes">Yes, apparent</option><option value="no">No, hidden</option></Select>
          )}
          {c === 'cmr' && <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold text-soft"><input type="checkbox" checked={f.wilful} onChange={(e) => setF({ ...f, wilful: e.target.checked })} /> Wilful misconduct alleged</label>}
          <Field label="Gross weight affected (kg)" type="number" min="0" step="0.01" value={f.weight} onChange={set('weight')} />
          {c === 'hague_visby' && <Field label="Packages / units affected" type="number" min="0" value={f.packages} onChange={set('packages')} />}
          <Field label={`Cargo value (${f.currency})`} type="number" min="0" step="0.01" value={f.value} onChange={set('value')} />
          <Field label="Next follow-up" type="date" value={f.followUp} onChange={set('followUp')} />
        </Card>
        <Card><TextArea label="Notes" value={f.notes} onChange={set('notes')} /></Card>
      </div>
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <Card className="!bg-primary !text-white">
          <p className="text-xs font-bold tracking-widest opacity-80">CARRIER LIABILITY LIMIT</p>
          <p className="mt-2 text-3xl font-extrabold">{result.limit.amount !== null ? money(result.limit.amount, result.limit.currency ?? f.currency) : result.limit.sdr !== null ? `${result.limit.sdr.toFixed(0)} SDR` : '—'}</p>
          <p className="mt-2 text-sm opacity-90">{result.limit.basis}</p>
          {!org?.sdr_rate && result.limit.sdr !== null ? <p className="mt-2 text-xs opacity-80">This company has no SDR rate set. Set it on the company page to see a money limit.</p> : null}
        </Card>
        {result.deadlines.map((d) => (
          <Card key={d.kind}>
            <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase text-muted">{d.kind === 'notice' ? 'Notice deadline' : 'Time bar'}</p><Badge tone={d.date ? 'primary' : 'muted'}>{d.date ? day(d.date) : 'No date'}</Badge></div>
            <p className="mt-1 font-bold">{d.label}</p><p className="mt-1 text-sm text-muted">{d.rule}</p>
          </Card>
        ))}
        {result.warnings.map((w) => <Notice key={w} tone="warning">{w}</Notice>)}
        {result.errors.map((w) => <Notice key={w} tone="danger">{w}</Notice>)}
        {err && <Notice tone="danger">{err}</Notice>}
        <Button type="submit" loading={busy} className="w-full" size="lg">{edit ? 'Save changes' : 'Add case'}</Button>
      </aside>
    </form>
  );
}
