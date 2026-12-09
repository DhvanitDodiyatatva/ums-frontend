"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { EligibilityHeadForm } from "@/features/masters/forms/EligibilityHeadForm";

export default function EditEligibilityHeadPage() {
  return <EditPageWrapper>{(id) => <EligibilityHeadForm editId={id} />}</EditPageWrapper>;
}
