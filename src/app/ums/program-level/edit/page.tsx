"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { ProgramLevelForm } from "@/features/program/forms/ProgramLevelForm";

export default function EditProgramLevelPage() {
  return <EditPageWrapper>{(id) => <ProgramLevelForm editId={id} />}</EditPageWrapper>;
}
