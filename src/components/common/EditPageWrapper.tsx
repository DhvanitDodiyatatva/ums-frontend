"use client";

import { Suspense, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Alert, Box, CircularProgress } from "@mui/material";

function EditIdResolver({
  children,
}: {
  children: (id: string) => ReactNode;
}) {
  const searchParams = useSearchParams();
  const rawId = (searchParams.get("id") || "").trim();

  if (!rawId) {
    return (
      <Alert severity="error">
        Missing record identifier in query string (`?id=`).
      </Alert>
    );
  }

  return <>{children(rawId)}</>;
}

export function EditPageWrapper({
  children,
}: {
  children: (id: string) => ReactNode;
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
