"use client";

import { createMasterHooks } from "@/features/masters/hooks";
import { academicYearApi } from "@/features/academic-year/api";

export const academicYearHooks = createMasterHooks(
  "academic-year",
  "Academic Year",
  academicYearApi
);
