"use client";

import { Suspense } from "react";
import { Box, CircularProgress } from "@mui/material";
import { ProgramWorkspace } from "@/features/program/components/ProgramWorkspace";

export default function AddProgramPage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
          <CircularProgress size={28} />
        </Box>
      }
    >
      <ProgramWorkspace />
    </Suspense>
  );
}
