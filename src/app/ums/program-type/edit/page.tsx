"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { ProgramTypeForm } from "@/features/program/forms/ProgramTypeForm";

export default function EditProgramTypePage() {
  return <EditPageWrapper>{(id) => <ProgramTypeForm editId={id} />}</EditPageWrapper>;
}
