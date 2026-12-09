import { apiClient } from "@/lib/api-client";
import type { ApiEnvelope, PaginatedData } from "@/types/api";
import type {
  AcademicBatch,
  AcademicBatchPayload,
  BoardOfStudies,
  BoardOfStudiesPayload,
  Department,
  DepartmentPayload,
  EligibilityHead,
  EligibilityHeadPayload,
  Faculty,
  FacultyPayload,
  InputType,
  InputTypePayload,
  IntakeQuota,
  IntakeQuotaPayload,
} from "@/features/masters/types";

export interface ListQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
  is_approved?: "all" | "true" | "false";
  [key: string]: string | number | boolean | undefined;
}

export interface MasterCrudApi<T, TPayload> {
  list: (params?: ListQueryParams) => Promise<PaginatedData<T>>;
  listAll: (extraParams?: Record<string, string | number | boolean>) => Promise<T[]>;
  getById: (id: number | string) => Promise<T>;
  create: (payload: TPayload) => Promise<T>;
  update: (id: number | string, payload: Partial<TPayload>) => Promise<T>;
  remove: (id: number | string) => Promise<void>;
}

export function createMasterCrudApi<T, TPayload>(basePrefix: string): MasterCrudApi<T, TPayload> {
  return {
    async list(params = {}) {
      const res = await apiClient.get<ApiEnvelope<PaginatedData<T>>>(`${basePrefix}/view`, {
        params,
      });
      return res.data.data;
    },

    async listAll(extraParams = {}) {
      const res = await apiClient.get<ApiEnvelope<PaginatedData<T>>>(`${basePrefix}/view`, {
        params: { all: true, ...extraParams },
      });
      return res.data.data.results;
    },

    async getById(id) {
      const res = await apiClient.get<ApiEnvelope<{ results: T }>>(`${basePrefix}/view/${id}`);
      return res.data.data.results;
    },

    async create(payload) {
      const res = await apiClient.post<ApiEnvelope<T>>(`${basePrefix}/create`, payload);
      return res.data.data;
    },

    async update(id, payload) {
      const res = await apiClient.patch<ApiEnvelope<T>>(`${basePrefix}/update/${id}`, payload);
      return res.data.data;
    },

    async remove(id) {
      await apiClient.delete(`${basePrefix}/delete/${id}`);
    },
  };
}

export const academicBatchApi = createMasterCrudApi<AcademicBatch, AcademicBatchPayload>(
  "/university/api/v1/academic_batch"
);
export const facultyApi = createMasterCrudApi<Faculty, FacultyPayload>(
  "/university/api/v1/faculty"
);
export const bosApi = createMasterCrudApi<BoardOfStudies, BoardOfStudiesPayload>(
  "/university/api/v1/bos"
);
export const departmentApi = createMasterCrudApi<Department, DepartmentPayload>(
  "/university/api/v1/department"
);
export const eligibilityHeadApi = createMasterCrudApi<EligibilityHead, EligibilityHeadPayload>(
  "/university/api/v1/eligibility_head"
);
export const intakeQuotaApi = createMasterCrudApi<IntakeQuota, IntakeQuotaPayload>(
  "/university/api/v1/intake_quota"
);
export const inputTypeApi = createMasterCrudApi<InputType, InputTypePayload>(
  "/university/api/v1/input_type"
);
