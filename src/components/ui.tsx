'use client';

import clsx from 'clsx';
import { Loader2, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Tone } from '@/lib/format';
import { buttonClass } from '@/lib/button';
export { buttonClass };

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(11,19,36,0.04)]', className)} {...rest}>
      {children}
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
};

export function Button({ variant, size, loading, className, children, disabled, ...rest }: BtnProps) {
  return (
    <button className={clsx(buttonClass(variant, size), className)} disabled={disabled || loading} {...rest}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

const TONES: Record<Tone, string> = {
  primary: 'bg-primary-soft text-primary',
  violet: 'bg-violet-soft text-violet',
  accent: 'bg-accent-soft text-accent',
  warning: 'bg-warning-soft text-warning',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  muted: 'bg-card-alt text-muted border border-line',
};

export function Badge({ tone = 'muted', children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', TONES[tone], className)}>{children}</span>;
}

const field =
  'w-full rounded-xl border border-line bg-input px-3.5 text-sm text-text placeholder:text-faint focus:border-primary focus:outline-2 focus:outline-primary/30';

export function Field({ label, hint, error, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  return (
    <label className={clsx('block', className)}>
      <span className="mb-1.5 block text-sm font-semibold text-soft">{label}</span>
      <input className={clsx(field, 'h-11')} {...rest} />
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
      {error ? <span className="mt-1 block text-xs text-danger">{error}</span> : null}
    </label>
  );
}

export function TextArea({ label, className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className={clsx('block', className)}>
      <span className="mb-1.5 block text-sm font-semibold text-soft">{label}</span>
      <textarea className={clsx(field, 'min-h-24 py-3')} {...rest} />
    </label>
  );
}

export function Select({ label, className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className={clsx('block', className)}>
      {label ? <span className="mb-1.5 block text-sm font-semibold text-soft">{label}</span> : null}
      <select className={clsx(field, 'h-11 pr-8')} {...rest}>
        {children}
      </select>
    </label>
  );
}

export function Notice({ tone = 'primary', children }: { tone?: 'primary' | 'warning' | 'danger' | 'success'; children: React.ReactNode }) {
  return <div role={tone === 'danger' ? 'alert' : 'status'} className={clsx('rounded-xl px-4 py-3 text-sm', TONES[tone])}>{children}</div>;
}

export function Stat({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: 'success' | 'danger' | 'warning' | 'primary' }) {
  const color = tone ? { success: 'text-success', danger: 'text-danger', warning: 'text-warning', primary: 'text-primary' }[tone] : 'text-text';
  return (
    <Card>
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className={clsx('mt-1.5 text-3xl font-extrabold tracking-tight', color)}>{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </Card>
  );
}

export function PageHeader({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {sub ? <p className="mt-1 text-sm text-muted">{sub}</p> : null}
      </div>
      {right}
    </div>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> {label}
    </div>
  );
}

export function Empty({ title, text }: { title: string; text?: string }) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="font-bold">{title}</p>
      {text ? <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p> : null}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-card">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.getAttribute('data-theme') === 'dark'), []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
    try { localStorage.setItem('claimdesk.theme', next ? 'dark' : 'light'); } catch {}
  }
  return (
    <button onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className={clsx('inline-flex h-10 w-10 items-center justify-center rounded-xl text-soft hover:bg-card-alt', className)}>
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5 font-extrabold tracking-tight', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
      <span className={light ? 'text-white' : 'text-text'}>Claim<span className={light ? 'text-[#5eead4]' : 'text-primary'}>Desk</span></span>
    </span>
  );
}
