import { z } from "zod";

export const programSchema = z.object({
  // Tab 0
  faculty_id: z.number({ required_error: "Faculty Name is required" }).min(1, "Faculty Name is required"),
  department_id: z.number({ required_error: "Department Name is required" }).min(1, "Department Name is required"),
  name: z.string().trim().min(1, "Program Name is required"),
  code: z.string().trim().min(1, "Program Display Code is required"),
  enrollment_program_code: z.string().optional(),
  short_name: z.string().trim().min(1, "Program Short Name is required"),
  description: z.string().optional(),
  academic_batch_ids: z.array(z.number()),
  is_approved: z.boolean(),
  is_merit_based: z.boolean(),
  is_core_elective_course_included: z.boolean(),
  is_major_minor_course_included: z.boolean(),

  // Tab 1
  no_of_years: z.coerce.number().int().min(1, "Number of Years must be >= 1"),
  program_terms: z.coerce.number().int().min(1, "Program Terms must be >= 1"),
  max_program_terms_to_be_carried: z.coerce.number().int().min(1, "Max Program Term must be >= 1"),
  program_term_duration: z.string().optional(),
  program_level_id: z.number().nullable(),
  program_type_id: z.number().nullable(),

  // Tab 2
  eligibility_head_ids: z.array(z.number()),
  is_quota_intake_enabled: z.boolean(),
  intake_quota_id: z.number().nullable(),

  // Tab 3
  exam_marksheet_prefix: z.string().optional(),
  marksheet_special_subject: z.string().optional(),
  is_display_ext_int_marks_marksheet: z.boolean(),
  is_display_ncte_code_marksheet: z.boolean(),
  is_display_special_course_marksheet: z.boolean(),
  is_display_csv_special_course_marksheet: z.boolean(),

  // Tab 4
  qualifying_head_template_ids: z.array(z.number()),

  // Tab 5
  degree_name: z.string().optional(),
  degree_name_line_two: z.string().optional(),
  degree_name_line_three: z.string().optional(),
  degree_name_line_four: z.string().optional(),
  total_credits: z.string().optional(),
  required_credits_for_degree: z.coerce.number().min(0, "Minimum Credits must be >= 0"),
  result_methodology: z.enum(["Grade Based", "Marks Based"]),
  program_bifurcation_type: z.enum(["Specialization", "Branch", "Subject", "None"]),
  degree_file_number: z.string().optional(),
  degree_subject_type: z.enum(["None", "Major", "Minor", "Special"]),
  degree_special_subject: z.string().optional(),
  degree_sequence_number: z.string().optional(),
  is_combined_degree: z.boolean(),
  is_special_term_granting: z.boolean(),
  is_parallel_learning_allowed: z.boolean(),
  is_integrated_degree: z.boolean(),
  is_direct_enrollment_allowed: z.boolean(),
  is_only_for_admission_purpose: z.boolean(),
  is_multiple_admission_batches_per_year: z.boolean(),
  is_age_factor_for_admission: z.boolean(),
  minimum_age_for_admission: z.string().optional(),
  is_nep: z.boolean(),
  program_specializations: z.array(
    z.object({
      name: z.string(),
      marksheet_display_name: z.string(),
    })
  ),
  program_exit_levels: z.array(
    z.object({
      qualification_title: z.string(),
    })
  ),
});

export type ProgramFormValues = z.infer<typeof programSchema>;

export const DEFAULT_PROGRAM_VALUES: ProgramFormValues = {
  faculty_id: 0,
  department_id: 0,
  name: "",
  code: "",
  enrollment_program_code: "",
  short_name: "",
  description: "",
  academic_batch_ids: [],
  is_approved: true,
  is_merit_based: false,
  is_core_elective_course_included: false,
  is_major_minor_course_included: false,
  no_of_years: 1,
  program_terms: 2,
  max_program_terms_to_be_carried: 2,
  program_term_duration: "6 Months",
  program_level_id: null,
  program_type_id: null,
  eligibility_head_ids: [],
  is_quota_intake_enabled: false,
  intake_quota_id: null,
  exam_marksheet_prefix: "",
  marksheet_special_subject: "",
  is_display_ext_int_marks_marksheet: false,
  is_display_ncte_code_marksheet: false,
  is_display_special_course_marksheet: false,
  is_display_csv_special_course_marksheet: false,
  qualifying_head_template_ids: [],
  degree_name: "",
  degree_name_line_two: "",
  degree_name_line_three: "",
  degree_name_line_four: "",
  total_credits: "",
  required_credits_for_degree: 0,
  result_methodology: "Grade Based",
  program_bifurcation_type: "None",
  degree_file_number: "",
  degree_subject_type: "None",
  degree_special_subject: "",
  degree_sequence_number: "",
  is_combined_degree: false,
  is_special_term_granting: false,
  is_parallel_learning_allowed: false,
  is_integrated_degree: false,
  is_direct_enrollment_allowed: false,
  is_only_for_admission_purpose: false,
  is_multiple_admission_batches_per_year: false,
  is_age_factor_for_admission: false,
  minimum_age_for_admission: "",
  is_nep: false,
  program_specializations: [],
  program_exit_levels: [],
};

export const PROGRAM_TAB_LABELS = [
  "Add Program",
  "Program Duration",
  "Eligibility & Quota",
  "Marksheet Exam",
  "Qualifying Head Template",
  "Degree Program",
];
