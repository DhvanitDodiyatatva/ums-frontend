"use client";

import { useState, type ReactNode } from "react";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import { Topbar } from "@/components/layout/Topbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { BreadcrumbBar } from "@/components/layout/BreadcrumbBar";
import { SpeedDialFab } from "@/components/layout/SpeedDialFab";
import { UMS_COLORS } from "@/lib/theme";

export function UmsShell({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(248);
  const [searchTrigger, setSearchTrigger] = useState(0);

  const handleToggleSidebar = () => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: UMS_COLORS.background }}>
      <Topbar onToggleSidebar={handleToggleSidebar} openSearchTrigger={searchTrigger} />

      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        width={sidebarWidth}
        onWidthChange={setSidebarWidth}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          position: "relative",
        }}
      >
        <Box sx={{ height: 60 }} />

        {/* Subtle centered background watermark */}
        <Box
          aria-hidden="true"
          sx={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.035,
            zIndex: 0,
          }}
        >
          <SchoolOutlinedIcon sx={{ fontSize: 360, color: UMS_COLORS.primary }} />
        </Box>

        <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, position: "relative", zIndex: 1 }}>
          <BreadcrumbBar />
          {children}
        </Box>

        <Box
          component="footer"
          sx={{
            py: 1.5,
            px: 3,
            textAlign: "center",
            borderTop: `1px solid ${UMS_COLORS.border}`,
            bgcolor: UMS_COLORS.surface,
            position: "relative",
            zIndex: 1,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Copyright © {new Date().getFullYear()} UMS University Portal. All rights reserved.
          </Typography>
        </Box>

        <SpeedDialFab onOpenSearch={() => setSearchTrigger((n) => n + 1)} />
      </Box>
    </Box>
  );
}
