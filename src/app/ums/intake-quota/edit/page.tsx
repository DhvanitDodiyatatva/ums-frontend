"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { IntakeQuotaForm } from "@/features/masters/forms/IntakeQuotaForm";

export default function EditIntakeQuotaPage() {
  return <EditPageWrapper>{(id) => <IntakeQuotaForm editId={id} />}</EditPageWrapper>;
}
