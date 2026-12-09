'use client';
import clsx from 'clsx';
import { useState } from 'react';

const tabs = {
  'Current claim': [['Claimed', '6,200 USD'], ['Liability limit', '4,914 USD'], ['Weight affected', '180 kg'], ['Regime', 'Montreal'], ['Evidence', '6 of 9 ticked'], ['Status', 'Notice sent']],
  'Deadlines': [['Notice deadline', '14 days from receipt'], ['Time bar', '2 years'], ['Notice sent', 'Day 1'], ['Claim filed', 'Day 3'], ['Next step', 'Chase carrier'], ['Urgency', 'On track']],
} as const;

export function TrackCard() {
  const [tab, setTab] = useState<keyof typeof tabs>('Current claim');
  return (
    <div className="card-soft p-5 sm:p-6">
      <div className="mx-auto flex w-fit rounded-full bg-primary-soft p-1 text-sm font-bold" role="tablist">
        {(Object.keys(tabs) as (keyof typeof tabs)[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={clsx('rounded-full px-5 py-2 transition', tab === t ? 'btn-grad text-white' : 'text-muted')}>{t}</button>
        ))}
      </div>
      <dl key={tab} className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 text-sm" style={{ animation: 'fadein .4s both' }}>
        {tabs[tab].map(([k, v]) => (<div key={k}><dt className="text-muted">{k}</dt><dd className="mt-0.5 text-lg font-bold">{v}</dd></div>))}
      </dl>
      <p className="mt-5 text-xs text-muted">Sample claim, illustrative figures.</p>
    </div>
  );
}
