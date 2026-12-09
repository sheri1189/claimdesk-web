'use client';
import clsx from 'clsx';
import { Activity, BarChart3, Briefcase, Building2, ExternalLink, FileBarChart, Globe, LayoutDashboard, LogOut, ShieldCheck, Users, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/admin/kit';
import { Empty, Logo, Spinner, ThemeToggle } from '@/components/ui';
import { AdminDataProvider } from '@/lib/admin/data';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';

const groups = [
  { title: 'Platform', items: [{ href: '/admin', label: 'Overview', icon: LayoutDashboard }] },
  { title: 'Directory', items: [
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/organizations', label: 'Companies', icon: Building2 },
    { href: '/admin/cases', label: 'Cases', icon: Briefcase },
    { href: '/admin/payments', label: 'Payments', icon: Wallet },
  ] },
  { title: 'Insights', items: [
    { href: '/admin/reports', label: 'Reports', icon: FileBarChart },
    { href: '/admin/analytics', label: 'Website analytics', icon: BarChart3 },
    { href: '/admin/activity', label: 'Activity log', icon: Activity },
  ] },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const signOut = async () => { await supabase().auth.signOut(); window.location.href = '/admin/login'; };
  const router = useRouter();
  const path = usePathname();
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!session) { router.replace('/admin/login'); return; }
    supabase().rpc('is_platform_admin').then(({ data }: { data: unknown }) => setOk(data === true));
  }, [loading, session, router]);

  if (loading || (session && ok === null)) return <Spinner />;
  if (!session) return <Spinner label="Redirecting…" />;
  if (!ok) return (
    <div className="mx-auto max-w-md p-10 text-center">
      <ShieldCheck className="mx-auto h-10 w-10 text-danger" aria-hidden />
      <Empty title="Not authorised" text="This area is only for the ClaimDesk super admin." />
      <button onClick={signOut} className="font-semibold text-primary">Sign out</button>
    </div>
  );

  const active = (h: string) => (h === '/admin' ? path === '/admin' : path.startsWith(h));
  const flat = groups.flatMap((g) => g.items);
  return (
    <AdminDataProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
        <aside className="hidden border-r border-line bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:p-5">
          <div className="flex items-center justify-between"><Link href="/admin"><Logo /></Link></div>
          <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-violet-soft px-2.5 py-1 text-xs font-bold text-violet"><ShieldCheck className="h-3.5 w-3.5" aria-hidden /> SUPER ADMIN</span>
          <nav className="mt-6 flex-1 space-y-5 overflow-y-auto" aria-label="Admin">
            {groups.map((g) => (
              <div key={g.title}>
                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-widest text-faint">{g.title}</p>
                {g.items.map((n) => (
                  <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}
                    className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold', active(n.href) ? 'bg-primary-soft text-primary' : 'text-soft hover:bg-card-alt')}>
                    <n.icon className="h-5 w-5" aria-hidden /> {n.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <Link href="/" target="_blank" className="mb-3 flex items-center gap-2 px-3 text-sm font-semibold text-muted hover:text-primary"><Globe className="h-4 w-4" aria-hidden /> View public site <ExternalLink className="h-3.5 w-3.5" aria-hidden /></Link>
          <div className="flex items-center gap-2 border-t border-line pt-4">
            <Avatar email={session.user.email} name={session.user.user_metadata?.full_name as string | undefined} />
            <p className="min-w-0 flex-1 truncate text-xs font-semibold text-soft">{session.user.email}</p>
            <ThemeToggle />
            <button onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-muted hover:bg-card-alt"><LogOut className="h-5 w-5" /></button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur lg:hidden">
            <div className="flex h-14 items-center justify-between px-4"><Logo /><div className="flex items-center"><ThemeToggle /><button onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-muted"><LogOut className="h-5 w-5" /></button></div></div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Admin">
              {flat.map((n) => (
                <Link key={n.href} href={n.href} className={clsx('flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold', active(n.href) ? 'bg-primary text-white' : 'bg-card-alt text-soft')}>
                  <n.icon className="h-4 w-4" aria-hidden /> {n.label}
                </Link>
              ))}
            </nav>
          </header>
          <main className="mx-auto w-full max-w-7xl p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </AdminDataProvider>
  );
}
