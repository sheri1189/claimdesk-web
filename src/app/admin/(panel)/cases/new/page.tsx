'use client';
import { PlusCircle } from 'lucide-react';
import { AdminHeader, Back, WithData } from '@/components/admin/kit';
import { CaseForm } from '@/components/admin/CaseForm';
import { Empty } from '@/components/ui';

export default function NewAdminCase() {
  const preset = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('org') ?? undefined : undefined;
  return (
    <>
      <Back href="/admin/cases" label="All cases" />
      <AdminHeader title="Add case" icon={PlusCircle} sub="Create a claim on behalf of any company." />
      <WithData>{(d) => d.orgRows.length === 0 ? <Empty title="No companies yet" text="Add a company first." /> : <CaseForm orgs={d.orgRows} presetOrg={preset} />}</WithData>
    </>
  );
}
