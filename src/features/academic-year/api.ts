import { createMasterCrudApi } from "@/features/masters/api";
import type { AcademicYear, AcademicYearPayload } from "@/features/academic-year/types";

export const academicYearApi = createMasterCrudApi<AcademicYear, AcademicYearPayload>(
  "/university/api/v1/academicyear"
);
