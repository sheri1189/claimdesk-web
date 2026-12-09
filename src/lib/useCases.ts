'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './auth';
import { supabase } from './supabase/client';
import type { ClaimCase } from './types';

export function useCases() {
  const { organization } = useAuth();
  const [cases, setCases] = useState<ClaimCase[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!organization) return;
    const { data, error: e } = await supabase().from('cases').select('*').eq('organization_id', organization.id).order('created_at', { ascending: false });
    if (e) setError(e.message); else setCases((data ?? []) as ClaimCase[]);
  }, [organization]);
  useEffect(() => { load(); }, [load]);
  return { cases, error, reload: load };
}
