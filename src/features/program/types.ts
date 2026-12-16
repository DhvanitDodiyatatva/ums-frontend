import type {
  AcademicBatch,
  BaseAuditFields,
  EligibilityHead,
  IntakeQuota,
} from "@/features/masters/types";

export interface ProgramLevel extends BaseAuditFields {
  name: string;
  display_order: number;
  is_phd: boolean;
  enrollment_level_code: string;
}

export interface ProgramLevelPayload {
  name: string;
  display_order: number;
  is_phd: boolean;
  enrollment_level_code: string;
  is_approved: boolean;
}

export interface ProgramType extends BaseAuditFields {
  name: string;
  program_level_id: number;
  program_level: ProgramLevel;
  is_merit_based: boolean;
  is_phd: boolean;
}

export interface ProgramTypePayload {
  name: string;
  program_level_id: number;
  is_merit_based: boolean;
  is_phd: boolean;
  is_approved: boolean;
}

export interface ProgramSpecializationItem {
  id?: number;
  name: string;
  marksheet_display_name: string;
}

export interface ProgramExitLevelItem {
  id?: number;
  qualification_title: string;
}

export interface Program extends BaseAuditFields {
  image: string | null;
  name: string;
  degree_name: string;
  degree_name_line_two: string;
  degree_name_line_three: string;
  degree_name_line_four: string;
  description: string;
  code: string;
  enrollment_program_code: string;
  short_name: string;
  no_of_years: number;
  program_terms: number;
  max_program_terms_to_be_carried: number;
  program_term_duration: string;
  exam_marksheet_prefix: string;
  marksheet_special_subject: string;
  is_merit_based: boolean;
  is_core_elective_course_included: boolean;
  is_major_minor_course_included: boolean;
  is_minor_degree: boolean;
  total_credits: string | number | null;
  required_credits_for_degree: string | number;
  result_methodology: "Grade Based" | "Marks Based";
  program_bifurcation_type: "Specialization" | "Branch" | "Subject" | "None";
  degree_file_number: number | null;
  degree_subject_type: "None" | "Major" | "Minor" | "Special";
  degree_special_subject: string;
  degree_sequence_number: number | null;
  is_combined_degree: boolean;
  is_special_term_granting: boolean;
  is_parallel_learning_allowed: boolean;
  is_integrated_degree: boolean;
  is_direct_enrollment_allowed: boolean;
  is_only_for_admission_purpose: boolean;
  is_multiple_admission_batches_per_year: boolean;
  is_display_ncte_code_marksheet: boolean;
  is_display_special_course_marksheet: boolean;
  is_display_csv_special_course_marksheet: boolean;
  is_display_ext_int_marks_marksheet: boolean;
  is_age_factor_for_admission: boolean;
  minimum_age_for_admission: number | null;
  is_nep: boolean;
  is_quota_intake_enabled: boolean;
  intake: number | null;
  intake_quota_id: number | null;
  program_intake_data: IntakeQuota | null;
  department_id: number;
  department_name: string;
  faculty_id: number;
  faculty_data: { id: number; name: string; code: string };
  program_level_id: number | null;
  program_level_name: string;
  program_type_id: number | null;
  program_type_name: string;
  eligibility_head_data: EligibilityHead[];
  qualifying_head_template_data: Array<{ id: number; encrypted_id: string; name: string }>;
  program_specializations_data: ProgramSpecializationItem[];
  program_exit_level_data: ProgramExitLevelItem[];
  academic_batch_data: AcademicBatch[];
}

export interface ProgramBasic {
  id: number;
  encrypted_id: string;
  name: string;
  code: string;
  short_name: string;
  degree_name: string;
  no_of_years: number;
  program_terms: number;
  is_approved: boolean;
}

export interface ProgramPayload {
  faculty_id: number;
  department_id: number;
  name: string;
  code: string;
  enrollment_program_code: string;
  short_name: string;
  description: string;
  is_approved: boolean;
  is_merit_based: boolean;
  is_core_elective_course_included: boolean;
  is_major_minor_course_included: boolean;
  no_of_years: number;
  program_terms: number;
  max_program_terms_to_be_carried: number;
  program_term_duration: string;
  program_level_id: number | null;
  program_type_id: number | null;
  eligibility_head_ids: number[];
  is_quota_intake_enabled: boolean;
  intake_quota_id: number | null;
  exam_marksheet_prefix: string;
  marksheet_special_subject: string;
  is_display_ext_int_marks_marksheet: boolean;
  is_display_ncte_code_marksheet: boolean;
  is_display_special_course_marksheet: boolean;
  is_display_csv_special_course_marksheet: boolean;
  qualifying_head_template_ids: number[];
  academic_batch_ids: number[];
  degree_name: string;
  degree_name_line_two: string;
  degree_name_line_three: string;
  degree_name_line_four: string;
  total_credits: number | null;
  required_credits_for_degree: number;
  result_methodology: string;
  program_bifurcation_type: string;
  degree_file_number: number | null;
  degree_subject_type: string;
  degree_special_subject: string;
  degree_sequence_number: number | null;
  is_combined_degree: boolean;
  is_special_term_granting: boolean;
  is_parallel_learning_allowed: boolean;
  is_integrated_degree: boolean;
  is_direct_enrollment_allowed: boolean;
  is_only_for_admission_purpose: boolean;
  is_multiple_admission_batches_per_year: boolean;
  is_age_factor_for_admission: boolean;
  minimum_age_for_admission: number | null;
  is_nep: boolean;
  program_specializations: ProgramSpecializationItem[];
  program_exit_levels: ProgramExitLevelItem[];
  image_file?: File | null;
  clear_image?: boolean;
}
