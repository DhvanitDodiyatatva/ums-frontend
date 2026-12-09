"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Alert, Box, CircularProgress } from "@mui/material";

function EditIdResolver({
  children,
}: {
  children: (id: number) => ReactNode;
}) {
  const searchParams = useSearchParams();
  const rawId = searchParams.get("id");
  const numericId = rawId ? Number(rawId) : NaN;

  if (!rawId || Number.isNaN(numericId) || numericId <= 0) {
    return (
      <Alert severity="error">
        Missing or invalid record ID in query string (`?id=`).
      </Alert>
    );
  }

  return <>{children(numericId)}</>;
}

export function EditPageWrapper({
  children,
}: {
  children: (id: number) => ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
          <CircularProgress size={28} />
        </Box>
      }
    >
      <EditIdResolver>{children}</EditIdResolver>
    </Suspense>
  );
}
