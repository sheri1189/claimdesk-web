'use client';
import { Pencil } from 'lucide-react';
import { useParams } from 'next/navigation';
import { AdminHeader, Back, WithData } from '@/components/admin/kit';
import { CaseForm } from '@/components/admin/CaseForm';
import { Empty } from '@/components/ui';

export default function EditAdminCase() {
  const { id } = useParams<{ id: string }>();
  return (
    <WithData>{(d) => {
      const c = d.cases.find((x) => x.id === id);
      if (!c) return <Empty title="Case not found" />;
      return (<><Back href={`/admin/cases/${id}`} label="Back to case" /><AdminHeader title={`Edit ${c.reference}`} icon={Pencil} sub={c.title} /><CaseForm initial={c} orgs={d.orgRows} /></>);
    }}</WithData>
  );
}
