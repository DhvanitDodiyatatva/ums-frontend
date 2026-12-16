"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { CourseGroupPolicyForm } from "@/features/course/forms/CourseGroupPolicyForm";

export default function EditCourseGroupPolicyPage() {
  return <EditPageWrapper>{(id) => <CourseGroupPolicyForm editId={id} />}</EditPageWrapper>;
}
