'use client';
import { useEffect, useState } from 'react';
import { supabase } from './supabase/client';

/** Calls an admin-only RPC (the database rejects non-admins). */
export function useRpc<T>(fn: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    supabase().rpc(fn).then(({ data: d, error: e }: { data: T | null; error: { message: string } | null }) => {
      if (e) setError(e.message); else setData(d);
    });
  }, [fn]);
  return { data, error };
}

/** Reads a table (RLS gives platform admins read access to all rows). */
export function useTable<T>(table: string, order: string, limit = 500) {
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    supabase().from(table).select('*').order(order, { ascending: false }).limit(limit)
      .then(({ data: d, error: e }: { data: T[] | null; error: { message: string } | null }) => {
        if (e) setError(e.message); else setData(d ?? []);
      });
  }, [table, order, limit]);
  return { data, error };
}

export interface Overview {
  users: number; users_7d: number; users_30d: number; active_30d: number; organizations: number; cases: number; cases_30d: number;
  open_cases: number; evidence_files: number; letters: number; payments: number;
  money: { currency: string; claimed: number; recovered: number }[];
  by_status: Record<string, number>; by_regime: Record<string, number>; by_type: Record<string, number>;
  signups_weekly: { week: string; n: number }[]; cases_weekly: { week: string; n: number }[];
  site_30d: { page_view: number; download_android: number; download_ios: number; signup_click: number };
  site_daily: { day: string; views: number; downloads: number }[];
}
