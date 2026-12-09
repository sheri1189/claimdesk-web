'use client';

import { isConfigured, supabase } from './supabase/client';

export type SiteEvent = 'page_view' | 'download_android' | 'download_ios' | 'signup_click' | 'login_click';

/**
 * Privacy-friendly analytics: stores only the event type, the page path and the referrer's host.
 * No cookies, no IP, no user id. Skipped when the browser sends Do Not Track.
 */
export function track(kind: SiteEvent) {
  try {
    if (!isConfigured || typeof window === 'undefined') return;
    if (navigator.doNotTrack === '1') return;
    let referrer: string | null = null;
    try {
      referrer = document.referrer ? new URL(document.referrer).host.slice(0, 200) : null;
    } catch {}
    void supabase()
      .from('site_events')
      .insert({ kind, path: window.location.pathname.slice(0, 200), referrer })
      .then(() => undefined);
  } catch {
    // analytics must never break the page
  }
}
