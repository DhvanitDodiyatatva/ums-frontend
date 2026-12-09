import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AcademicYearProvider } from "@/components/layout/AcademicYearContext";
import { UmsShell } from "@/components/layout/UmsShell";

export default function UmsLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <AcademicYearProvider>
        <UmsShell>{children}</UmsShell>
      </AcademicYearProvider>
    </AuthGuard>
  );
}
