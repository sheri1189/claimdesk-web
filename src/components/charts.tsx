'use client';

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS } from '@/lib/format';

const axis = { stroke: 'var(--faint)', fontSize: 12, tickLine: false, axisLine: false } as const;
const tip = {
  contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)', fontSize: 13 },
  itemStyle: { color: 'var(--text)' },
  labelStyle: { color: 'var(--muted)' },
} as const;

export function Donut({ data, height = 240 }: { data: { name: string; value: number }[]; height?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p className="py-16 text-center text-sm text-muted">No data yet</p>;
  return (
    <div style={{ height }} role="img" aria-label="Donut chart">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="85%" paddingAngle={2} stroke="none">
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip {...tip} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: 'var(--muted)' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Bars({ data, xKey, yKey, height = 240, color = 'var(--primary)', format }: { data: Record<string, string | number>[]; xKey: string; yKey: string; height?: number; color?: string; format?: (v: number) => string }) {
  return (
    <div style={{ height }} role="img" aria-label="Bar chart">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey={xKey} {...axis} />
          <YAxis {...axis} tickFormatter={format} allowDecimals={false} />
          <Tooltip {...tip} cursor={{ fill: 'var(--card-alt)' }} formatter={(v) => (format ? format(Number(v)) : String(v))} />
          <Bar dataKey={yKey} fill={color} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Area2({ data, xKey, series, height = 240 }: { data: Record<string, string | number>[]; xKey: string; series: { key: string; name: string; color: string }[]; height?: number }) {
  return (
    <div style={{ height }} role="img" aria-label="Area chart">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey={xKey} {...axis} minTickGap={24} />
          <YAxis {...axis} allowDecimals={false} />
          <Tooltip {...tip} />
          {series.map((s) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5} fill={`url(#g-${s.key})`} />
          ))}
          {series.length > 1 ? <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: 'var(--muted)' }} /> : null}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
