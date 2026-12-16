"use client";

import { Suspense } from "react";
import { Box, CircularProgress } from "@mui/material";
import { CourseWorkspace } from "@/features/course/components/CourseWorkspace";

export default function AddCoursePage() {
  return (
    <Suspense
      fallback={
        <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
          <CircularProgress size={28} />
        </Box>
      }
    >
      <CourseWorkspace />
    </Suspense>
  );
}
