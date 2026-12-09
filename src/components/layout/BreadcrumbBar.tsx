"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Breadcrumbs, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { resolveBreadcrumbs } from "@/components/layout/nav-config";
import { UMS_COLORS } from "@/lib/theme";

interface BreadcrumbBarProps {
  overrideLeafLabel?: string;
}

export function BreadcrumbBar({ overrideLeafLabel }: BreadcrumbBarProps) {
  const pathname = usePathname();
  const { crumbs, backHref, backLabel } = resolveBreadcrumbs(pathname);

  const displayCrumbs = overrideLeafLabel
    ? [...crumbs.slice(0, -1), { label: overrideLeafLabel }]
    : crumbs;

  return (
    <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2 }}>
      {backHref && (
        <Tooltip title={backLabel || "Back"}>
          <IconButton
            component={Link}
            href={backHref}
            size="small"
            sx={{
              bgcolor: UMS_COLORS.surface,
              border: `1px solid ${UMS_COLORS.border}`,
              "&:hover": { bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary },
            }}
          >
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" sx={{ color: UMS_COLORS.textSecondary }} />}
        aria-label="breadcrumb"
      >
        {displayCrumbs.map((crumb, idx) => {
          const isLast = idx === displayCrumbs.length - 1;
          if (!isLast && crumb.href) {
            return (
              <Typography
                key={`${crumb.label}-${idx}`}
                component={Link}
                href={crumb.href}
                variant="body2"
                sx={{
                  color: UMS_COLORS.textSecondary,
                  textDecoration: "none",
                  "&:hover": { color: UMS_COLORS.primary, textDecoration: "underline" },
                }}
              >
                {crumb.label}
              </Typography>
            );
          }
          return (
            <Typography
              key={`${crumb.label}-${idx}`}
              variant="body2"
              fontWeight={isLast ? 600 : 400}
              color={isLast ? "text.primary" : "text.secondary"}
            >
              {crumb.label}
            </Typography>
          );
        })}
      </Breadcrumbs>
    </Stack>
  );
}
