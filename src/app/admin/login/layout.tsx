import type { Metadata } from 'next';
import Link from 'next/link';
import { Activity, BarChart3, Lock, ShieldCheck, Users } from 'lucide-react';
import { Logo, ThemeToggle } from '@/components/ui';

export const metadata: Metadata = { title: 'Super admin sign in', robots: { index: false, follow: false } };

export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="hero-gradient relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
        <div className="grid-fade absolute inset-0" aria-hidden />
        <Link href="/" className="relative"><Logo light /></Link>
        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold tracking-wide"><ShieldCheck className="h-4 w-4" aria-hidden /> SUPER ADMIN CONSOLE</span>
          <h2 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight">The whole platform, in one view.</h2>
          <ul className="mt-6 space-y-3 text-white/85">
            <li className="flex items-center gap-3"><Users className="h-5 w-5 text-[#5eead4]" aria-hidden /> Every user and company</li>
            <li className="flex items-center gap-3"><Activity className="h-5 w-5 text-[#5eead4]" aria-hidden /> Every claim, payment and event</li>
            <li className="flex items-center gap-3"><BarChart3 className="h-5 w-5 text-[#5eead4]" aria-hidden /> Reports, trends and website analytics</li>
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-white/60"><Lock className="h-3.5 w-3.5" aria-hidden /> Restricted area. Access is checked by the database.</p>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-5 lg:justify-end"><Link href="/" className="lg:hidden"><Logo /></Link><ThemeToggle /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 pb-16">{children}</div>
      </div>
    </div>
  );
}
