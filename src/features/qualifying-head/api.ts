import { apiClient } from "@/lib/api-client";
import { createMasterCrudApi } from "@/features/masters/api";
import type { ApiEnvelope } from "@/types/api";
import type {
  ImportSummary,
  QualifyingHead,
  QualifyingHeadPayload,
  QualifyingHeadTemplate,
  QualifyingHeadTemplatePayload,
} from "@/features/qualifying-head/types";

const QH_PREFIX = "/university/api/v1/qualifying_head";
const QHT_PREFIX = "/university/api/v1/qualifying_head_template";

function toFormData(payload: Partial<QualifyingHeadPayload>): FormData {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (key === "example_document_file") {
      if (value instanceof File) {
        formData.append("example_document", value);
      }
      return;
    }
    if (value === undefined) return;
    if (value === null) {
      formData.append(key, "");
      return;
    }
    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
      return;
    }
    formData.append(key, String(value));
  });
  return formData;
}

const baseQhApi = createMasterCrudApi<QualifyingHead, QualifyingHeadPayload>(QH_PREFIX);

export const qualifyingHeadApi = {
  ...baseQhApi,

  async create(payload: QualifyingHeadPayload): Promise<QualifyingHead> {
    if (payload.example_document_file instanceof File) {
      const res = await apiClient.post<ApiEnvelope<QualifyingHead>>(
        `${QH_PREFIX}/create`,
        toFormData(payload),
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data.data;
    }
    const { example_document_file: _unused, ...jsonPayload } = payload;
    void _unused;
    return baseQhApi.create(jsonPayload as QualifyingHeadPayload);
  },

  async update(id: number | string, payload: Partial<QualifyingHeadPayload>): Promise<QualifyingHead> {
    if (payload.example_document_file instanceof File) {
      const res = await apiClient.patch<ApiEnvelope<QualifyingHead>>(
        `${QH_PREFIX}/update/${id}`,
        toFormData(payload),
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data.data;
    }
    const { example_document_file: _unused, ...jsonPayload } = payload;
    void _unused;
    return baseQhApi.update(id, jsonPayload);
  },

  async importFile(file: File): Promise<ImportSummary> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post<ApiEnvelope<ImportSummary>>(
      `${QH_PREFIX}/import`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },

  async exportExcel(): Promise<Blob> {
    const res = await apiClient.get<Blob>(`${QH_PREFIX}/export`, {
      responseType: "blob",
    });
    return res.data;
  },
};

export const qualifyingHeadTemplateApi = createMasterCrudApi<
  QualifyingHeadTemplate,
  QualifyingHeadTemplatePayload
>(QHT_PREFIX);
