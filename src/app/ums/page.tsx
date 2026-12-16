"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";

export default function UmsIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/ums/faculty");
  }, [router]);

  return (
    <Box sx={{ py: 10, display: "flex", justifyContent: "center" }}>
      <CircularProgress size={28} />
    </Box>
  );
}
