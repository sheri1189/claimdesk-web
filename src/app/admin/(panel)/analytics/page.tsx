'use client';
import { BarChart3, Download, Eye, MousePointerClick, Percent, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { AdminHeader, BarList, Kpi, Panel, RangeTabs, WithData } from '@/components/admin/kit';
import { Area2, Donut } from '@/components/charts';
import { countSeries, makeBuckets, pct } from '@/lib/admin/calc';

export default function Analytics() {
  const [range, setRange] = useState(30);
  const b = makeBuckets(range);
  const since = Date.now() - range * 86400000;
  return (
    <>
      <AdminHeader title="Website analytics" icon={BarChart3} sub="Privacy-friendly: no cookies, no IP addresses, Do Not Track respected." right={<RangeTabs value={range} onChange={setRange} />} />
      <WithData>{(d) => {
        const ev = d.site.filter((e) => new Date(e.created_at).getTime() >= since);
        const views = ev.filter((e) => e.kind === 'page_view');
        const and = ev.filter((e) => e.kind === 'download_android');
        const ios = ev.filter((e) => e.kind === 'download_ios');
        const dls = and.length + ios.length;
        const newUsers = d.users.filter((u) => new Date(u.created_at).getTime() >= since).length;
        const v = countSeries(b, views.map((e) => e.created_at));
        const a = countSeries(b, and.map((e) => e.created_at));
        const i = countSeries(b, ios.map((e) => e.created_at));
        const top = (arr: typeof ev, key: (e: (typeof ev)[number]) => string) => {
          const m = new Map<string, number>();
          arr.forEach((e) => m.set(key(e), (m.get(key(e)) ?? 0) + 1));
          return [...m].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([label, value]) => ({ label, value }));
        };
        const funnel = [{ label: 'Page views', value: views.length }, { label: 'Download clicks', value: dls }, { label: 'New accounts (in the app)', value: newUsers }];
        return (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <Kpi icon={Eye} label="Page views" value={views.length} />
              <Kpi icon={Download} label="Android clicks" value={and.length} tone="success" />
              <Kpi icon={Download} label="iOS clicks" value={ios.length} tone="violet" />
              <Kpi icon={Percent} label="Download rate" value={`${pct(dls, views.length)}%`} sub="clicks per page view" tone="warning" />
              <Kpi icon={UserPlus} label="New accounts" value={newUsers} sub="in the same range" tone="accent" />
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <Panel title="Views and downloads" icon={MousePointerClick} className="lg:col-span-2">
                <Area2 data={b.labels.map((l, k) => ({ d: l, Views: v[k], Android: a[k], iOS: i[k] }))} xKey="d" series={[{ key: 'Views', name: 'Views', color: 'var(--primary)' }, { key: 'Android', name: 'Android', color: 'var(--success)' }, { key: 'iOS', name: 'iOS', color: 'var(--violet)' }]} height={280} />
              </Panel>
              <Panel title="Downloads by platform">{dls === 0 ? <p className="py-10 text-center text-sm text-muted">No download clicks yet.</p> : <Donut data={[{ name: 'Android', value: and.length }, { name: 'iOS', value: ios.length }]} />}</Panel>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <Panel title="Top pages"><BarList items={top(views, (e) => e.path || '/')} /></Panel>
              <Panel title="Top referrers" note="“Direct” means no referring site was sent."><BarList items={top(views, (e) => e.referrer || 'Direct')} color="var(--accent)" /></Panel>
              <Panel title="Conversion funnel" note="A click is a button press, not a confirmed install. Accounts are created inside the app and cannot be matched to a single visit.">
                <BarList items={funnel} color="var(--violet)" />
              </Panel>
            </div>
            <p className="mt-6 text-xs text-muted">Until the APK or App Store link is set in the environment, the download buttons show “Coming soon” and are not counted.</p>
          </>
        );
      }}</WithData>
    </>
  );
}
