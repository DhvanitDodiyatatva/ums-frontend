"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { FacultyForm } from "@/features/masters/forms/FacultyForm";

export default function EditFacultyPage() {
  return <EditPageWrapper>{(id) => <FacultyForm editId={id} />}</EditPageWrapper>;
}
