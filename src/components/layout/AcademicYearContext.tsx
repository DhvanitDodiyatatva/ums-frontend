"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/features/auth/AuthContext";
import type { ApiEnvelope, PaginatedData } from "@/types/api";

export interface AcademicYearOption {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
}

interface AcademicYearContextValue {
  academicYears: AcademicYearOption[];
  selectedAcademicYearId: number | "";
  setSelectedAcademicYearId: (id: number | "") => void;
  reloadAcademicYears: () => Promise<void>;
}

const AcademicYearContext = createContext<AcademicYearContextValue | undefined>(undefined);

export function AcademicYearProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([]);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | "">("");

  const reloadAcademicYears = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await apiClient.get<ApiEnvelope<PaginatedData<AcademicYearOption>>>(
        "/university/api/v1/academicyear/view?limit=100"
      );
      const items = res.data?.data?.results || [];
      setAcademicYears(items);
      if (items.length > 0 && selectedAcademicYearId === "") {
        setSelectedAcademicYearId(items[0].id);
      }
    } catch {
      // Academic Year endpoints are introduced in Phase 3; keep selector graceful before then
      setAcademicYears([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      void reloadAcademicYears();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  return (
    <AcademicYearContext.Provider
      value={{
        academicYears,
        selectedAcademicYearId,
        setSelectedAcademicYearId,
        reloadAcademicYears,
      }}
    >
      {children}
    </AcademicYearContext.Provider>
  );
}

export function useAcademicYearContext(): AcademicYearContextValue {
  const ctx = useContext(AcademicYearContext);
  if (!ctx) {
    throw new Error("useAcademicYearContext must be used within an AcademicYearProvider");
  }
  return ctx;
}
