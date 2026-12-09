"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { AcademicBatchForm } from "@/features/masters/forms/AcademicBatchForm";

export default function EditAcademicBatchPage() {
  return <EditPageWrapper>{(id) => <AcademicBatchForm editId={id} />}</EditPageWrapper>;
}
