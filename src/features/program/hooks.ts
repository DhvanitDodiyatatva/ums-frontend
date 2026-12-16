"use client";

import { createMasterHooks } from "@/features/masters/hooks";
import {
  programApi,
  programLevelApi,
  programTypeApi,
} from "@/features/program/api";

export const programLevelHooks = createMasterHooks(
  "program-level",
  "Program Level",
  programLevelApi
);

export const programTypeHooks = createMasterHooks(
  "program-type",
  "Program Type",
  programTypeApi
);

export const programHooks = createMasterHooks("program", "Program", programApi);
