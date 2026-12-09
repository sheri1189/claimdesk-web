import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/ui';

export const metadata: Metadata = { title: 'Privacy' };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/"><Logo /></Link>
      <h1 className="mt-10 text-3xl font-extrabold tracking-tight">Privacy policy</h1>
      <p className="mt-2 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
        Template text. Replace the bracketed parts and have a lawyer review it before you launch.
      </p>
      <div className="mt-8 space-y-6 text-soft leading-relaxed">
        <section><h2 className="text-xl font-bold text-text">What we collect</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Account details: email, name and a password (stored hashed by the authentication provider).</li>
            <li>Company data you enter: cases, shipment details, notes, letters, payments and team members.</li>
            <li>Photos you choose to upload as claim evidence.</li>
            <li>Website visits: only the page, the referring site and the type of click (for example a download button). No cookies, no IP address and no personal identifier are stored for this. Browsers that send Do Not Track are not counted.</li>
          </ul></section>
        <section><h2 className="text-xl font-bold text-text">How it is used</h2><p className="mt-2">To run ClaimDesk for you and your team and to understand how the website is used. We do not sell your data.</p></section>
        <section><h2 className="text-xl font-bold text-text">Where it is stored</h2><p className="mt-2">In a database and private file storage hosted by Supabase [region]. Data is encrypted in transit. Access is limited to members of your company, and to authorised platform administrators for support.</p></section>
        <section><h2 className="text-xl font-bold text-text">Your choices</h2><p className="mt-2">You can edit or delete cases and photos in the app. To delete your account and data, email [contact email].</p></section>
        <section><h2 className="text-xl font-bold text-text">Contact</h2><p className="mt-2">[company name], [address], [contact email]</p></section>
      </div>
    </main>
  );
}
