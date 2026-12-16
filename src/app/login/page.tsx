"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import axios from "axios";
import { useAuth } from "@/features/auth/AuthContext";
import { useToast } from "@/components/common/ToastProvider";
import { UMS_COLORS } from "@/lib/theme";
import type { ApiEnvelope } from "@/types/api";

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();
  const { showSuccess } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/ums/faculty");
    }
  }, [isAuthenticated, isLoading, router]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const profile = await login(values);
      showSuccess(`Welcome back, ${profile.full_name}`);
      router.replace("/ums/faculty");
    } catch (err) {
      if (axios.isAxiosError<ApiEnvelope<unknown>>(err)) {
        const msg = err.response?.data?.message || "Invalid email/username or password.";
        setServerError(msg);
      } else {
        setServerError("Unable to reach authentication server.");
      }
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: UMS_COLORS.background,
        px: 2,
        backgroundImage:
          "radial-gradient(circle at 20% 20%, rgba(0, 104, 181, 0.08), transparent 45%), radial-gradient(circle at 80% 80%, rgba(0, 104, 181, 0.06), transparent 45%)",
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          width: "100%",
          maxWidth: 420,
          p: 4,
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
        }}
      >
        <Stack spacing={3}>
          <Stack spacing={1} alignItems="center" textAlign="center">
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: "14px",
                bgcolor: UMS_COLORS.primarySoftBg,
                color: UMS_COLORS.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SchoolOutlinedIcon fontSize="large" />
            </Box>
            <Typography variant="h1" sx={{ fontSize: "1.375rem" }}>
              UMS Super Admin Portal
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in with your Super Admin credentials to manage Academic Setup.
            </Typography>
          </Stack>

          {serverError && (
            <Alert severity="error" onClose={() => setServerError(null)}>
              {serverError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2.25}>
              <TextField
                label="Email or Username"
                placeholder="admin@ums.local"
                fullWidth
                size="small"
                autoComplete="username"
                error={Boolean(errors.identifier)}
                helperText={errors.identifier?.message}
                {...register("identifier")}
              />

              <TextField
                label="Password"
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                fullWidth
                size="small"
                autoComplete="current-password"
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? (
                            <VisibilityOffOutlinedIcon fontSize="small" />
                          ) : (
                            <VisibilityOutlinedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                {...register("password")}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={isSubmitting}
                startIcon={<LockOutlinedIcon fontSize="small" />}
                sx={{ py: 1.15 }}
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </Button>
            </Stack>
          </Box>

          <Typography variant="caption" color="text.secondary" textAlign="center">
            University Management System · Single-Role Super Admin Access
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
