export interface BatchCarryForwardPayload {
  from_academic_batch_id: number;
  to_academic_batch_id: number;
  is_mapped_course_carried_forward: boolean;
  program_ids: number[];
}

export interface BatchCarryForwardResult {
  from_academic_batch: string;
  to_academic_batch: string;
  is_mapped_course_carried_forward: boolean;
  programs_carried_count: number;
  programs_skipped_count: number;
  offerings_carried_count: number;
  offerings_skipped_count: number;
  log_id: number;
}

export interface BatchCarryForwardLog {
  id: number;
  encrypted_id: string;
  from_academic_batch_id: number;
  from_academic_batch_name: string;
  to_academic_batch_id: number;
  to_academic_batch_name: string;
  is_mapped_course_carried_forward: boolean;
  programs_carried_count: number;
  programs_skipped_count: number;
  offerings_carried_count: number;
  offerings_skipped_count: number;
  executed_by_name: string;
  created_at: string;
}
