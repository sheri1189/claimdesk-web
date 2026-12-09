'use client';
import clsx from 'clsx';
import { BarChart3, Briefcase, Calculator, LayoutDashboard, PlusCircle, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Phone } from './Phone';

const shots = [
  { id: 'dashboard', icon: LayoutDashboard, src: '/screens/dashboard.webp', title: 'Dashboard', text: 'Open exposure, recovery rate and every claim due soon, on one screen.' },
  { id: 'cases', icon: Briefcase, src: '/screens/cases.webp', title: 'Cases', text: 'Search and filter by mode. Colour-coded urgency shows how much of each deadline window is used.' },
  { id: 'new-case', icon: PlusCircle, src: '/screens/new-case.webp', title: 'New case', text: 'Capture the claim and snap photo evidence while the goods are in front of you.' },
  { id: 'calculator', icon: Calculator, src: '/screens/calculator.webp', title: 'Calculator', text: 'Notice deadline, time bar and liability limit for air, road, sea and BIFA. You enter the SDR rate.' },
  { id: 'scorecard', icon: BarChart3, src: '/screens/scorecard.webp', title: 'Carrier scorecard', text: 'Claimed vs recovered per carrier, from your own cases only.' },
  { id: 'settings', icon: Settings, src: '/screens/settings.webp', title: 'Settings', text: 'Light and dark, deadline reminders, team, ledger and CSV export.' },
];

export function Showcase() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % shots.length), 5000);
    return () => clearTimeout(t);
  }, [i, paused]);
  const s = shots[i];
  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[0.8fr_1.2fr]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div role="tablist" aria-label="App screens" className="order-2 grid content-center gap-3 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
        {shots.map((x, n) => (
          <button key={x.id} role="tab" aria-selected={n === i} onClick={() => setI(n)}
            className={clsx('relative overflow-hidden rounded-2xl px-4 py-3.5 text-left transition duration-300', n === i ? 'btn-grad text-white' : 'card-soft !rounded-2xl hover:-translate-y-0.5')}>
            <span className="flex items-center gap-3">
              <span className={clsx('flex h-9 w-9 items-center justify-center rounded-xl', n === i ? 'bg-white/20' : 'bg-primary-soft text-primary')}><x.icon className="h-[18px] w-[18px]" aria-hidden /></span>
              <span className="font-display text-sm font-bold">{x.title}</span>
              <span className={clsx('ml-auto text-xs font-semibold', n === i ? 'text-white/70' : 'text-faint')}>0{n + 1}</span>
            </span>
            {n === i && !paused ? <span key={`${i}-p`} className="progress-run absolute inset-x-0 bottom-0 h-0.5 bg-white/80" aria-hidden /> : null}
          </button>
        ))}
      </div>
      <div className="panel-blue relative order-1 min-h-[460px] overflow-hidden rounded-[2rem] lg:order-2">
        <div className="orb -left-10 top-10 h-60 w-60 bg-white/50" aria-hidden />
        <div className="relative mx-auto flex h-full max-w-xl flex-col items-center gap-6 px-6 pt-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[15rem] self-center text-center text-white sm:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-white/75">0{i + 1} / 0{shots.length}</p>
            <h3 key={`h${s.id}`} className="mt-2 text-2xl font-semibold tracking-tight" style={{ animation: 'fadein .5s both' }}>{s.title}</h3>
            <p key={`p${s.id}`} className="mt-2 text-sm text-white/85" style={{ animation: 'fadein .5s .05s both' }}>{s.text}</p>
          </div>
          <div className="h-[400px] w-[230px] shrink-0 overflow-hidden" style={{ maskImage: 'linear-gradient(180deg,#000 82%,transparent)' }}>
            <div key={s.id} style={{ animation: 'fadein .5s both' }}><Phone src={s.src} alt={`ClaimDesk ${s.title} screen (demo data)`} className="!max-w-[230px]" /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
