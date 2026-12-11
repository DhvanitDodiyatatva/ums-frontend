"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { QualifyingHeadForm } from "@/features/qualifying-head/forms/QualifyingHeadForm";

export default function EditQualifyingHeadPage() {
  return <EditPageWrapper>{(id) => <QualifyingHeadForm editId={id} />}</EditPageWrapper>;
}
