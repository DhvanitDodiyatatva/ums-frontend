export interface AcademicYear {
  id: number;
  encrypted_id: string;
  name: string;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
}

export interface AcademicYearPayload {
  name: string;
  start_date: string;
  end_date: string;
}
