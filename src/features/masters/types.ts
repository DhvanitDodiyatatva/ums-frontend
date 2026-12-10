export interface BaseAuditFields {
  id: number;
  encrypted_id: string;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

export interface AcademicBatch extends BaseAuditFields {
  name: string;
  start_date: string;
  end_date: string;
}

export interface AcademicBatchPayload {
  name: string;
  start_date: string;
  end_date: string;
  is_approved: boolean;
}

export interface Faculty extends BaseAuditFields {
  name: string;
  code: string;
  short_name: string;
  degree_code: string;
  degree_sequence_number: number | null;
}

export interface FacultyPayload {
  name: string;
  code: string;
  short_name: string;
  degree_code: string;
  degree_sequence_number: number | null;
  is_approved: boolean;
}

export interface BoardOfStudies extends BaseAuditFields {
  name: string;
  faculty_id: number;
  faculty_name: string;
  description: string;
  bos_chair: string;
  bos_member: string;
}

export interface BoardOfStudiesPayload {
  name: string;
  faculty_id: number;
  description: string;
  bos_chair: string;
  bos_member: string;
  is_approved: boolean;
}

export interface Department extends BaseAuditFields {
  name: string;
  code: string;
  faculty_id: number | null;
  faculty_name: string;
  is_academic_department: boolean;
  is_university: boolean;
}

export interface DepartmentPayload {
  name: string;
  code: string;
  faculty_id: number | null;
  is_academic_department: boolean;
  is_university: boolean;
  is_approved: boolean;
}

export interface EligibilityHead extends BaseAuditFields {
  name: string;
  approval_date: string | null;
}

export interface EligibilityHeadPayload {
  name: string;
  is_approved: boolean;
}

export interface IntakeQuota extends BaseAuditFields {
  name: string;
  code: string;
  percentage: string | number | null;
}

export interface IntakeQuotaPayload {
  name: string;
  code: string;
  percentage: number | null;
  is_approved: boolean;
}

export interface InputType extends BaseAuditFields {
  name: string;
  short_code: string;
  is_multiple_selection: boolean;
  is_choice: boolean;
}

export interface InputTypePayload {
  name: string;
  short_code: string;
  is_multiple_selection: boolean;
  is_choice: boolean;
  is_approved: boolean;
}
