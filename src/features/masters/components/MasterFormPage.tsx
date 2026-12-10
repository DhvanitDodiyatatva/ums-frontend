"use client";

import type { FormEventHandler, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import { UMS_COLORS } from "@/lib/theme";

interface MasterFormPageProps {
  title: string;
  submitLabel: string;
  backPath: string;
  isSubmitting?: boolean;
  isLoadingInitial?: boolean;
  loadError?: string | null;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

export function MasterFormPage({
  title,
  submitLabel,
  backPath,
  isSubmitting = false,
  isLoadingInitial = false,
  loadError = null,
  onSubmit,
  children,
}: MasterFormPageProps) {
  const router = useRouter();

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 }, bgcolor: UMS_COLORS.surface }}>
      <Typography variant="h1" sx={{ mb: 3 }}>
        {title}
      </Typography>

      {isLoadingInitial ? (
        <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
          <CircularProgress size={28} />
        </Box>
      ) : loadError ? (
        <Stack spacing={2}>
          <Alert severity="error">{loadError}</Alert>
          <Box>
            <Button
              type="button"
              onClick={() => router.push(backPath)}
              sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary }}
            >
              Back
            </Button>
          </Box>
        </Stack>
      ) : (
        <Box component="form" onSubmit={onSubmit} noValidate>
          <Stack spacing={3}>
            {children}

            <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
              <Button
                type="button"
                onClick={() => router.push(backPath)}
                disabled={isSubmitting}
                sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary, px: 2.5 }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={isSubmitting} sx={{ px: 3 }}>
                {isSubmitting ? "Saving..." : submitLabel}
              </Button>
            </Stack>
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
