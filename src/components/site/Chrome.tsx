import { Download, Mail } from 'lucide-react';
import Link from 'next/link';
import { Logo, ThemeToggle } from '@/components/ui';
import { ScrollBar } from './Motion';

export function SiteHeader() {
  return (
    <>
      <ScrollBar />
      <header className="sticky top-0 z-40 border-b border-line bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-4 px-5 lg:grid-cols-3">
          <nav className="hidden items-center gap-5 whitespace-nowrap text-sm font-semibold text-soft lg:flex" aria-label="Main">
            <Link href="/#features" className="transition hover:text-primary">Features</Link>
            <Link href="/#how" className="transition hover:text-primary">How it works</Link>
            <Link href="/case-study" className="transition hover:text-primary">Case study</Link>
            <Link href="/blog" className="transition hover:text-primary">Blog</Link>
            <Link href="/#faq" className="transition hover:text-primary">FAQ</Link>
          </nav>
          <Link href="/" aria-label="ClaimDesk home" className="lg:justify-self-center"><Logo /></Link>
          <div className="flex items-center justify-end gap-2">
            <Link href="/blog" className="hidden h-10 items-center whitespace-nowrap rounded-full border border-line px-3 text-sm font-bold text-soft sm:inline-flex lg:hidden">Blog</Link>
            <ThemeToggle className="border border-line !rounded-full" />
            <Link href="/#download" className="btn-grad inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-bold text-white"><Download className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Get the app</span><span className="sm:hidden">Get</span></Link>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="cloud relative overflow-hidden px-5 pb-8 pt-16">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><Logo /><p className="mt-4 max-w-sm text-sm text-muted">Cargo claims software for freight forwarders. Decision support only: letters are drafts to be checked before sending.</p></div>
        <nav aria-label="Product"><p className="text-xs font-bold uppercase tracking-widest text-faint">Product</p><ul className="mt-4 space-y-2 text-sm text-soft"><li><Link href="/#features" className="hover:text-primary">Features</Link></li><li><Link href="/#how" className="hover:text-primary">How it works</Link></li><li><Link href="/case-study" className="hover:text-primary">Case study</Link></li><li><Link href="/blog" className="hover:text-primary">Blog</Link></li><li><Link href="/#download" className="hover:text-primary">Download</Link></li></ul></nav>
        <nav aria-label="Coverage"><p className="text-xs font-bold uppercase tracking-widest text-faint">Coverage</p><ul className="mt-4 space-y-2 text-sm text-soft"><li>Air · Montreal</li><li>Road · CMR</li><li>Sea · Hague-Visby</li><li>UK · BIFA</li></ul></nav>
        <nav aria-label="Company"><p className="text-xs font-bold uppercase tracking-widest text-faint">Company</p><ul className="mt-4 space-y-2 text-sm text-soft"><li><Link href="/privacy" className="hover:text-primary">Privacy</Link></li><li><a href="mailto:hello@claimdesk.app" className="inline-flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4" aria-hidden /> Contact</a></li><li><Link href="/#faq" className="hover:text-primary">FAQ</Link></li></ul></nav>
      </div>
      <p className="watermark pointer-events-none mt-10 select-none whitespace-nowrap text-center text-[18vw] leading-none sm:text-[12rem]" aria-hidden>ClaimDesk · ClaimDesk</p>
      <p className="relative mx-auto -mt-4 max-w-6xl text-center text-xs text-faint">© {new Date().getFullYear()} ClaimDesk. Not legal advice.</p>
    </footer>
  );
}
