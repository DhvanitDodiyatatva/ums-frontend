import { apiClient } from "@/lib/api-client";
import type { ApiEnvelope, PaginatedData } from "@/types/api";
import type {
  BatchCarryForwardLog,
  BatchCarryForwardPayload,
  BatchCarryForwardResult,
} from "@/features/batch-carry-forward/types";

export const batchCarryForwardApi = {
  async submit(payload: BatchCarryForwardPayload): Promise<BatchCarryForwardResult> {
    const res = await apiClient.post<ApiEnvelope<BatchCarryForwardResult>>(
      "/university/api/v1/academic_batch_carry_forward/submit",
      payload
    );
    return res.data.data;
  },

  async history(params: {
    limit?: number;
    offset?: number;
    search?: string;
    ordering?: string;
  }): Promise<PaginatedData<BatchCarryForwardLog>> {
    const res = await apiClient.get<ApiEnvelope<PaginatedData<BatchCarryForwardLog>>>(
      "/university/api/v1/academic_batch_carry_forward/history",
      { params }
    );
    return res.data.data;
  },
};
