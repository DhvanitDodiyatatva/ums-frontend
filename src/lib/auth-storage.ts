import type { UserProfile } from "@/types/api";

const ACCESS_TOKEN_KEY = "ums_access_token";
const REFRESH_TOKEN_KEY = "ums_refresh_token";
const USER_PROFILE_KEY = "ums_user_profile";

export const authStorage = {
  getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  getUser(): UserProfile | null {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(USER_PROFILE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },

  setSession(access: string, refresh: string, user?: UserProfile): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    if (user) {
      window.localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
    }
  },

  setAccessToken(access: string): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
  },

  clear(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_PROFILE_KEY);
  },
};
