"use client";

import { Box, Typography } from "@mui/material";
import { UMS_COLORS } from "@/lib/theme";

interface StatusChipProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function StatusChip({
  active,
  activeLabel = "Active",
  inactiveLabel = "Deactive",
}: StatusChipProps) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1.25,
        py: 0.35,
        borderRadius: "999px",
        bgcolor: active ? UMS_COLORS.activeBadgeBg : UMS_COLORS.inactiveBadgeBg,
        color: active ? UMS_COLORS.activeBadgeText : UMS_COLORS.inactiveBadgeText,
      }}
    >
      <Box
        sx={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          bgcolor: active ? "#16A34A" : "#DC2626",
        }}
      />
      <Typography variant="caption" fontWeight={600} sx={{ lineHeight: 1 }}>
        {active ? activeLabel : inactiveLabel}
      </Typography>
    </Box>
  );
}
