'use client';
import clsx from 'clsx';
import { Apple } from 'lucide-react';
import { track } from '@/lib/track';

const PLAY = process.env.NEXT_PUBLIC_PLAY_STORE_URL || '';
const APK = process.env.NEXT_PUBLIC_ANDROID_APK_URL || '';
const IOS = process.env.NEXT_PUBLIC_IOS_URL || '';

export const androidUrl = PLAY || APK;
export const iosUrl = IOS;

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4.5 2.6c-.3.2-.5.6-.5 1.1v16.6c0 .5.2.9.5 1.1l9.4-9.4z" fill="#2dd4bf" />
      <path d="m17.1 8.7-3.2 3.2-9.4-9.3c.3-.2.8-.2 1.3.1z" fill="#5b82ff" />
      <path d="m17.1 15.1-3.2-3.2 3.2-3.2 3.3 1.9c.9.5.9 1.4 0 1.9z" fill="#f5a524" />
      <path d="m13.9 11.9 3.2 3.2-10.4 6.2c-.5.3-1 .3-1.3.1z" fill="#ff6b6e" />
    </svg>
  );
}

function Btn({ href, ready, onClick, small, label, store, icon }: { href: string; ready: boolean; onClick: () => void; small: string; label: string; store: string; icon: React.ReactNode }) {
  return (
    <a href={ready ? href : '#download'} onClick={ready ? onClick : undefined} {...(ready ? { rel: 'noopener' } : {})} aria-label={ready ? `${label} ${store}` : `${store}: coming soon`}
      className="group relative inline-flex min-w-[190px] items-center gap-3 rounded-2xl border border-white/20 bg-black px-5 py-3 text-white shadow-lg shadow-blue-950/40 transition hover:-translate-y-0.5 hover:border-white/50 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
      <span className="h-7 w-7 shrink-0">{icon}</span>
      <span className="text-left leading-tight"><span className="block text-[10px] font-semibold uppercase tracking-wider text-white/70">{small}</span><span className="block text-lg font-bold">{store}</span></span>
      {!ready ? <span className="absolute -right-2 -top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#04201f]">Soon</span> : null}
    </a>
  );
}

export function StoreButtons({ className }: { className?: string }) {
  return (
    <div className={clsx('flex flex-wrap items-center gap-3', className)}>
      <Btn href={androidUrl} ready={Boolean(androidUrl)} onClick={() => track('download_android')} small={androidUrl && !PLAY ? 'Direct download' : 'Get it on'} label="Get it on" store={androidUrl && !PLAY ? 'Android (APK)' : 'Google Play'} icon={<PlayIcon className="h-7 w-7" />} />
      <Btn href={iosUrl} ready={Boolean(iosUrl)} onClick={() => track('download_ios')} small="Download on the" label="Download on the" store="App Store" icon={<Apple className="h-7 w-7" aria-hidden />} />
    </div>
  );
}
