"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { BosForm } from "@/features/masters/forms/BosForm";

export default function EditBosPage() {
  return <EditPageWrapper>{(id) => <BosForm editId={id} />}</EditPageWrapper>;
}
