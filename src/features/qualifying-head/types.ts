import type { BaseAuditFields, EligibilityHead, InputType } from "@/features/masters/types";

export interface QualifyingHeadChoice {
  id: number;
  encrypted_id: string;
  name: string;
  is_approved: boolean;
}

export interface QualifyingHeadCompact {
  id: number;
  encrypted_id: string;
  name: string;
  label: string;
}

export interface QualifyingHead extends BaseAuditFields {
  name: string;
  label: string;
  description: string;
  note_for_students: string;
  input_type_id: number;
  input_type: InputType;
  preference_no: number;
  is_compulsory: boolean;
  is_document_upload_required: boolean;
  is_considered_in_merit: boolean;
  is_tie_breaker_evaluation_head: boolean;
  tie_breaker_evaluation_no: number | null;
  is_example_document: boolean;
  example_document: string | null;
  is_exempted_from_entrance_exam: boolean;
  is_template_compulsory: boolean;
  choice_data: QualifyingHeadChoice[];
  visible_head_on_true_data: QualifyingHeadCompact[];
  visible_head_on_false_data: QualifyingHeadCompact[];
}

export interface QualifyingHeadPayload {
  name: string;
  label: string;
  description: string;
  note_for_students: string;
  input_type_id: number;
  preference_no: number;
  is_approved: boolean;
  is_compulsory: boolean;
  is_document_upload_required: boolean;
  is_considered_in_merit: boolean;
  is_tie_breaker_evaluation_head: boolean;
  tie_breaker_evaluation_no: number | null;
  is_example_document: boolean;
  example_document_file?: File | null;
  clear_example_document?: boolean;
  is_exempted_from_entrance_exam: boolean;
  choices: string[];
  visible_head_on_true_ids: number[];
  visible_head_on_false_ids: number[];
}

export interface QualifyingHeadTemplate extends BaseAuditFields {
  name: string;
  display_preference_no: number;
  is_eligibility_dependent: boolean;
  is_employer: boolean;
  is_add_more: boolean;
  is_template_compulsory: boolean;
  is_required_for_merit: boolean;
  qualifying_head_data: QualifyingHeadCompact[];
  eligibility_head_data: EligibilityHead[];
}

export interface QualifyingHeadTemplatePayload {
  name: string;
  display_preference_no: number;
  is_approved: boolean;
  is_eligibility_dependent: boolean;
  is_employer: boolean;
  is_add_more: boolean;
  is_required_for_merit: boolean;
  qualifying_head_ids: number[];
  eligibility_head_ids: number[];
}

export interface ImportSummary {
  created_count: number;
  updated_count: number;
  errors: string[];
}
