'use client';

import { useEffect } from 'react';
import { track, type SiteEvent } from '@/lib/track';

export function Track({ kind = 'page_view' }: { kind?: SiteEvent }) {
  useEffect(() => {
    track(kind);
  }, [kind]);
  return null;
}

export function TrackLink({ kind, className, href, children }: { kind: SiteEvent; className?: string; href: string; children: React.ReactNode }) {
  return (
    <a href={href} className={className} onClick={() => track(kind)}>
      {children}
    </a>
  );
}
