'use client';
import { Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AdminHeader, Back } from '@/components/admin/kit';
import { CompanyForm } from '@/components/admin/CompanyForm';

export default function NewCompany() {
  const router = useRouter();
  return (
    <>
      <Back href="/admin/organizations" label="All companies" />
      <AdminHeader title="Add company" icon={Building2} sub="You can add members and cases afterwards." />
      <div className="max-w-xl"><CompanyForm onDone={(id) => router.push(`/admin/organizations/${id}`)} /></div>
    </>
  );
}
