import { apiClient } from "@/lib/api-client";
import { createMasterCrudApi } from "@/features/masters/api";
import type { ImportSummary } from "@/features/qualifying-head/types";
import type { ApiEnvelope, PaginatedData } from "@/types/api";
import type {
  Program,
  ProgramBasic,
  ProgramLevel,
  ProgramLevelPayload,
  ProgramPayload,
  ProgramType,
  ProgramTypePayload,
} from "@/features/program/types";

const LEVEL_PREFIX = "/university/api/v1/program_level";
const TYPE_PREFIX = "/university/api/v1/program_type";
const PROGRAM_PREFIX = "/university/api/v1/program";

function programToFormData(payload: Partial<ProgramPayload>): FormData {
  const formData = new FormData();
  const jsonKeys = new Set([
    "eligibility_head_ids",
    "qualifying_head_template_ids",
    "academic_batch_ids",
    "program_specializations",
    "program_exit_levels",
  ]);

  Object.entries(payload).forEach(([key, value]) => {
    if (key === "image_file") {
      if (value instanceof File) {
        formData.append("image", value);
      }
      return;
    }
    if (value === undefined) return;
    if (value === null) {
      formData.append(key, "");
      return;
    }
    if (jsonKeys.has(key)) {
      formData.append(key, JSON.stringify(value));
      return;
    }
    formData.append(key, String(value));
  });
  return formData;
}

const baseProgramApi = createMasterCrudApi<Program, ProgramPayload>(PROGRAM_PREFIX);

export const programLevelApi = createMasterCrudApi<ProgramLevel, ProgramLevelPayload>(LEVEL_PREFIX);
export const programTypeApi = createMasterCrudApi<ProgramType, ProgramTypePayload>(TYPE_PREFIX);

export const programApi = {
  ...baseProgramApi,

  async create(payload: ProgramPayload): Promise<Program> {
    if (payload.image_file instanceof File) {
      const res = await apiClient.post<ApiEnvelope<Program>>(
        `${PROGRAM_PREFIX}/create`,
        programToFormData(payload),
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data.data;
    }
    const { image_file: _unused, ...jsonPayload } = payload;
    void _unused;
    return baseProgramApi.create(jsonPayload as ProgramPayload);
  },

  async update(id: number | string, payload: Partial<ProgramPayload>): Promise<Program> {
    if (payload.image_file instanceof File) {
      const res = await apiClient.patch<ApiEnvelope<Program>>(
        `${PROGRAM_PREFIX}/update/${id}`,
        programToFormData(payload),
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data.data;
    }
    const { image_file: _unused, ...jsonPayload } = payload;
    void _unused;
    return baseProgramApi.update(id, jsonPayload);
  },

  async listBasicByBatch(batchId: number): Promise<ProgramBasic[]> {
    const res = await apiClient.get<ApiEnvelope<PaginatedData<ProgramBasic>>>(
      `${PROGRAM_PREFIX}/view`,
      { params: { fields: "basic", academic_batch_id: batchId, all: true } }
    );
    return res.data.data.results;
  },

  async exportExcel(): Promise<Blob> {
    const res = await apiClient.get<Blob>(`${PROGRAM_PREFIX}/export`, { responseType: "blob" });
    return res.data;
  },

  async importFile(file: File): Promise<ImportSummary> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post<ApiEnvelope<ImportSummary>>(
      `${PROGRAM_PREFIX}/import`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },
};
