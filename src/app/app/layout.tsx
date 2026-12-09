import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth';
import { Shell } from '@/components/app/Shell';

export const metadata: Metadata = { title: 'Workspace', robots: { index: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><Shell>{children}</Shell></AuthProvider>;
}
