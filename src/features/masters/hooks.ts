"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useToast } from "@/components/common/ToastProvider";
import type { ListQueryParams, MasterCrudApi } from "@/features/masters/api";
import {
  academicBatchApi,
  bosApi,
  departmentApi,
  eligibilityHeadApi,
  facultyApi,
  inputTypeApi,
  intakeQuotaApi,
} from "@/features/masters/api";
import type { ApiEnvelope } from "@/types/api";

export function extractApiErrorMessage(err: unknown, fallback = "Operation failed."): string {
  if (axios.isAxiosError<ApiEnvelope<unknown>>(err)) {
    const errors = err.response?.data?.errors;
    if (Array.isArray(errors) && errors.length > 0) {
      const first = errors[0];
      if (first?.detail) {
        if (Array.isArray(first.detail)) return String(first.detail[0]);
        return typeof first.detail === "string" ? first.detail : JSON.stringify(first.detail);
      }
    }
    return err.response?.data?.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
}

export function createMasterHooks<T, TPayload>(
  queryKey: string,
  entityLabel: string,
  api: MasterCrudApi<T, TPayload>
) {
  return {
    useList(params: ListQueryParams) {
      return useQuery({
        queryKey: [queryKey, "list", params],
        queryFn: () => api.list(params),
      });
    },

    useAll(extraParams?: Record<string, string | number | boolean>) {
      return useQuery({
        queryKey: [queryKey, "all", extraParams],
        queryFn: () => api.listAll(extraParams),
      });
    },

    useDetail(id: number | string | null) {
      return useQuery({
        queryKey: [queryKey, "detail", id],
        queryFn: () => api.getById(id as number | string),
        enabled: Boolean(id),
      });
    },

    useCreate() {
      const queryClient = useQueryClient();
      const { showSuccess, showError } = useToast();
      return useMutation({
        mutationFn: (payload: TPayload) => api.create(payload),
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: [queryKey] });
          showSuccess(`${entityLabel} created successfully.`);
        },
        onError: (err) => {
          showError(extractApiErrorMessage(err, `Failed to create ${entityLabel}.`));
        },
      });
    },

    useUpdate() {
      const queryClient = useQueryClient();
      const { showSuccess, showError } = useToast();
      return useMutation({
        mutationFn: ({ id, payload }: { id: number | string; payload: Partial<TPayload> }) =>
          api.update(id, payload),
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: [queryKey] });
          showSuccess(`${entityLabel} updated successfully.`);
        },
        onError: (err) => {
          showError(extractApiErrorMessage(err, `Failed to update ${entityLabel}.`));
        },
      });
    },

    useDelete() {
      const queryClient = useQueryClient();
      const { showSuccess, showError } = useToast();
      return useMutation({
        mutationFn: (id: number | string) => api.remove(id),
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: [queryKey] });
          showSuccess(`${entityLabel} deleted successfully.`);
        },
        onError: (err) => {
          showError(extractApiErrorMessage(err, `Failed to delete ${entityLabel}.`));
        },
      });
    },
  };
}

export const academicBatchHooks = createMasterHooks("academic-batch", "Academic Batch", academicBatchApi);
export const facultyHooks = createMasterHooks("faculty", "Faculty", facultyApi);
export const bosHooks = createMasterHooks("bos", "BOS", bosApi);
export const departmentHooks = createMasterHooks("department", "Department", departmentApi);
export const eligibilityHeadHooks = createMasterHooks("eligibility-head", "Eligibility Head", eligibilityHeadApi);
export const intakeQuotaHooks = createMasterHooks("intake-quota", "Intake Quota", intakeQuotaApi);
export const inputTypeHooks = createMasterHooks("input-type", "Input Type", inputTypeApi);
