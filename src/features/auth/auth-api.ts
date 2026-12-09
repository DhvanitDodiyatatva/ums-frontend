import { apiClient } from "@/lib/api-client";
import type { ApiEnvelope, AuthTokensResponse, UserProfile } from "@/types/api";

export interface LoginPayload {
  identifier: string;
  password: string;
}

export async function loginApi(payload: LoginPayload): Promise<AuthTokensResponse> {
  const res = await apiClient.post<ApiEnvelope<AuthTokensResponse>>("/api/v1/auth/login/", payload);
  return res.data.data;
}

export async function fetchMeApi(): Promise<UserProfile> {
  const res = await apiClient.get<ApiEnvelope<UserProfile>>("/api/v1/auth/me/");
  return res.data.data;
}

export async function logoutApi(refresh: string | null): Promise<void> {
  await apiClient.post("/api/v1/auth/logout/", { refresh });
}
