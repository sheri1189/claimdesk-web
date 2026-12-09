'use client';

import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase/client';
import type { Organization, Profile, Role } from './types';

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  organization: Organization | null;
  role: Role | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (s: Session | null) => {
    setSession(s);
    if (!s) {
      setProfile(null);
      setOrganization(null);
      setRole(null);
      setLoading(false);
      return;
    }
    const db = supabase();
    const { data: p } = await db.from('profiles').select('*').eq('id', s.user.id).maybeSingle();
    setProfile((p as Profile | null) ?? null);
    if (p?.organization_id) {
      const [{ data: o }, { data: r }] = await Promise.all([
        db.from('organizations').select('*').eq('id', p.organization_id).maybeSingle(),
        db.rpc('my_role', { p_org: p.organization_id }),
      ]);
      setOrganization((o as Organization | null) ?? null);
      setRole((r as Role | null) ?? null);
    } else {
      setOrganization(null);
      setRole(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const db = supabase();
    db.auth.getSession().then(({ data }: { data: { session: Session | null } }) => load(data.session));
    const { data: sub } = db.auth.onAuthStateChange((_e: AuthChangeEvent, s: Session | null) => {
      load(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      profile,
      organization,
      role,
      loading,
      refresh: async () => {
        const { data } = await supabase().auth.getSession();
        await load(data.session);
      },
      signOut: async () => {
        await supabase().auth.signOut();
        window.location.href = '/';
      },
    }),
    [session, profile, organization, role, loading, load],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}
