'use client';
import clsx from 'clsx';
import { Briefcase, LayoutDashboard, LogOut, Settings, ShieldCheck, Users, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';
import { Logo, Spinner, ThemeToggle } from '@/components/ui';
import { Onboarding } from './Onboarding';

const nav = [
  { href: '/app', label: 'Overview', icon: LayoutDashboard },
  { href: '/app/cases', label: 'Cases', icon: Briefcase },
  { href: '/app/ledger', label: 'Ledger', icon: Wallet },
  { href: '/app/team', label: 'Team', icon: Users },
  { href: '/app/settings', label: 'Settings', icon: Settings },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const { loading, organization, profile, session, signOut } = useAuth();
  const path = usePathname();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    if (!session) return;
    supabase().rpc('is_platform_admin').then(({ data }: { data: unknown }) => setAdmin(data === true));
  }, [session]);

  if (loading) return <Spinner />;
  if (!organization) return <Onboarding />;

  const active = (h: string) => (h === '/app' ? path === '/app' : path.startsWith(h));
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="hidden border-r border-line bg-card lg:flex lg:flex-col lg:p-5">
        <Link href="/app"><Logo /></Link>
        <p className="mt-6 truncate text-xs font-bold uppercase tracking-wide text-muted">{organization.name}</p>
        <nav className="mt-3 flex flex-col gap-1" aria-label="Workspace">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}
              className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold', active(n.href) ? 'bg-primary-soft text-primary' : 'text-soft hover:bg-card-alt')}>
              <n.icon className="h-5 w-5" aria-hidden /> {n.label}
            </Link>
          ))}
          {admin && <Link href="/admin" className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-violet hover:bg-violet-soft"><ShieldCheck className="h-5 w-5" aria-hidden /> Admin panel</Link>}
        </nav>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-4">
          <div className="min-w-0"><p className="truncate text-sm font-bold">{profile?.full_name ?? 'You'}</p><p className="truncate text-xs text-muted">{profile?.email}</p></div>
          <ThemeToggle />
          <button onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-muted hover:bg-card-alt"><LogOut className="h-5 w-5" /></button>
        </div>
      </aside>
      <div className="min-w-0 pb-20 lg:pb-0">
        <header className="flex h-14 items-center justify-between border-b border-line bg-card px-4 lg:hidden"><Logo /><div className="flex items-center gap-1"><ThemeToggle /><button onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-muted"><LogOut className="h-5 w-5" /></button></div></header>
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card lg:hidden" aria-label="Workspace">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className={clsx('flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold', active(n.href) ? 'text-primary' : 'text-muted')}>
            <n.icon className="h-5 w-5" aria-hidden />{n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
