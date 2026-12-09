'use client';

import { Eye, EyeOff, LogIn, Mail, Lock } from 'lucide-react';
import { useState } from 'react';
import { Button, Notice } from '@/components/ui';
import { isConfigured, supabase } from '@/lib/supabase/client';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const db = supabase();
    const { error: err } = await db.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setError(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message === 'Email not confirmed' ? 'This email is not confirmed yet.' : err.message);
      setBusy(false);
      return;
    }
    const { data: isAdmin } = await db.rpc('is_platform_admin');
    if (isAdmin !== true) {
      await db.auth.signOut();
      setError('This account is not a ClaimDesk super admin.');
      setBusy(false);
      return;
    }
    window.location.href = '/admin';
  }

  const input = 'h-12 w-full rounded-xl border border-line bg-input pl-11 pr-11 text-sm text-text placeholder:text-faint focus:border-primary focus:outline-2 focus:outline-primary/30';
  return (
    <form onSubmit={submit} className="space-y-5" aria-label="Super admin sign in">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Super admin sign in</h1>
        <p className="mt-1.5 text-muted">Only the platform owner can enter.</p>
      </div>
      {!isConfigured ? <Notice tone="warning">Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.</Notice> : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-soft">Email</span>
        <span className="relative block"><Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-muted" aria-hidden />
          <input className={input} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin email" /></span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-soft">Password</span>
        <span className="relative block"><Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-muted" aria-hidden />
          <input className={input} type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-3 text-muted hover:text-text">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></span>
      </label>
      <Button type="submit" size="lg" className="w-full" loading={busy}><LogIn className="h-5 w-5" aria-hidden /> Sign in</Button>
    </form>
  );
}
