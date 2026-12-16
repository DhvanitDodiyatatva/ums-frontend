import type { BaseAuditFields } from "@/features/masters/types";

export interface CourseGroup extends BaseAuditFields {
  name: string;
  proposed_status: string;
  is_bos: boolean;
}

export interface CourseGroupPayload {
  name: string;
  is_approved: boolean;
}

export interface CourseGroupPolicy extends BaseAuditFields {
  course_group_id: number;
  course_group_name: string;
  name: string;
  min_courses: number;
  max_courses: number;
  proposed_status: string;
  is_bos: boolean;
}

export interface CourseGroupPolicyPayload {
  name: string;
  course_group_id: number;
  min_courses: number;
  max_courses: number;
  is_approved: boolean;
}

export interface CourseEvaluationMatrix extends BaseAuditFields {
  course: number;
  name: string;
  theory_hrs_per_week: string | number;
  practical_hrs_per_week: string | number;
  tutorial_hrs_per_week: string | number;
  credits: string | number;
  external_theory_exam_hrs: string | number;
  external_practical_exam_hrs: string | number;
  internal_total_theory_marks: string | number;
  internal_passing_theory_marks: string | number;
  external_total_theory_marks: string | number;
  external_passing_theory_marks: string | number;
  internal_total_practical_marks: string | number;
  internal_passing_practical_marks: string | number;
  external_total_practical_marks: string | number;
  external_passing_practical_marks: string | number;
  final_total_marks: string | number;
  final_passing_marks: string | number;
  head_combined_credit: boolean;
}

export interface CourseEvaluationMatrixPayload {
  course_encrypted_id?: string;
  name: string;
  theory_hrs_per_week: number;
  practical_hrs_per_week: number;
  tutorial_hrs_per_week: number;
  credits: number;
  external_theory_exam_hrs: number;
  external_practical_exam_hrs: number;
  internal_total_theory_marks: number;
  internal_passing_theory_marks: number;
  external_total_theory_marks: number;
  external_passing_theory_marks: number;
  internal_total_practical_marks: number;
  internal_passing_practical_marks: number;
  external_total_practical_marks: number;
  external_passing_practical_marks: number;
  final_total_marks: number;
  final_passing_marks: number;
  is_approved: boolean;
}

export interface Course extends BaseAuditFields {
  name: string;
  code: string;
  short_name: string;
  display_code: string;
  marksheet_name: string;
  paper_effective_year: string;
  specialization: string;
  pass_letter: string;
  fail_letter: string;
  description: string;
  course_objective: string;
  pedagogy: string;
  syllabus: string | null;
  syllabus_text: string;
  is_practical: boolean;
  is_internal: boolean;
  is_calculated_for_gpa: boolean;
  is_only_fail_pass: boolean;
  is_head_level_combined_credit: boolean;
  faculty_id: number;
  faculty_name: string;
  bos_id: number;
  bos_name: string;
  proposed_status: string;
  evaluation_matrix: CourseEvaluationMatrix[];
}

export interface CoursePayload {
  name: string;
  code: string;
  short_name: string;
  display_code: string;
  marksheet_name: string;
  paper_effective_year: string;
  specialization: string;
  pass_letter: string;
  fail_letter: string;
  course_objective: string;
  pedagogy: string;
  faculty_id: number;
  bos_id: number;
  is_approved: boolean;
  is_practical: boolean;
  is_internal: boolean;
  is_calculated_for_gpa: boolean;
  is_only_fail_pass: boolean;
  is_head_level_combined_credit: boolean;
  syllabus_file?: File | null;
  clear_syllabus?: boolean;
}

export interface CourseSyllabusItem {
  id?: number;
  encrypted_id?: string;
  content: string;
  content_hours: number | string;
}

export interface CoursePracticalItem {
  id?: number;
  encrypted_id?: string;
  content: string;
  content_hours: number | string | null;
}

export interface CourseReferenceBookItem {
  id?: number;
  book_name: string;
  reference_link: string;
}

export interface CourseSupplementaryMaterialItem {
  id?: number;
  name: string;
  material_link: string;
}

export interface CourseOutcomeItem {
  id?: number;
  statement: string;
  weightage: number | string;
  syllabus_detail_ids: number[];
  practical_tutorial_ids: number[];
}

export interface CourseOfferingRow {
  id: number;
  encrypted_id: string;
  academic_batch_id: number;
  academic_batch_name: string;
  program_name: string;
  program_code: string;
  program_level_name: string;
  term_number: number;
  term_name: string;
  is_core: boolean;
  is_elective: boolean;
  is_open_elective: boolean;
  is_university_elective: boolean;
  course_group_policy_name: string;
}

export interface CourseOfferingsResponse {
  course_name: string;
  course_code: string;
  count: number;
  offerings: CourseOfferingRow[];
}
