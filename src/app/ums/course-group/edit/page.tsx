"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { CourseGroupForm } from "@/features/course/forms/CourseGroupForm";

export default function EditCourseGroupPage() {
  return <EditPageWrapper>{(id) => <CourseGroupForm editId={id} />}</EditPageWrapper>;
}
