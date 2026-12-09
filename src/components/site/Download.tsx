'use client';
import { Download as DlIcon, QrCode, ShieldCheck, Smartphone } from 'lucide-react';
import { Reveal } from './Reveal';
import { Phone } from './Phone';
import { StoreButtons } from './StoreButtons';

export function DownloadSection() {
  const apk = process.env.NEXT_PUBLIC_ANDROID_APK_URL || '';
  const play = process.env.NEXT_PUBLIC_PLAY_STORE_URL || '';
  return (
    <section id="download" className="cloud-soft scroll-mt-20 px-5 pb-24">
      <Reveal className="panel-blue relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[2rem] p-8 sm:p-14 lg:grid-cols-[1fr_1.1fr]">
        <div className="orb -left-10 -top-20 h-72 w-72 bg-white/40" aria-hidden />
        <div className="relative text-white">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/80"><Smartphone className="h-4 w-4" aria-hidden /> Android and iPhone</p>
          <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Your claims, <span className="serif-i">in your pocket.</span></h2>
          <p className="mt-4 max-w-md text-white/85">Snap damage photos on the spot, check deadlines on the move and get reminders on your phone.</p>
          <StoreButtons className="mt-8" />
          {play && apk ? <a href={apk} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/90 underline-offset-4 hover:underline"><DlIcon className="h-4 w-4" aria-hidden /> Or download the Android file (APK) directly</a> : null}
          {!apk && !play ? <p className="mt-4 text-sm text-white/80">The store listings are being prepared. Buttons marked Soon will go live as soon as the apps are published.</p> : null}
          <ul className="mt-8 space-y-2.5 text-sm text-white/90">
            {[[ShieldCheck, 'Each company only ever sees its own data'], [QrCode, 'Create your account inside the app in a minute']].map(([Icon, t]) => { const I = Icon as typeof ShieldCheck; return <li key={t as string} className="flex items-start gap-3"><I className="mt-0.5 h-5 w-5 shrink-0 text-white" aria-hidden /> {t as string}</li>; })}
          </ul>
        </div>
        <div className="relative mx-auto flex max-w-md items-end justify-center gap-4">
          <div className="float-b w-1/2 translate-y-6"><Phone src="/screens/new-case.webp" alt="New case screen (demo data)" /></div>
          <div className="float-a w-1/2 -translate-y-4"><Phone src="/screens/dashboard.webp" alt="Dashboard screen (demo data)" /></div>
        </div>
      </Reveal>
    </section>
  );
}
