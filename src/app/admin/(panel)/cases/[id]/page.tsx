'use client';
import { Banknote, Camera, Clock, FileText, Pencil, Plus, Scale, Timer, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminHeader, Back, Kpi, Panel, WithData } from '@/components/admin/kit';
import { Badge, Button, Empty, Field, Notice, Select } from '@/components/ui';
import { useAdminData } from '@/lib/admin/data';
import { useAuth } from '@/lib/auth';
import { daysLeft, dueLabel } from '@/lib/cases';
import { REGIME_LABEL, STATUS_META, STATUS_ORDER, TYPE_LABEL, dateTime, day, money } from '@/lib/format';
import { todayISO } from '@/lib/rules';
import { supabase } from '@/lib/supabase/client';
import type { Activity, CaseStatus, Letter } from '@/lib/types';

interface Ev { id: string; caption: string | null; created_at: string }

function Extras({ id, orgId, version, onChange }: { id: string; orgId: string; version: number; onChange: () => void }) {
  const { session } = useAuth();
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [acts, setActs] = useState<Activity[]>([]);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [ev, setEv] = useState<Ev[]>([]);
  useEffect(() => {
    const db = supabase();
    db.from('case_activity').select('*').eq('case_id', id).order('created_at', { ascending: false }).then(({ data }: { data: Activity[] | null }) => setActs(data ?? []));
    db.from('case_letters').select('*').eq('case_id', id).order('created_at', { ascending: false }).then(({ data }: { data: Letter[] | null }) => setLetters(data ?? []));
    db.from('case_evidence').select('id,caption,created_at').eq('case_id', id).then(({ data }: { data: Ev[] | null }) => setEv(data ?? []));
  }, [id, version]);
  async function addNote() {
    if (!note.trim() || !session) return;
    const { error } = await supabase().from('case_activity').insert({ case_id: id, organization_id: orgId, kind: 'note', message: note.trim(), created_by: session.user.id });
    if (error) return setErr(error.message);
    setNote(''); setErr(''); onChange();
  }
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <Panel title="Timeline" icon={Clock}>
        <div className="mb-4 flex gap-2"><input value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} placeholder="Add a note…" aria-label="Add a note" className="h-10 flex-1 rounded-xl border border-line bg-input px-3 text-sm" /><Button size="sm" onClick={addNote}><Plus className="h-4 w-4" /> Note</Button></div>
        {err ? <div className="mb-3"><Notice tone="danger">{err}</Notice></div> : null}
        {acts.length === 0 ? <p className="text-sm text-muted">No events.</p> : <ul className="space-y-3">{acts.map((a) => <li key={a.id} className="border-l-2 border-line pl-3 text-sm"><p>{a.message}</p><p className="text-xs text-muted">{a.kind} · {dateTime(a.created_at)}</p></li>)}</ul>}
      </Panel>
      <div className="space-y-4">
        <Panel title={`Letters (${letters.length})`} icon={FileText}>
          {letters.length === 0 ? <p className="text-sm text-muted">No letters drafted.</p> : letters.map((l) => (
            <details key={l.id} className="border-b border-line py-2.5 last:border-0"><summary className="cursor-pointer text-sm font-semibold">{l.subject} <Badge className="ml-1">{l.kind}</Badge></summary><p className="mt-2 whitespace-pre-wrap rounded-xl bg-card-alt p-3 text-sm">{l.body}</p></details>))}
        </Panel>
        <Panel title={`Photo evidence (${ev.length})`} icon={Camera} note="Photos sit in each company's private storage, so they are counted here but not displayed.">
          {ev.length === 0 ? <p className="text-sm text-muted">No photos.</p> : <ul className="text-sm">{ev.map((e) => <li key={e.id} className="py-1">{e.caption || 'Photo'} <span className="text-xs text-muted">· {dateTime(e.created_at)}</span></li>)}</ul>}
        </Panel>
      </div>
    </div>
  );
}

export default function AdminCaseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { session } = useAuth();
  const { reload } = useAdminData();
  const [version, setVersion] = useState(0);
  const [msg, setMsg] = useState('');
  const [pay, setPay] = useState({ amount: '', date: todayISO(), payer: '' });
  const today = todayISO();
  const refresh = async () => { await reload(); setVersion((v) => v + 1); };
  return (
    <WithData>{(d) => {
      const c = d.cases.find((x) => x.id === id);
      if (!c) return <Empty title="Case not found" />;
      const org = d.orgRows.find((o) => o.id === c.organization_id);
      const creator = d.users.find((u) => u.user_id === c.created_by);
      const pays = d.payments.filter((p) => p.case_id === c.id);
      const dl = dueLabel(daysLeft(c, today));
      const run = async (p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; if (error) setMsg(error.message); else { setMsg(''); await refresh(); } };
      const addPay = async () => {
        const amount = Number(pay.amount);
        if (!(amount > 0)) return setMsg('Enter a payment amount above zero.');
        await run(supabase().from('case_payments').insert({ case_id: c.id, organization_id: c.organization_id, amount, currency: c.currency, received_on: pay.date, payer: pay.payer.trim() || null, created_by: session?.user.id }));
        setPay({ amount: '', date: todayISO(), payer: '' });
      };
      const del = async () => {
        if (!confirm(`Delete ${c.reference} and everything attached to it? This cannot be undone.`)) return;
        const { error } = await supabase().from('cases').delete().eq('id', c.id);
        if (error) return setMsg(error.message);
        await reload(); router.push('/admin/cases');
      };
      const rows: [string, React.ReactNode][] = [
        ['Company', org ? <Link key="o" className="font-semibold text-primary hover:underline" href={`/admin/organizations/${org.id}`}>{org.name}</Link> : '—'],
        ['Created by', creator ? <Link key="u" className="font-semibold text-primary hover:underline" href={`/admin/users/${creator.user_id}`}>{creator.full_name ?? creator.email}</Link> : '—'],
        ['Customer', c.customer_name ?? '—'], ['Carrier', c.carrier_name ?? '—'], ['Transport document', c.transport_doc ?? '—'],
        ['Delivery date', day(c.delivery_date)], ['Weight', c.weight_kg ? `${c.weight_kg} kg` : '—'], ['Packages', c.packages ?? '—'],
        ['Cargo value', money(c.cargo_value, c.currency)], ['Claimed', money(c.claimed_amount, c.currency)], ['Recovered', money(c.recovered_amount, c.currency)], ['Created', dateTime(c.created_at)],
      ];
      return (
        <>
          <Back href="/admin/cases" label="All cases" />
          <AdminHeader title={c.title} sub={`${c.reference} · ${REGIME_LABEL[c.convention]} · ${TYPE_LABEL[c.claim_type]}`} right={<>
            <Select aria-label="Status" value={c.status} onChange={(e) => run(supabase().from('cases').update({ status: e.target.value as CaseStatus }).eq('id', c.id))}>{STATUS_ORDER.map((x) => <option key={x} value={x}>{STATUS_META[x].label}</option>)}</Select>
            <Link href={`/admin/cases/${c.id}/edit`} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-semibold hover:bg-card-alt"><Pencil className="h-4 w-4" aria-hidden /> Edit</Link>
            <button onClick={del} className="inline-flex h-11 items-center gap-2 rounded-xl bg-danger-soft px-4 text-sm font-semibold text-danger hover:brightness-95"><Trash2 className="h-4 w-4" aria-hidden /> Delete</button>
          </>} />
          {msg ? <div className="mb-4"><Notice tone="danger">{msg}</Notice></div> : null}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi icon={Timer} label="Notice deadline" value={day(c.notice_deadline)} tone="danger" />
            <Kpi icon={Clock} label="Time bar" value={day(c.time_bar_date)} sub={dl.text} tone="warning" />
            <Kpi icon={Scale} label="Liability limit" value={c.limit_amount !== null ? money(c.limit_amount, c.currency) : c.limit_sdr !== null ? `${c.limit_sdr} SDR` : '—'} tone="violet" />
            <Kpi icon={Banknote} label="Outstanding" value={money(Math.max(0, Number(c.claimed_amount ?? 0) - Number(c.recovered_amount ?? 0)), c.currency)} sub={`${pays.length} payments`} tone="success" />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Panel title="Details" className="lg:col-span-2">
              <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-xs font-bold uppercase text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
              {c.notes ? <p className="mt-4 whitespace-pre-wrap rounded-xl bg-card-alt p-3 text-sm">{c.notes}</p> : null}
            </Panel>
            <Panel title="Payments" icon={Banknote}>
              <div className="grid grid-cols-2 gap-2">
                <Field label={`Amount (${c.currency})`} type="number" min="0" step="0.01" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
                <Field label="Received" type="date" value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value })} />
                <Field className="col-span-2" label="Payer" value={pay.payer} onChange={(e) => setPay({ ...pay, payer: e.target.value })} />
              </div>
              <Button size="sm" className="mt-2 w-full" onClick={addPay}><Plus className="h-4 w-4" /> Add payment</Button>
              {pays.length === 0 ? <p className="mt-3 text-sm text-muted">None recorded.</p> : <ul className="mt-3 divide-y divide-line text-sm">{pays.map((p) => <li key={p.id} className="flex items-center justify-between gap-2 py-2"><span><b>{money(p.amount, p.currency)}</b><span className="block text-xs text-muted">{day(p.received_on)}{p.payer ? ` · ${p.payer}` : ''}</span></span><button aria-label="Remove payment" className="rounded-lg p-2 text-danger hover:bg-danger-soft" onClick={() => confirm('Remove this payment?') && run(supabase().from('case_payments').delete().eq('id', p.id))}><Trash2 className="h-4 w-4" /></button></li>)}</ul>}
            </Panel>
          </div>
          <Extras id={c.id} orgId={c.organization_id} version={version} onChange={refresh} />
          <p className="mt-6 text-xs text-muted">Super admin changes are logged in the case timeline.</p>
        </>
      );
    }}</WithData>
  );
}
