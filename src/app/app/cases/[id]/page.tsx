'use client';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, Empty, Field, Notice, PageHeader, Select, Spinner, TextArea } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { calculateClaim, caseToInput } from '@/lib/cases';
import { REGIME_LABEL, STATUS_META, STATUS_ORDER, TYPE_LABEL, dateTime, day, money } from '@/lib/format';
import { todayISO } from '@/lib/rules';
import { supabase } from '@/lib/supabase/client';
import type { Activity, CaseStatus, ClaimCase, Letter, Payment } from '@/lib/types';

interface Evidence { id: string; storage_path: string; caption: string | null; url?: string }

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { organization: org, session, role } = useAuth();
  const [c, setC] = useState<ClaimCase | null | undefined>(undefined);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [note, setNote] = useState('');
  const [pay, setPay] = useState({ amount: '', date: todayISO(), payer: '', ref: '' });
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const db = supabase();
    const [a, p, ac, l, ev] = await Promise.all([
      db.from('cases').select('*').eq('id', id).maybeSingle(),
      db.from('case_payments').select('*').eq('case_id', id).order('received_on', { ascending: false }),
      db.from('case_activity').select('*').eq('case_id', id).order('created_at', { ascending: false }),
      db.from('case_letters').select('*').eq('case_id', id).order('created_at', { ascending: false }),
      db.from('case_evidence').select('*').eq('case_id', id).order('created_at', { ascending: false }),
    ]);
    setC((a.data as ClaimCase | null) ?? null);
    setPayments((p.data ?? []) as Payment[]);
    setActivity((ac.data ?? []) as Activity[]);
    setLetters((l.data ?? []) as Letter[]);
    const rows = (ev.data ?? []) as Evidence[];
    if (rows.length) {
      const { data: signed } = await db.storage.from('case-evidence').createSignedUrls(rows.map((r) => r.storage_path), 3600);
      setEvidence(rows.map((r, i) => ({ ...r, url: signed?.[i]?.signedUrl })));
    } else setEvidence([]);
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const result = useMemo(() => (c ? calculateClaim(caseToInput(c, org?.sdr_rate ?? null)) : null), [c, org]);
  if (c === undefined) return <Spinner />;
  if (c === null || !org || !session) return <Empty title="Case not found" text="It may have been deleted, or belongs to another company." />;

  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; if (error) setErr(error.message); else { setErr(''); await load(); } };
  const setStatus = (s: CaseStatus) => run(supabase().from('cases').update({ status: s }).eq('id', c.id));
  const addNote = async () => { if (!note.trim()) return; await run(supabase().from('case_activity').insert({ case_id: c.id, organization_id: org.id, kind: 'note', message: note.trim(), created_by: session.user.id })); setNote(''); };
  const addPay = async () => {
    const amount = Number(pay.amount);
    if (!(amount > 0)) return setErr('Enter a payment amount above zero.');
    await run(supabase().from('case_payments').insert({ case_id: c.id, organization_id: org.id, amount, currency: c.currency, received_on: pay.date, payer: pay.payer.trim() || null, reference: pay.ref.trim() || null, created_by: session.user.id }));
    setPay({ amount: '', date: todayISO(), payer: '', ref: '' });
  };
  const del = async () => {
    if (!confirm('Delete this case and everything attached to it? This cannot be undone.')) return;
    const { error } = await supabase().from('cases').delete().eq('id', c.id);
    if (error) setErr(error.message); else router.push('/app/cases');
  };
  const canDelete = role === 'owner' || role === 'admin';
  const outstanding = Math.max(0, Number(c.claimed_amount ?? 0) - Number(c.recovered_amount ?? 0));

  return (
    <>
      <PageHeader title={c.title} sub={`${c.reference} · ${REGIME_LABEL[c.convention]} · ${TYPE_LABEL[c.claim_type]}`}
        right={<Select aria-label="Status" value={c.status} onChange={(e) => setStatus(e.target.value as CaseStatus)}>{STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}</Select>} />
      {err && <div className="mb-4"><Notice tone="danger">{err}</Notice></div>}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 font-bold">Details</h2>
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {([['Customer', c.customer_name], ['Carrier', c.carrier_name], ['Document', c.transport_doc], ['Delivery date', day(c.delivery_date)], ['Claimed', money(c.claimed_amount, c.currency)], ['Recovered', money(c.recovered_amount, c.currency)], ['Outstanding', money(outstanding, c.currency)], ['Weight', c.weight_kg ? `${c.weight_kg} kg` : '—']] as [string, string | null][]).map(([k, v]) => (
                <div key={k}><dt className="text-xs font-bold uppercase text-muted">{k}</dt><dd className="font-semibold">{v || '—'}</dd></div>
              ))}
            </dl>
            {c.notes && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-card-alt p-3 text-sm">{c.notes}</p>}
          </Card>

          <Card>
            <h2 className="mb-3 font-bold">Photo evidence ({evidence.length})</h2>
            {evidence.length === 0 ? <p className="text-sm text-muted">No photos yet. Add them from the mobile app while the goods are in front of you.</p> : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {evidence.map((e) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <a key={e.id} href={e.url} target="_blank" rel="noreferrer">{e.url ? <img src={e.url} alt={e.caption ?? 'Evidence photo'} className="aspect-square w-full rounded-xl border border-line object-cover" /> : null}</a>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 font-bold">Payments</h2>
            <div className="grid gap-3 sm:grid-cols-5">
              <Field label={`Amount (${c.currency})`} type="number" min="0" step="0.01" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
              <Field label="Received" type="date" value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value })} />
              <Field label="Payer" value={pay.payer} onChange={(e) => setPay({ ...pay, payer: e.target.value })} />
              <Field label="Reference" value={pay.ref} onChange={(e) => setPay({ ...pay, ref: e.target.value })} />
              <Button className="self-end" onClick={addPay}>Add</Button>
            </div>
            <ul className="mt-4 divide-y divide-line text-sm">
              {payments.length === 0 && <li className="py-3 text-muted">No payments recorded.</li>}
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span><b>{money(p.amount, p.currency)}</b> <span className="text-muted">· {day(p.received_on)}{p.payer ? ` · ${p.payer}` : ''}{p.reference ? ` · ${p.reference}` : ''}</span></span>
                  <button className="text-xs font-semibold text-danger" onClick={() => run(supabase().from('case_payments').delete().eq('id', p.id))}>Remove</button>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="mb-3 font-bold">Letters ({letters.length})</h2>
            {letters.length === 0 ? <p className="text-sm text-muted">No letters yet. Draft notices and claim letters in the mobile app.</p> : letters.map((l) => (
              <details key={l.id} className="border-b border-line py-3 last:border-0">
                <summary className="cursor-pointer text-sm font-semibold">{l.subject} <Badge className="ml-2">{l.kind}</Badge></summary>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-card-alt p-3 text-sm">{l.body}</p>
              </details>
            ))}
          </Card>
        </div>

        <div className="space-y-6">
          {result && (
            <Card>
              <h2 className="mb-3 font-bold">Deadlines and limit</h2>
              {result.deadlines.map((d) => (
                <div key={d.kind} className="mb-3 rounded-xl bg-card-alt p-3">
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-muted">{d.kind === 'notice' ? 'Notice' : 'Time bar'}<Badge tone={d.date ? 'primary' : 'muted'}>{day(d.date)}</Badge></div>
                  <p className="mt-1 text-sm font-semibold">{d.label}</p><p className="text-xs text-muted">{d.rule}</p><p className="text-xs italic text-faint">{d.source}</p>
                </div>
              ))}
              <p className="text-sm"><b>Limit:</b> {result.limit.amount !== null ? money(result.limit.amount, result.limit.currency ?? c.currency) : result.limit.sdr !== null ? `${result.limit.sdr} SDR (enter SDR rate in Settings)` : '—'}</p>
              <p className="mt-1 text-xs text-muted">{result.limit.basis}</p>
              {result.warnings.map((w) => <p key={w} className="mt-2 text-xs text-warning">{w}</p>)}
            </Card>
          )}
          <Card>
            <h2 className="mb-3 font-bold">Timeline</h2>
            <TextArea label="Add a note" value={note} onChange={(e) => setNote(e.target.value)} />
            <Button className="mt-2" size="sm" onClick={addNote}>Save note</Button>
            <ul className="mt-4 space-y-3 text-sm">
              {activity.map((a) => (
                <li key={a.id} className="border-l-2 border-line pl-3"><p>{a.message}</p><p className="text-xs text-muted">{a.kind} · {dateTime(a.created_at)}</p></li>
              ))}
            </ul>
          </Card>
          {canDelete && <Button variant="danger" className="w-full" onClick={del}>Delete case</Button>}
        </div>
      </div>
    </>
  );
}
