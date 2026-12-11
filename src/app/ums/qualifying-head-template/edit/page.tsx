"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { QualifyingHeadTemplateForm } from "@/features/qualifying-head/forms/QualifyingHeadTemplateForm";

export default function EditQualifyingHeadTemplatePage() {
  return (
    <EditPageWrapper>
      {(id) => <QualifyingHeadTemplateForm editId={id} />}
    </EditPageWrapper>
  );
}
