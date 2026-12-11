"use client";

import { createMasterHooks } from "@/features/masters/hooks";
import {
  qualifyingHeadApi,
  qualifyingHeadTemplateApi,
} from "@/features/qualifying-head/api";

export const qualifyingHeadHooks = createMasterHooks(
  "qualifying-head",
  "Qualifying Head",
  qualifyingHeadApi
);

export const qualifyingHeadTemplateHooks = createMasterHooks(
  "qualifying-head-template",
  "Qualifying Head Template",
  qualifyingHeadTemplateApi
);
