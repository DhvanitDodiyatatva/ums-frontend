import { apiClient } from "@/lib/api-client";
import { createMasterCrudApi } from "@/features/masters/api";
import type { ImportSummary } from "@/features/qualifying-head/types";
import type { ApiEnvelope } from "@/types/api";
import type {
  Course,
  CourseEvaluationMatrix,
  CourseEvaluationMatrixPayload,
  CourseGroup,
  CourseGroupPayload,
  CourseGroupPolicy,
  CourseGroupPolicyPayload,
  CourseOfferingsResponse,
  CourseOutcomeItem,
  CoursePayload,
  CoursePracticalItem,
  CourseReferenceBookItem,
  CourseSupplementaryMaterialItem,
  CourseSyllabusItem,
} from "@/features/course/types";

const CG_PREFIX = "/university/api/v1/course_group";
const CGP_PREFIX = "/university/api/v1/course_group_policy";
const COURSE_PREFIX = "/university/api/v1/course";

function courseToFormData(payload: Partial<CoursePayload>): FormData {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (key === "syllabus_file") {
      if (value instanceof File) {
        formData.append("syllabus", value);
      }
      return;
    }
    if (value === undefined || value === null) return;
    formData.append(key, String(value));
  });
  return formData;
}

const baseCourseGroupApi = createMasterCrudApi<CourseGroup, CourseGroupPayload>(CG_PREFIX);
const baseCourseApi = createMasterCrudApi<Course, CoursePayload>(COURSE_PREFIX);

export const courseGroupApi = {
  ...baseCourseGroupApi,

  async exportExcel(): Promise<Blob> {
    const res = await apiClient.get<Blob>(`${CG_PREFIX}/export`, { responseType: "blob" });
    return res.data;
  },

  async importFile(file: File): Promise<ImportSummary> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post<ApiEnvelope<ImportSummary>>(`${CG_PREFIX}/import`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },
};

export const courseGroupPolicyApi = createMasterCrudApi<
  CourseGroupPolicy,
  CourseGroupPolicyPayload
>(CGP_PREFIX);

export const courseApi = {
  ...baseCourseApi,

  async create(payload: CoursePayload): Promise<Course> {
    if (payload.syllabus_file instanceof File) {
      const res = await apiClient.post<ApiEnvelope<Course>>(
        `${COURSE_PREFIX}/create`,
        courseToFormData(payload),
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data.data;
    }
    const { syllabus_file: _unused, ...jsonPayload } = payload;
    void _unused;
    return baseCourseApi.create(jsonPayload as CoursePayload);
  },

  async update(id: number | string, payload: Partial<CoursePayload>): Promise<Course> {
    if (payload.syllabus_file instanceof File) {
      const res = await apiClient.patch<ApiEnvelope<Course>>(
        `${COURSE_PREFIX}/update/${id}`,
        courseToFormData(payload),
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data.data;
    }
    const { syllabus_file: _unused, ...jsonPayload } = payload;
    void _unused;
    return baseCourseApi.update(id, jsonPayload);
  },

  async exportExcel(): Promise<Blob> {
    const res = await apiClient.get<Blob>(`${COURSE_PREFIX}/export`, { responseType: "blob" });
    return res.data;
  },

  async importFile(file: File): Promise<ImportSummary> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post<ApiEnvelope<ImportSummary>>(
      `${COURSE_PREFIX}/import`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },

  // Tab 1: Evaluation Matrix
  async listEvalMatrices(courseEncId: string): Promise<CourseEvaluationMatrix[]> {
    const res = await apiClient.get<ApiEnvelope<{ results: CourseEvaluationMatrix[] }>>(
      `/university/api/v1/course_eval_matrix/view/${encodeURIComponent(courseEncId)}`
    );
    return res.data.data.results;
  },
  async createEvalMatrix(payload: CourseEvaluationMatrixPayload): Promise<CourseEvaluationMatrix> {
    const res = await apiClient.post<ApiEnvelope<CourseEvaluationMatrix>>(
      "/university/api/v1/course_eval_matrix/create",
      payload
    );
    return res.data.data;
  },
  async updateEvalMatrix(
    encId: string,
    payload: Partial<CourseEvaluationMatrixPayload>
  ): Promise<CourseEvaluationMatrix> {
    const res = await apiClient.patch<ApiEnvelope<CourseEvaluationMatrix>>(
      `/university/api/v1/course_eval_matrix/update/${encodeURIComponent(encId)}`,
      payload
    );
    return res.data.data;
  },
  async deleteEvalMatrix(encId: string): Promise<void> {
    await apiClient.delete(`/university/api/v1/course_eval_matrix/delete/${encodeURIComponent(encId)}`);
  },

  // Tabs 2-6
  async getSyllabus(courseEncId: string): Promise<CourseSyllabusItem[]> {
    const res = await apiClient.get<ApiEnvelope<{ results: CourseSyllabusItem[] }>>(
      "/university/api/v1/course_syllabus_detail/view",
      { params: { course_id: courseEncId } }
    );
    return res.data.data.results;
  },
  async saveSyllabus(courseEncId: string, items: CourseSyllabusItem[]): Promise<CourseSyllabusItem[]> {
    const res = await apiClient.post<ApiEnvelope<{ results: CourseSyllabusItem[] }>>(
      "/university/api/v1/course_syllabus_detail/save",
      { course_id: courseEncId, items }
    );
    return res.data.data.results;
  },

  async getPracticals(courseEncId: string): Promise<CoursePracticalItem[]> {
    const res = await apiClient.get<ApiEnvelope<{ results: CoursePracticalItem[] }>>(
      "/university/api/v1/course_practical_tutorial_detail/view",
      { params: { course_id: courseEncId } }
    );
    return res.data.data.results;
  },
  async savePracticals(courseEncId: string, items: CoursePracticalItem[]): Promise<CoursePracticalItem[]> {
    const res = await apiClient.post<ApiEnvelope<{ results: CoursePracticalItem[] }>>(
      "/university/api/v1/course_practical_tutorial_detail/save",
      { course_id: courseEncId, items }
    );
    return res.data.data.results;
  },

  async getReferenceBooks(courseEncId: string): Promise<CourseReferenceBookItem[]> {
    const res = await apiClient.get<ApiEnvelope<{ results: CourseReferenceBookItem[] }>>(
      "/university/api/v1/course_reference_book/view",
      { params: { course_id: courseEncId } }
    );
    return res.data.data.results;
  },
  async saveReferenceBooks(
    courseEncId: string,
    items: CourseReferenceBookItem[]
  ): Promise<CourseReferenceBookItem[]> {
    const res = await apiClient.post<ApiEnvelope<{ results: CourseReferenceBookItem[] }>>(
      "/university/api/v1/course_reference_book/save",
      { course_id: courseEncId, items }
    );
    return res.data.data.results;
  },

  async getSupplementaryMaterials(courseEncId: string): Promise<CourseSupplementaryMaterialItem[]> {
    const res = await apiClient.get<ApiEnvelope<{ results: CourseSupplementaryMaterialItem[] }>>(
      "/university/api/v1/course_supplementary_learning_material/view",
      { params: { course_id: courseEncId } }
    );
    return res.data.data.results;
  },
  async saveSupplementaryMaterials(
    courseEncId: string,
    items: CourseSupplementaryMaterialItem[]
  ): Promise<CourseSupplementaryMaterialItem[]> {
    const res = await apiClient.post<ApiEnvelope<{ results: CourseSupplementaryMaterialItem[] }>>(
      "/university/api/v1/course_supplementary_learning_material/save",
      { course_id: courseEncId, items }
    );
    return res.data.data.results;
  },

  async getOutcomes(courseEncId: string): Promise<CourseOutcomeItem[]> {
    const res = await apiClient.get<ApiEnvelope<{ results: CourseOutcomeItem[] }>>(
      "/university/api/v1/course_outcome/view",
      { params: { course_id: courseEncId } }
    );
    return res.data.data.results;
  },
  async saveOutcomes(courseEncId: string, items: CourseOutcomeItem[]): Promise<CourseOutcomeItem[]> {
    const res = await apiClient.post<ApiEnvelope<{ results: CourseOutcomeItem[] }>>(
      "/university/api/v1/course_outcome/save",
      { course_id: courseEncId, items }
    );
    return res.data.data.results;
  },

  async getOfferings(
    courseEncId: string,
    params: { search?: string; limit?: number; offset?: number }
  ): Promise<CourseOfferingsResponse> {
    const res = await apiClient.get<ApiEnvelope<{ results: CourseOfferingsResponse }>>(
      `/university/api/v1/course_offerings/${encodeURIComponent(courseEncId)}`,
      { params }
    );
    return res.data.data.results;
  },
};
