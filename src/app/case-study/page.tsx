import type { Metadata } from 'next';
import { AlertTriangle, ArrowRight, Camera, Check, FileText, Plane, Timer, Wallet } from 'lucide-react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '@/components/site/Chrome';
import { Reveal } from '@/components/site/Reveal';
import { StoreButtons } from '@/components/site/StoreButtons';
import { Track } from '@/components/site/Track';

export const metadata: Metadata = { title: 'Case study: a damaged air shipment | ClaimDesk', description: 'A worked example of how ClaimDesk handles a damaged air cargo claim from first photo to recovery.' };

const steps = [
  { icon: Camera, day: 'Day 0', title: 'Damage found at the warehouse', text: 'A pallet of electronics arrives with crushed cartons. The warehouse lead opens ClaimDesk, creates the case and takes photos on the spot.', out: 'Case created with photo evidence attached.' },
  { icon: Timer, day: 'Day 0', title: 'Deadlines appear instantly', text: 'Choosing Air, Damage and the delivery date shows the notice deadline and the 2-year time bar, with the rule and its source beside each date.', out: 'Notice deadline set. The case is flagged on the dashboard.' },
  { icon: FileText, day: 'Day 1', title: 'Notice goes out', text: 'The claims handler drafts a notice of damage to the airline from the case details, checks it and sends it well inside the window.', out: 'Notice sent and logged in the case timeline.' },
  { icon: Plane, day: 'Day 3', title: 'Formal claim with the full pack', text: 'The handler ticks off the evidence checklist and exports the PDF claim pack: photos, dates, weights and timeline in one file.', out: 'Formal claim filed with a complete pack.' },
  { icon: Wallet, day: 'Day 40', title: 'Payment recorded', text: 'The carrier pays part of the claim. The handler records it and the recovered amount and outstanding balance update by themselves.', out: 'Recovery rate and carrier scorecard updated.' },
];

export default function CaseStudy() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <Track />
      <SiteHeader />
      <main>
        <section className="cloud relative overflow-hidden px-5 pb-16 pt-20">
                    <div className="relative mx-auto max-w-3xl text-center">
            <Reveal><span className="card-soft inline-flex items-center gap-2 !rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide text-soft">CASE STUDY · WORKED EXAMPLE</span></Reveal>
            <Reveal delay={80}><h1 className="mt-6 text-4xl font-medium leading-tight tracking-tight sm:text-6xl">A damaged air shipment, <span className="serif-i text-primary">from photo to payment</span></h1></Reveal>
            <Reveal delay={160}><p className="mt-5 text-lg text-soft">A walk-through of one claim in ClaimDesk. Follow the timeline to see what the app does at each step.</p></Reveal>
          </div>
        </section>

        <section className="px-5">
          <div className="mx-auto max-w-3xl">
            <div className="flex gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-soft"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden /><p><strong className="text-text">Illustrative example.</strong> This is a made-up scenario to show the workflow. It is not a real customer, and the figures are samples.</p></div>

            <Reveal className="mt-10 grid gap-4 sm:grid-cols-3">
              {[['Scenario', 'Air freight, damaged electronics'], ['Regime', 'Montreal Convention'], ['Claimed', '6,200 USD (sample)']].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-card p-5"><p className="text-xs font-bold uppercase tracking-widest text-muted">{k}</p><p className="mt-2 font-bold">{v}</p></div>
              ))}
            </Reveal>

            <ol className="relative mt-14 space-y-8 border-l border-line pl-8">
              {steps.map((s, i) => (
                <Reveal key={s.title} as="li" delay={i * 60} className="relative">
                  <span className="absolute -left-[3.15rem] flex h-10 w-10 items-center justify-center rounded-xl border border-primary/40 bg-bg text-primary shadow-lg shadow-primary/20"><s.icon className="h-5 w-5" aria-hidden /></span>
                  <p className="text-xs font-bold uppercase tracking-widest text-accent">{s.day}</p>
                  <h2 className="mt-1 text-xl font-extrabold">{s.title}</h2>
                  <p className="mt-2 text-muted">{s.text}</p>
                  <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent"><Check className="h-4 w-4" aria-hidden /> {s.out}</p>
                </Reveal>
              ))}
            </ol>

            <Reveal className="beam mt-16"><div className="bg-card p-7">
              <h2 className="text-xl font-extrabold">The liability limit, worked out</h2>
              <p className="mt-2 text-sm text-muted">Sample numbers. You enter your own SDR rate in settings; ClaimDesk never guesses it.</p>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                {[['Damaged weight', '180 kg'], ['Montreal limit', '26 SDR per kg'], ['Limit in SDR', '4,680 SDR'], ['SDR rate (entered by you)', '1.05 USD per SDR'], ['Limit in USD', '4,914 USD'], ['Claimed', '6,200 USD']].map(([k, v]) => (
                  <div key={k} className="flex justify-between rounded-xl bg-card-alt px-4 py-3"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-soft">In this example the claim is above the limit, so the app flags that recovery is capped unless a higher declared value or another exception applies. Always check your own contract and the convention text.</p>
            </div></Reveal>

            <Reveal className="mt-16 text-center">
              <h2 className="text-2xl font-extrabold">Try it on your own claim</h2>
              <StoreButtons className="mt-6 justify-center" />
              <Link href="/#features" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">See all features <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </Reveal>
          </div>
        </section>
        <div className="h-24" />
      </main>
      <SiteFooter />
    </div>
  );
}
