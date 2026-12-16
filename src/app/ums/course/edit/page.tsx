"use client";

import { EditPageWrapper } from "@/components/common/EditPageWrapper";
import { CourseWorkspace } from "@/features/course/components/CourseWorkspace";

export default function EditCoursePage() {
  return <EditPageWrapper>{(id) => <CourseWorkspace editId={id} />}</EditPageWrapper>;
}
