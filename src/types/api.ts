export interface ApiErrorItem {
  field?: string;
  detail: unknown;
}

export interface ApiEnvelope<T> {
  message: string;
  success: boolean;
  errors: ApiErrorItem[];
  status_code: number;
  data: T;
}

export interface PaginatedData<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: string;
  role_display: string;
  is_active: boolean;
}

export interface AuthTokensResponse {
  access: string;
  refresh: string;
  user: UserProfile;
}
