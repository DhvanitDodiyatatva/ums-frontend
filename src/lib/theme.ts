"use client";

import { createTheme } from "@mui/material/styles";

export const UMS_COLORS = {
  primary: "#0068B5",
  primaryHover: "#005596",
  primarySoftBg: "#EBF5FF",
  surface: "#FFFFFF",
  background: "#F8FAFC",
  border: "#E2E8F0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  activeBadgeBg: "#DCFCE7",
  activeBadgeText: "#166534",
  inactiveBadgeBg: "#FEE2E2",
  inactiveBadgeText: "#991B1B",
};

export const umsTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: UMS_COLORS.primary,
      dark: UMS_COLORS.primaryHover,
      light: UMS_COLORS.primarySoftBg,
    },
    background: {
      default: UMS_COLORS.background,
      paper: UMS_COLORS.surface,
    },
    text: {
      primary: UMS_COLORS.textPrimary,
      secondary: UMS_COLORS.textSecondary,
    },
    divider: UMS_COLORS.border,
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: "1.5rem",
      fontWeight: 600,
      color: UMS_COLORS.textPrimary,
    },
    button: {
      textTransform: "none",
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        outlined: {
          borderColor: UMS_COLORS.border,
          borderRadius: 10,
        },
      },
    },
  },
});
