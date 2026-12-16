"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { ProgramWorkspace } from "@/features/program/components/ProgramWorkspace";

export default function EditProgramPage() {
  return <EditPageWrapper>{(id) => <ProgramWorkspace editId={id} />}</EditPageWrapper>;
}
