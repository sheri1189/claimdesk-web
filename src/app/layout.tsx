import type { Metadata, Viewport } from 'next';
import './globals.css';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'ClaimDesk: cargo claims for freight forwarders', template: '%s | ClaimDesk' },
  description:
    'Track every cargo claim, never miss a notice deadline or time bar, and recover more. Deadlines, liability limits, evidence, letters and recoveries in one place.',
  applicationName: 'ClaimDesk',
  openGraph: {
    title: 'ClaimDesk: cargo claims for freight forwarders',
    description: 'Deadlines, liability limits, evidence, letters and recoveries in one place.',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#2F5BFF',
  width: 'device-width',
  initialScale: 1,
};

// Sets the saved theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem('claimdesk.theme');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark')}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
