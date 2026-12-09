'use client';
import { AlertTriangle, Banknote, Briefcase, Building2, Eye, LayoutDashboard, Percent, TrendingUp, UserCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AdminHeader, Avatar, BarList, Kpi, Panel, RangeTabs, WithData } from '@/components/admin/kit';
import { Area2, Bars, Donut } from '@/components/charts';
import { Badge } from '@/components/ui';
import { countSeries, groupCount, makeBuckets, pct, sumSeries, totalsByCurrency } from '@/lib/admin/calc';
import type { AdminData } from '@/lib/admin/data';
import { daysLeft, dueLabel } from '@/lib/cases';
import { CLOSED, REGIME_LABEL, STATUS_META, TYPE_LABEL, dateTime, money } from '@/lib/format';
import { todayISO } from '@/lib/rules';

function Body({ d, range }: { d: AdminData; range: number }) {
  const b = useMemo(() => makeBuckets(range), [range]);
  const since = Date.now() - range * 86400000;
  const orgName = (id: string) => d.orgRows.find((o) => o.id === id)?.name ?? '—';
  const today = todayISO();

  const newUsers = d.users.filter((u) => new Date(u.created_at).getTime() >= since).length;
  const activeUsers = d.users.filter((u) => u.last_sign_in_at && new Date(u.last_sign_in_at).getTime() >= since).length;
  const newCases = d.cases.filter((c) => new Date(c.created_at).getTime() >= since).length;
  const open = d.cases.filter((c) => !CLOSED.has(c.status));
  const totals = totalsByCurrency(d.cases);
  const main = totals[0];
  const views = d.site.filter((e) => e.kind === 'page_view' && new Date(e.created_at).getTime() >= since).length;
  const dl = d.site.filter((e) => e.kind.startsWith('download_') && new Date(e.created_at).getTime() >= since).length;

  const growth = b.labels.map((l, i) => ({
    d: l,
    Signups: countSeries(b, d.users.map((u) => u.created_at))[i],
    Cases: countSeries(b, d.cases.map((c) => c.created_at))[i],
  }));
  const recSeries = sumSeries(b, d.payments.filter((p) => p.currency === main?.currency), (p) => p.received_on, (p) => Number(p.amount));
  const recovered = b.labels.map((l, i) => ({ d: l, v: recSeries[i] }));

  const risk = open.map((c) => ({ c, n: daysLeft(c, today) })).filter((x) => x.n !== null) as { c: (typeof open)[number]; n: number }[];
  const pipeline = [
    { b: 'Overdue', n: risk.filter((x) => x.n < 0).length },
    { b: '≤7d', n: risk.filter((x) => x.n >= 0 && x.n <= 7).length },
    { b: '8–30d', n: risk.filter((x) => x.n > 7 && x.n <= 30).length },
    { b: '31–90d', n: risk.filter((x) => x.n > 30 && x.n <= 90).length },
    { b: '90d+', n: risk.filter((x) => x.n > 90).length },
  ];
  const urgent = risk.filter((x) => x.n <= 7).sort((a, z) => a.n - z.n).slice(0, 6);

  const topOrgs = d.orgs.filter((o) => o.base_currency === main?.currency).sort((a, z) => z.claimed - a.claimed).slice(0, 6);
  const carriers = groupCount(d.cases.filter((c) => c.carrier_name), (c) => c.carrier_name!.trim()).slice(0, 6);
  const dailyViews = countSeries(b, d.site.filter((e) => e.kind === 'page_view').map((e) => e.created_at));
  const dailyDl = countSeries(b, d.site.filter((e) => e.kind.startsWith('download_')).map((e) => e.created_at));
  const site = b.labels.map((l, i) => ({ d: l, Views: dailyViews[i], 'Download clicks': dailyDl[i] }));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Users} label="Users" value={d.users.length} sub={`+${newUsers} in range`} />
        <Kpi icon={UserCheck} label="Active users" value={activeUsers} sub={`signed in within range · ${pct(activeUsers, d.users.length)}% of users`} tone="success" />
        <Kpi icon={Building2} label="Companies" value={d.orgs.length} sub={`${d.orgs.filter((o) => o.cases > 0).length} with at least one case`} tone="violet" />
        <Kpi icon={Briefcase} label="Cases" value={d.cases.length} sub={`${open.length} open · +${newCases} in range`} tone="accent" />
        <Kpi icon={Banknote} label={main ? `${main.currency} claimed` : 'Claimed'} value={main ? money(main.claimed, main.currency, true) : '—'} sub={main ? `${money(main.outstandingActive, main.currency, true)} still open` : 'No claims yet'} tone="warning" />
        <Kpi icon={Percent} label="Recovery rate" value={main ? `${pct(main.recovered, main.claimed)}%` : '—'} sub={main ? `${money(main.recovered, main.currency, true)} recovered` : undefined} tone="success" />
        <Kpi icon={AlertTriangle} label="Due in 7 days" value={risk.filter((x) => x.n <= 7).length} sub={`${risk.filter((x) => x.n < 0).length} overdue`} tone="danger" />
        <Kpi icon={Eye} label="Site views" value={views} sub={`${dl} download clicks in range`} />
      </div>

      {totals.length > 1 ? <p className="mt-3 text-xs text-muted">Money cards show {main?.currency}, the largest currency. Other currencies: {totals.slice(1).map((t) => `${t.currency} ${money(t.claimed, t.currency, true)}`).join(' · ')}. Currencies are never added together.</p> : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel title="Growth" icon={TrendingUp} className="lg:col-span-2" right={<span className="text-xs text-muted">new signups and cases</span>}>
          <Area2 data={growth} xKey="d" series={[{ key: 'Signups', name: 'Signups', color: 'var(--primary)' }, { key: 'Cases', name: 'Cases', color: 'var(--accent)' }]} height={260} />
        </Panel>
        <Panel title="Deadline risk" icon={AlertTriangle} note="Open cases by time left to their nearest deadline, all companies.">
          <Bars data={pipeline} xKey="b" yKey="n" height={260} color="var(--warning)" />
        </Panel>
        <Panel title={`Recovered${main ? ` (${main.currency})` : ''}`} icon={Banknote} className="lg:col-span-2">
          {main ? <Bars data={recovered} xKey="d" yKey="v" height={240} color="var(--success)" format={(n) => money(n, main.currency, true)} /> : <p className="py-10 text-center text-sm text-muted">No payments yet.</p>}
        </Panel>
        <Panel title="Needs attention" icon={AlertTriangle} right={<Link href="/admin/cases" className="text-sm font-semibold text-primary">All cases</Link>}>
          {urgent.length === 0 ? <p className="py-6 text-center text-sm text-muted">Nothing due in the next 7 days.</p> : (
            <ul className="divide-y divide-line">
              {urgent.map(({ c, n }) => (
                <li key={c.id}><Link href={`/admin/cases/${c.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:opacity-80">
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{c.title}</span><span className="text-xs text-muted">{orgName(c.organization_id)}</span></span>
                  <Badge tone={dueLabel(n).tone}>{dueLabel(n).text}</Badge></Link></li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel title="Cases by status"><Donut data={groupCount(d.cases, (c) => STATUS_META[c.status].label)} /></Panel>
        <Panel title="Cases by regime"><Donut data={groupCount(d.cases, (c) => REGIME_LABEL[c.convention])} /></Panel>
        <Panel title="Cases by claim type"><Donut data={groupCount(d.cases, (c) => TYPE_LABEL[c.claim_type])} /></Panel>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel title="Top companies" icon={Building2} note={main ? `By amount claimed in ${main.currency}.` : undefined}>
          <BarList items={topOrgs.map((o) => ({ label: o.name, value: o.claimed, sub: `${o.cases} cases · ${pct(o.recovered, o.claimed)}% recovered`, href: `/admin/organizations/${o.organization_id}` }))} format={(n) => money(n, main?.currency, true)} />
        </Panel>
        <Panel title="Most-claimed carriers" icon={Briefcase} note="Grouped by the carrier name users typed.">
          <BarList items={carriers.map((c) => ({ label: c.name, value: c.value, sub: `${c.value === 1 ? 'case' : 'cases'}` }))} color="var(--violet)" />
        </Panel>
        <Panel title="Website, last range" icon={Eye} right={<Link href="/admin/analytics" className="text-sm font-semibold text-primary">Details</Link>}>
          <Area2 data={site} xKey="d" series={[{ key: 'Views', name: 'Views', color: 'var(--primary)' }, { key: 'Download clicks', name: 'Download clicks', color: 'var(--accent)' }]} height={200} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Newest users" icon={Users} right={<Link href="/admin/users" className="text-sm font-semibold text-primary">All users</Link>}>
          <ul className="divide-y divide-line">
            {d.users.slice().sort((a, z) => z.created_at.localeCompare(a.created_at)).slice(0, 6).map((u) => (
              <li key={u.user_id}><Link href={`/admin/users/${u.user_id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                <Avatar name={u.full_name} email={u.email} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{u.full_name ?? u.email}</span><span className="text-xs text-muted">{u.organizations ?? 'No company yet'}</span></span>
                <span className="text-xs text-muted">{dateTime(u.created_at)}</span></Link></li>
            ))}
          </ul>
        </Panel>
        <Panel title="Latest activity" icon={LayoutDashboard} right={<Link href="/admin/activity" className="text-sm font-semibold text-primary">Activity log</Link>}>
          <ul className="divide-y divide-line">
            {d.activity.slice(0, 6).map((a) => (
              <li key={a.id} className="py-2.5 text-sm"><Badge className="mr-2">{a.kind}</Badge>{a.message}<p className="mt-0.5 text-xs text-muted">{orgName(a.organization_id)} · {dateTime(a.created_at)}</p></li>
            ))}
            {d.activity.length === 0 ? <li className="py-6 text-center text-sm text-muted">No activity yet.</li> : null}
          </ul>
        </Panel>
      </div>
    </>
  );
}

export default function AdminOverview() {
  const [range, setRange] = useState(30);
  return (
    <>
      <AdminHeader title="Platform overview" icon={LayoutDashboard} sub="Everything across all companies. Read-only." right={<RangeTabs value={range} onChange={setRange} />} />
      <WithData>{(d) => <Body d={d} range={range} />}</WithData>
    </>
  );
}
