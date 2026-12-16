"use client";

import { createMasterHooks } from "@/features/masters/hooks";
import {
  courseApi,
  courseGroupApi,
  courseGroupPolicyApi,
} from "@/features/course/api";

export const courseGroupHooks = createMasterHooks(
  "course-group",
  "Course Group",
  courseGroupApi
);

export const courseGroupPolicyHooks = createMasterHooks(
  "course-group-policy",
  "Course Group Policy",
  courseGroupPolicyApi
);

export const courseHooks = createMasterHooks("course", "Course", courseApi);
