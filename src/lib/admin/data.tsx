'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabase/client';
import type { Activity, ClaimCase, Organization, Payment } from '../types';

export interface AUser { user_id: string; email: string; full_name: string | null; created_at: string; last_sign_in_at: string | null; email_confirmed: boolean; organizations: string | null; case_count: number }
export interface AOrg { organization_id: string; name: string; country: string; base_currency: string; created_at: string; members: number; cases: number; claimed: number; recovered: number; last_case_at: string | null }
export interface AMember { organization_id: string; user_id: string; role: string; created_at: string }
export interface APayment extends Payment { organization_id: string }
export interface AActivity extends Activity { organization_id: string }
export interface SiteEv { kind: string; path: string | null; referrer: string | null; created_at: string }
export interface AOverview { evidence_files: number; letters: number }

export interface AdminData {
  users: AUser[]; orgs: AOrg[]; orgRows: Organization[]; members: AMember[]; cases: ClaimCase[]; payments: APayment[]; activity: AActivity[]; site: SiteEv[]; overview: AOverview;
  capped: boolean;
}

interface Ctx { data: AdminData | null; error: string; loading: boolean; reload: () => Promise<void>; loadedAt: Date | null }
const C = createContext<Ctx | null>(null);

const PAGE = 1000;
async function fetchAll<T>(table: string, order: string, maxPages: number, since?: string): Promise<{ rows: T[]; capped: boolean }> {
  const out: T[] = [];
  for (let p = 0; p < maxPages; p++) {
    let q = supabase().from(table).select('*').order(order, { ascending: false }).range(p * PAGE, p * PAGE + PAGE - 1);
    if (since) q = q.gte('created_at', since);
    const { data, error } = await q;
    if (error) throw new Error(`${table}: ${error.message}`);
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < PAGE) return { rows: out, capped: false };
  }
  return { rows: out, capped: true };
}

async function rpc<T>(fn: string): Promise<T> {
  const { data, error } = await supabase().rpc(fn);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const since = new Date(Date.now() - 400 * 86400000).toISOString();
      const [users, orgs, ov, orgRows, members, cases, payments, activity, site] = await Promise.all([
        rpc<AUser[]>('admin_users'),
        rpc<AOrg[]>('admin_organizations'),
        rpc<Record<string, number>>('admin_overview'),
        fetchAll<Organization>('organizations', 'created_at', 20),
        fetchAll<AMember>('organization_members', 'created_at', 20),
        fetchAll<ClaimCase>('cases', 'created_at', 30),
        fetchAll<APayment>('case_payments', 'created_at', 30),
        fetchAll<AActivity>('case_activity', 'created_at', 3),
        fetchAll<SiteEv>('site_events', 'created_at', 40, since),
      ]);
      setData({
        users: users ?? [], orgs: orgs ?? [], orgRows: orgRows.rows, members: members.rows, cases: cases.rows, payments: payments.rows,
        activity: activity.rows, site: site.rows,
        overview: { evidence_files: Number(ov?.evidence_files ?? 0), letters: Number(ov?.letters ?? 0) },
        capped: cases.capped || payments.capped || site.capped,
      });
      setLoadedAt(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load data');
    }
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);
  const value = useMemo(() => ({ data, error, loading, reload, loadedAt }), [data, error, loading, reload, loadedAt]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useAdminData() {
  const v = useContext(C);
  if (!v) throw new Error('useAdminData must be used inside AdminDataProvider');
  return v;
}
