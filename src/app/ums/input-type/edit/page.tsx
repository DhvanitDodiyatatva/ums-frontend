"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { InputTypeForm } from "@/features/masters/forms/InputTypeForm";

export default function EditInputTypePage() {
  return <EditPageWrapper>{(id) => <InputTypeForm editId={id} />}</EditPageWrapper>;
}
