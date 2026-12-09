import { ArrowRight, Archive, ClipboardPlus, FileCheck, HandCoins, BarChart3, BellRing, Building2, Camera, Check, ChevronDown, ClipboardCheck, Clock, Eye, FileDown, FileText, Lock, Plane, Scale, Server, Ship, ShieldCheck, Timer, Truck, Users, Wallet, X } from 'lucide-react';
import Link from 'next/link';
import { DownloadSection } from '@/components/site/Download';
import { SiteFooter, SiteHeader } from '@/components/site/Chrome';
import { SceneGlobe, SceneHero } from '@/components/site/Lazy3D';
import { CountUp } from '@/components/site/Motion';
import { Phone } from '@/components/site/Phone';
import { Reveal, SpotCard } from '@/components/site/Reveal';
import { Showcase } from '@/components/site/Showcase';
import { StoreButtons } from '@/components/site/StoreButtons';
import { Tilt } from '@/components/site/Tilt';
import { TrackCard } from '@/components/site/TrackCard';
import { Track } from '@/components/site/Track';

const chips = [[Plane, 'Montreal Convention'], [Truck, 'CMR'], [Ship, 'Hague-Visby'], [Scale, 'BIFA terms'], [Timer, 'Notice deadlines'], [Camera, 'Photo evidence'], [FileText, 'Claim letters'], [Wallet, 'Recovery ledger'], [BellRing, 'Reminders'], [Users, 'Team access'], [BarChart3, 'Carrier scorecard'], [FileDown, 'CSV export']] as const;

const small = [
  { icon: Scale, title: 'Liability limits, calculated', text: 'Per-kg and per-package limits for Montreal, CMR and Hague-Visby. You enter the SDR rate.' },
  { icon: Camera, title: 'Photo evidence', text: 'Snap damage on the spot. Photos are stored privately against the case.' },
  { icon: FileText, title: 'Letters and claim pack', text: 'Draft notices and claims, then export a PDF pack with photos and timeline.' },
  { icon: Wallet, title: 'Recovery ledger', text: 'Record payments. Recovered amounts and balances update by themselves.' },
];

// Photo: Logan Voss on Unsplash (free licence). Swap this URL, or a /bg/ file, to change the picture.
const HOW_BG = 'https://images.unsplash.com/photo-1724364552281-dbed323c4633?fm=jpg&q=70&w=2000&auto=format&fit=crop';

const steps = [
  { icon: ClipboardPlus, title: 'Log the claim', text: 'Type it in, snap photos, or paste the customer email and let ClaimDesk fill the form.' },
  { icon: Timer, title: 'See the deadlines', text: 'Notice deadline, time bar and liability limit appear straight away.' },
  { icon: FileCheck, title: 'Build the file', text: 'Tick off the evidence checklist, draft the letters and export the claim pack.' },
  { icon: HandCoins, title: 'Chase and recover', text: 'Follow the suggested next step, record payments and close the case.' },
];

const regimes = [
  { icon: Plane, name: 'Air', law: 'Montreal Convention', text: 'Notice windows, the 2-year time bar and the SDR per kg limit.' },
  { icon: Truck, name: 'Road', law: 'CMR', text: 'Delivery and takeover rules, the 1-year time bar (3 for wilful misconduct) and the per-kg limit.' },
  { icon: Ship, name: 'Sea', law: 'Hague-Visby', text: 'Notice at delivery or within 3 days, the 1-year suit limit and the per-package or per-kg limit.' },
  { icon: Scale, name: 'UK forwarding', law: 'BIFA terms', text: 'Notice periods and time limits from the standard trading conditions. Always check your own contract.' },
];

const audience = [
  { icon: ClipboardCheck, role: 'Claims handlers', text: 'One list of every open claim, the next step for each and ready-made letters.' },
  { icon: Building2, role: 'Operations managers', text: 'See exposure, recoveries and which carriers cost you money.' },
  { icon: Truck, role: 'Warehouse and dock teams', text: 'Log damage and take photos from the phone while the goods are in front of you.' },
  { icon: Wallet, role: 'Finance teams', text: 'Claimed vs recovered per currency, with a CSV export for the books.' },
];

const compare = [
  ['Deadlines in your head or a calendar', 'Notice deadline and time bar calculated per case'],
  ['Photos scattered across chats and drives', 'Photos stored with the claim, privately'],
  ['Letters rewritten from scratch', 'Drafts from the case details, ready to check'],
  ['Payments tracked in a spreadsheet', 'Recovery ledger that updates the balance'],
  ['No view of carrier performance', 'Scorecard built from your own claims'],
];

const security = [
  { icon: Lock, title: 'Separated by company', text: "Row-level security in the database keeps each company's claims apart." },
  { icon: Eye, title: 'Private photo storage', text: 'Evidence photos are not public. They are shown through short-lived links.' },
  { icon: Server, title: 'No tracking cookies', text: 'The website counts visits anonymously, with no cookies and no IP address, and respects Do Not Track.' },
  { icon: Archive, title: 'Your data, exportable', text: 'Export your cases and payments to CSV whenever you need them.' },
];

const facts = [
  { n: 4, l: 'transport regimes built in' },
  { n: 3, l: 'modes: air, road and sea' },
  { n: 4, l: 'letter types drafted for you' },
  { n: 8, l: 'core tools in one app' },
];

const faqs = [
  { q: 'Is this legal advice?', a: 'No. ClaimDesk is decision support. It applies published convention rules to the dates you enter and shows where each rule comes from, so you can check it. For large or disputed claims talk to a qualified professional.' },
  { q: 'Where does the SDR rate come from?', a: 'You enter it yourself in the settings, from the IMF or your bank. ClaimDesk does not guess a rate, so a limit is never based on a number you did not choose.' },
  { q: 'Who can see my claims and photos?', a: 'Only members of your company. Every company is separated in the database, and photos are kept in a private store and shown through short-lived links.' },
  { q: 'How do I get ClaimDesk?', a: 'Download the Android or iPhone app from the buttons on this page. Create your account inside the app, set up your company and log your first claim.' },
  { q: 'Does it read my emails?', a: 'Only what you paste. Paste a damage report into "Create from email" and the form is filled for you to check. Anything it cannot find is left empty.' },
  { q: 'Is it ready for my team?', a: 'ClaimDesk is a new product. Install it, try it on a real claim and tell us what is missing.' },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">{children} <ArrowRight className="h-3 w-3" aria-hidden /></p>;
}

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-bg text-text">
      <Track />
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="cloud relative overflow-hidden">
          <SceneHero className="pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-6xl px-5 pt-14 text-center sm:pt-20">
            <Reveal><a href="#how" className="card-soft mx-auto inline-flex items-center gap-2 !rounded-full py-1.5 pl-2 pr-3.5 text-xs font-semibold text-soft transition hover:-translate-y-0.5"><span className="btn-grad rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">New</span> Decision support for cargo claims <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden /></a></Reveal>
            <Reveal delay={80}><h1 className="mx-auto mt-6 max-w-4xl text-[2.6rem] font-medium leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.4rem]">Cargo claims made simple <span className="serif-i text-primary">for modern forwarders</span></h1></Reveal>
            <Reveal delay={160}><p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">Notice deadlines, time bars, liability limits, photo evidence, letters and recoveries in one app. Miss no deadline.</p></Reveal>
            <Reveal delay={240}><StoreButtons className="mt-9 justify-center" /></Reveal>
            <Reveal delay={300}>
              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
                {['Air, road and sea rules built in', 'Photo evidence and PDF claim pack', 'Private to your company'].map((t) => (<li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" aria-hidden /> {t}</li>))}
              </ul>
            </Reveal>

            <Reveal delay={200} className="relative mx-auto mt-14 max-w-4xl">
              <div className="orb left-1/2 top-10 h-72 w-[28rem] -translate-x-1/2 bg-primary/40" aria-hidden />
              <div className="relative mx-auto h-[430px] w-[300px] overflow-hidden sm:h-[480px] sm:w-[320px]" style={{ maskImage: 'linear-gradient(180deg,#000 80%,transparent 100%)' }}>
                <Tilt><Phone src="/screens/dashboard.webp" alt="ClaimDesk dashboard (demo data)" className="!max-w-[300px] sm:!max-w-[320px]" priority /></Tilt>
              </div>

              <div className="float-a absolute -left-2 top-24 hidden w-60 text-left lg:block" aria-hidden>
                <div className="card-soft p-4">
                  <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger-soft text-danger"><Timer className="h-4 w-4" /></span><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">CLM-1144 · sample</p><p className="text-sm font-bold">Notice due in 2 days</p></div></div>
                  <div className="mt-3 h-1.5 rounded-full bg-card-alt"><div className="h-full w-[86%] rounded-full bg-gradient-to-r from-amber-400 to-red-500" /></div>
                </div>
              </div>
              <div className="float-b absolute -left-10 bottom-28 hidden w-56 text-left lg:block" aria-hidden>
                <div className="card-soft p-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent"><Check className="h-4 w-4" /></span><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">CLM-1152 · sample</p><p className="text-sm font-bold">Claim filed</p></div></div></div>
              </div>
              <div className="float-b absolute -right-2 top-20 hidden w-56 text-left lg:block" aria-hidden>
                <div className="card-soft flex items-center gap-4 p-4">
                  <svg viewBox="0 0 36 36" className="h-14 w-14 shrink-0 -rotate-90"><circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" style={{ stroke: "var(--line)" }} /><circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="56.5 94.2" className="stroke-primary" /></svg>
                  <div><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Recovered · sample</p><p className="text-2xl font-bold text-primary"><CountUp to={60} suffix="%" /></p></div>
                </div>
              </div>
              <div className="float-a absolute -right-10 bottom-32 hidden w-56 text-left lg:block" aria-hidden>
                <div className="card-soft p-4"><div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-wider text-muted">Evidence · sample</p><p className="text-xs font-bold">6 / 9</p></div><div className="mt-3 h-1.5 rounded-full bg-card-alt"><div className="h-full w-2/3 rounded-full bg-primary" /></div><p className="mt-2 flex items-center gap-2 text-xs text-muted"><Camera className="h-3.5 w-3.5 text-primary" /> Photos attached</p></div>
              </div>
            </Reveal>

            <div className="mx-auto -mt-2 grid max-w-md grid-cols-3 gap-2 pb-6 lg:hidden" aria-hidden>
              {[['Open', '4'], ['Due ≤7d', '3'], ['Recovered', '60%']].map(([k, v]) => (<div key={k} className="card-soft !rounded-2xl p-3 text-center"><p className="text-lg font-bold text-primary">{v}</p><p className="text-[10px] font-semibold text-muted">{k}</p></div>))}
            </div>
            <p className="pb-4 text-xs text-muted">Demo data and sample figures</p>
          </div>
          <div className="relative border-t border-line/60 bg-bg/40 py-5 backdrop-blur-sm">
            <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-widest text-faint">Rules and tools built in</p>
            <div className="marquee-wrap overflow-hidden" aria-label="What ClaimDesk covers"><div className="marquee">{[...chips, ...chips].map(([I, l], i) => (<span key={i} className="mx-4 inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-muted"><I className="h-4 w-4 text-primary" aria-hidden /> {l}</span>))}</div></div>
          </div>
        </section>

        {/* Bento features */}
        <section id="features" className="cloud-soft scroll-mt-20 px-5 pb-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center"><Eyebrow>Platform features</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">Everything you need <span className="serif-i text-primary">to run claims.</span></h2></Reveal>
            <div className="mt-14 grid gap-4 md:grid-cols-2">
              <Reveal><SpotCard className="card-soft h-full p-6">
                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-card-alt p-4 text-sm"><div><p className="text-xs text-muted">Notice deadline</p><p className="font-bold text-danger">2 days left</p></div><div><p className="text-xs text-muted">Time bar</p><p className="font-bold">2 years</p></div><div><p className="text-xs text-muted">Liability limit</p><p className="font-bold">4,914 USD</p></div><div><p className="text-xs text-muted">Evidence</p><p className="font-bold">6 of 9</p></div></div>
                <h3 className="mt-6 text-lg font-bold">Deadline tracking</h3><p className="mt-1 text-sm text-muted">Notice deadlines and time bars are worked out from the delivery date and the rules of each regime, then tracked on one list.</p>
              </SpotCard></Reveal>
              <Reveal delay={100}><SpotCard className="card-soft h-full p-6">
                <div className="space-y-2.5 rounded-2xl bg-card-alt p-4 text-sm"><div className="flex items-center gap-3 rounded-xl bg-card p-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary"><BellRing className="h-4 w-4" /></span><div><p className="font-bold">Notice deadline tomorrow</p><p className="text-xs text-muted">CLM-1144 · sample</p></div></div><div className="flex items-center gap-3 rounded-xl bg-card p-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent"><Wallet className="h-4 w-4" /></span><div><p className="font-bold">Payment recorded</p><p className="text-xs text-muted">Balance updated · sample</p></div></div></div>
                <h3 className="mt-6 text-lg font-bold">Reminders and follow-ups</h3><p className="mt-1 text-sm text-muted">A suggested next step for every case, and phone reminders before a deadline falls due.</p>
              </SpotCard></Reveal>
              {small.map((f, i) => (
                <Reveal key={f.title} delay={i * 60} className="md:col-span-1"><SpotCard className="card-soft h-full p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><f.icon className="h-5 w-5" aria-hidden /></span><h3 className="mt-5 font-bold">{f.title}</h3><p className="mt-1 text-sm text-muted">{f.text}</p></SpotCard></Reveal>
              ))}
              <Reveal><SpotCard className="card-soft h-full p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><Users className="h-5 w-5" aria-hidden /></span><h3 className="mt-5 font-bold">Built for teams</h3><p className="mt-1 text-sm text-muted">Invite colleagues as member or admin. Everyone sees the same cases, and each company sees only its own data.</p></SpotCard></Reveal>
              <Reveal delay={80}><SpotCard className="card-soft h-full p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><BarChart3 className="h-5 w-5" aria-hidden /></span><h3 className="mt-5 font-bold">Carrier scorecard</h3><p className="mt-1 text-sm text-muted">Claimed vs recovered, cases by status and a scorecard built only from your own claims.</p></SpotCard></Reveal>
            </div>
          </div>
        </section>

        {/* Steps on a photo-style background with a tilted phone */}
        <section id="how" data-theme="dark" className="relative z-20 scroll-mt-20 overflow-x-clip px-5 pt-24 text-text">
          <div className="absolute inset-0 overflow-hidden" aria-hidden>
            <div className="absolute inset-0 bg-[#0a1050] bg-cover bg-[position:50%_72%]" style={{ backgroundImage: `url('${HOW_BG}')` }} />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(8,14,80,.80) 0%, rgba(10,20,110,.68) 50%, rgba(6,10,60,.88) 100%)' }} />
          </div>
          <div className="relative mx-auto max-w-6xl text-center">
            <Reveal>
              <h2 className="text-4xl font-medium leading-tight tracking-tight text-white sm:text-5xl">Recovering in <span className="serif-i">4 simple steps.</span></h2>
              <div className="mx-auto mt-5 flex items-center justify-center gap-2" aria-hidden><span className="h-1.5 w-1.5 rounded-full bg-accent" /><span className="h-px w-24 bg-white/30" /></div>
              <p className="mx-auto mt-5 max-w-xl text-white/80">From the first photo to the final payment, ClaimDesk keeps every case moving.</p>
            </Reveal>
            <ol className="relative mx-auto mt-12 grid max-w-md gap-9 text-left lg:mt-28 lg:max-w-none lg:grid-cols-4 lg:gap-0 lg:border-t lg:border-white/25 lg:text-center">
              {steps.map((s, i) => (
                <Reveal key={s.title} as="li" delay={i * 80} className="relative flex gap-4 lg:block lg:border-l lg:border-white/25 lg:px-6 lg:pb-4 lg:pt-12 lg:last:border-r">
                  {i < steps.length - 1 && <span className="absolute left-7 top-16 -bottom-9 w-px bg-white/25 lg:hidden" aria-hidden />}
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-xl shadow-black/30 ring-4 ring-white/15 lg:absolute lg:-top-10 lg:left-1/2 lg:h-20 lg:w-20 lg:-translate-x-1/2" style={{ background: 'linear-gradient(145deg, #5b82ff, #2f4fe0)' }}><s.icon className="h-6 w-6 lg:h-8 lg:w-8" aria-hidden /></span>
                  <div>
                    <p className="text-xs font-bold tracking-[0.2em] text-accent lg:mt-6">STEP {i + 1}</p>
                    <h3 className="mt-1 text-base font-extrabold uppercase tracking-wide text-white lg:mt-2 lg:text-lg">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75 lg:mx-auto lg:mt-3 lg:max-w-[16rem]">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
          <div className="relative mx-auto mt-4 flex h-[150px] justify-center sm:h-[230px] lg:-mt-6 lg:h-[300px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/screens/phone-tilt.webp" alt="ClaimDesk dashboard on a phone" width={1055} height={665} loading="lazy" className="absolute top-0 w-[112%] max-w-none sm:w-[640px] lg:w-[860px]" style={{ filter: 'drop-shadow(0 40px 36px rgba(4,8,50,.45))' }} />
          </div>
        </section>

        {/* Live tracking style section */}
        <section className="cloud-soft px-5 pb-24 pt-36 sm:pt-44 lg:pt-56">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <Eyebrow>Deadlines</Eyebrow>
              <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Know exactly <span className="serif-i text-primary">when it is due.</span></h2>
              <p className="mt-5 max-w-md text-muted">No more guessing. Pick the regime, the claim type and the delivery date. ClaimDesk shows the notice deadline, the time bar and the liability limit, with the rule and its source beside each one.</p>
              <ul className="mt-6 space-y-3">{['Air, road, sea and UK forwarding terms built in', 'Rule and source shown beside every date', 'Colour-coded urgency across all your cases'].map((p) => <li key={p} className="flex items-start gap-3 text-sm text-soft"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Check className="h-3.5 w-3.5" aria-hidden /></span>{p}</li>)}</ul>
              <Link href="#features" className="btn-grad mt-8 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold text-white">Explore features <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </Reveal>
            <Reveal delay={120}><TrackCard /></Reveal>
          </div>
        </section>

        {/* Coverage (indigo band) */}
        <section data-theme="dark" className="sec-indigo px-5 py-24 text-text">
          <div id="coverage" className="mx-auto max-w-6xl scroll-mt-20">
            <Reveal className="text-center"><Eyebrow>Coverage</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight text-white sm:text-5xl">Rules built in <span className="serif-i">for four regimes.</span></h2><p className="mx-auto mt-3 max-w-lg text-white/75">Each rule shows its source so you can verify it against your own contract.</p></Reveal>
            <div className="mt-12 grid items-center gap-8 lg:grid-cols-2">
              <div className="grid gap-4 sm:grid-cols-2">
                {regimes.map((r, i) => (
                  <Reveal key={r.law} delay={i * 80}><div className="step h-full p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-sky-200"><r.icon className="h-5 w-5" aria-hidden /></span><p className="mt-5 text-xs font-bold uppercase tracking-wide text-white/60">{r.name}</p><h3 className="font-bold text-white">{r.law}</h3><p className="mt-2 text-sm text-white/75">{r.text}</p></div></Reveal>
                ))}
              </div>
              <Reveal delay={120} className="relative order-first lg:order-none"><div className="relative mx-auto h-[360px] w-full sm:h-[480px] lg:h-[540px]"><SceneGlobe className="pointer-events-none absolute inset-0" /></div><p className="text-center text-xs text-white/60">Illustrative routes</p></Reveal>
            </div>
            <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-white/65">ClaimDesk is decision support, not legal advice. Check dates and limits against the actual contract and convention text.</p>
          </div>
        </section>

        {/* App showcase */}
        <section id="screens" className="cloud-soft scroll-mt-20 px-5 py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center"><Eyebrow>The app</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">See ClaimDesk <span className="serif-i text-primary">in action.</span></h2><p className="mt-3 text-muted">Real screens from the mobile app, shown with demo data.</p></Reveal>
            <Reveal className="mt-14" delay={100}><Showcase /></Reveal>
          </div>
        </section>

        {/* Who it is for */}
        <section id="who" className="cloud-soft scroll-mt-20 px-5 pb-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center"><Eyebrow>Who it is for</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">One tool for <span className="serif-i text-primary">the whole chain.</span></h2></Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {audience.map((a, i) => (<Reveal key={a.role} delay={i * 80}><SpotCard className="card-soft h-full p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary"><a.icon className="h-5 w-5" aria-hidden /></span><h3 className="mt-5 font-bold">{a.role}</h3><p className="mt-1 text-sm text-muted">{a.text}</p></SpotCard></Reveal>))}
            </div>
          </div>
        </section>

        {/* Compare */}
        <section className="cloud-soft px-5 pb-24">
          <div className="mx-auto max-w-4xl">
            <Reveal className="text-center"><Eyebrow>Why ClaimDesk</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">From scattered <span className="serif-i text-primary">to sorted.</span></h2></Reveal>
            <div className="card-soft mt-12 overflow-hidden !rounded-2xl">
              <div className="grid grid-cols-2 text-xs font-bold uppercase tracking-widest"><p className="p-4 text-muted">Without</p><p className="p-4 text-primary">With ClaimDesk</p></div>
              {compare.map(([a, b], i) => (<Reveal key={a} delay={i * 60}><div className="grid grid-cols-2 border-t border-line text-sm"><p className="flex items-start gap-3 p-4 text-muted"><X className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />{a}</p><p className="flex items-start gap-3 p-4 text-soft"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />{b}</p></div></Reveal>))}
            </div>
          </div>
        </section>

        {/* Case study + facts */}
        <section id="case-study" className="cloud-soft scroll-mt-20 px-5 pb-24">
          <div className="mx-auto max-w-5xl">
            <Reveal className="text-center"><Eyebrow>Case study</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">From photo <span className="serif-i text-primary">to payment.</span></h2></Reveal>
            <Reveal delay={100} className="mt-12"><div className="card-soft grid items-center gap-8 p-8 md:grid-cols-[1.3fr_1fr] md:p-10">
              <div><h3 className="text-2xl font-bold">A damaged air shipment, step by step</h3><p className="mt-3 text-muted">Follow one worked example through ClaimDesk: the photos, the deadlines, the letters and the recovery. An illustrative scenario, not a real customer.</p><Link href="/case-study" className="btn-grad mt-6 inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold text-white">Read the case study <ArrowRight className="h-4 w-4" aria-hidden /></Link></div>
              <ul className="space-y-3 text-sm">{['Day 0: damage found, photos taken', 'Day 1: notice sent inside the window', 'Day 3: claim filed with a full pack', 'Day 40: payment recorded'].map((t) => (<li key={t} className="flex items-center gap-3 rounded-xl bg-card-alt px-4 py-3 text-soft"><Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden />{t}</li>))}</ul>
            </div></Reveal>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map((f, i) => (<Reveal key={f.l} delay={i * 80}><div className="card-soft !rounded-2xl p-5 text-center"><p className="font-display text-3xl font-bold text-primary"><CountUp to={f.n} /></p><p className="mt-1 text-xs text-muted">{f.l}</p></div></Reveal>))}
            </div>
          </div>
        </section>

        {/* Security */}
        <section id="security" className="cloud-soft scroll-mt-20 px-5 pb-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center"><Eyebrow>Security and privacy</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">Your claims <span className="serif-i text-primary">stay yours.</span></h2></Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {security.map((a, i) => (<Reveal key={a.title} delay={i * 80}><SpotCard className="card-soft h-full p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent"><a.icon className="h-5 w-5" aria-hidden /></span><h3 className="mt-5 font-bold">{a.title}</h3><p className="mt-1 text-sm text-muted">{a.text}</p></SpotCard></Reveal>))}
            </div>
          </div>
        </section>

        <DownloadSection />

        {/* FAQ */}
        <section id="faq" className="cloud-soft scroll-mt-20 px-5 pb-24">
          <div className="mx-auto max-w-3xl">
            <Reveal className="text-center"><Eyebrow>FAQ</Eyebrow><h2 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">Questions, <span className="serif-i text-primary">answered straight.</span></h2></Reveal>
            <div className="mt-10 space-y-3">
              {faqs.map((f, i) => (<Reveal key={f.q} delay={i * 50}><details className="group card-soft !rounded-2xl p-5 transition"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">{f.q}<ChevronDown className="h-5 w-5 shrink-0 text-muted transition duration-300 group-open:rotate-180" aria-hidden /></summary><p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p></details></Reveal>))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
