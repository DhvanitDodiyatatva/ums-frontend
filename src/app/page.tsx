"use client";

import { useEffect, useState } from "react";
import { Box, Button, Chip, Container, Paper, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { apiClient } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";

interface HealthPayload {
  status: string;
  database: string;
  db_error: string | null;
}

export default function HomePage() {
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    setErrorText(null);
    try {
      const res = await apiClient.get<ApiEnvelope<HealthPayload>>("/api/v1/health/");
      setHealth(res.data.data);
    } catch (err) {
      setHealth(null);
      setErrorText(err instanceof Error ? err.message : "Failed to reach backend API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Paper variant="outlined" sx={{ p: 4 }}>
        <Stack spacing={2.5}>
          <Typography variant="h1">UMS Phase 0 Scaffold</Typography>
          <Typography variant="body2" color="text.secondary">
            Standalone Next.js + Material UI frontend connected to the Django REST Framework + MySQL 8.0 backend.
          </Typography>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="subtitle2">Backend Status:</Typography>
            {health ? (
              <Chip
                icon={<CheckCircleOutlineIcon />}
                label={`${health.status.toUpperCase()} · DB: ${health.database}`}
                color={health.database === "connected" ? "success" : "warning"}
                size="small"
              />
            ) : (
              <Chip
                icon={<ErrorOutlineIcon />}
                label={errorText ? "Unreachable" : "Checking..."}
                color={errorText ? "error" : "default"}
                size="small"
              />
            )}
          </Stack>

          {health?.db_error && (
            <Box sx={{ p: 1.5, bgcolor: "#FEF2F2", borderRadius: 1 }}>
              <Typography variant="caption" color="error">
                DB Error: {health.db_error}
              </Typography>
            </Box>
          )}

          {errorText && (
            <Typography variant="caption" color="error">
              {errorText}
            </Typography>
          )}

          <Box>
            <Button variant="contained" onClick={() => void checkHealth()} disabled={loading}>
              {loading ? "Checking..." : "Re-check Backend & MySQL"}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Container>
  );
}
