"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { AcademicYearForm } from "@/features/academic-year/forms/AcademicYearForm";

export default function EditAcademicYearPage() {
  return <EditPageWrapper>{(id) => <AcademicYearForm editId={id} />}</EditPageWrapper>;
}
