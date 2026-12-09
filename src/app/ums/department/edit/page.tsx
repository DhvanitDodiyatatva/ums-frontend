"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { DepartmentForm } from "@/features/masters/forms/DepartmentForm";

export default function EditDepartmentPage() {
  return <EditPageWrapper>{(id) => <DepartmentForm editId={id} />}</EditPageWrapper>;
}
