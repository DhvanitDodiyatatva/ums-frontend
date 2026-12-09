"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Box,
  Button,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import DateRangeOutlinedIcon from "@mui/icons-material/DateRangeOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import PieChartOutlineOutlinedIcon from "@mui/icons-material/PieChartOutlineOutlined";
import InputOutlinedIcon from "@mui/icons-material/InputOutlined";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AppsIcon from "@mui/icons-material/Apps";
import { UMS_NAV_SECTIONS, type NavGroupItem } from "@/components/layout/nav-config";
import { UMS_COLORS } from "@/lib/theme";

const MIN_SIDEBAR_WIDTH = 220;
const MAX_SIDEBAR_WIDTH = 420;
const COLLAPSED_WIDTH = 68;

function getItemIcon(id: string) {
  switch (id) {
    case "faculty":
      return <AccountBalanceOutlinedIcon fontSize="small" />;
    case "bos":
      return <GroupsOutlinedIcon fontSize="small" />;
    case "department":
      return <ApartmentOutlinedIcon fontSize="small" />;
    case "academic-year":
      return <CalendarMonthOutlinedIcon fontSize="small" />;
    case "academic-batch":
      return <DateRangeOutlinedIcon fontSize="small" />;
    case "academic-batch-carry-forward":
      return <SwapHorizOutlinedIcon fontSize="small" />;
    case "eligibility-head":
      return <FactCheckOutlinedIcon fontSize="small" />;
    case "intake-quota":
      return <PieChartOutlineOutlinedIcon fontSize="small" />;
    case "input-type":
      return <InputOutlinedIcon fontSize="small" />;
    case "qualifying-head-group":
      return <AssignmentTurnedInOutlinedIcon fontSize="small" />;
    case "course-group-nav":
      return <MenuBookOutlinedIcon fontSize="small" />;
    case "program-group-nav":
      return <SchoolOutlinedIcon fontSize="small" />;
    default:
      return <AppsIcon fontSize="small" />;
  }
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  width: number;
  onWidthChange: (width: number) => void;
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  width,
  onWidthChange,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "qualifying-head-group": true,
    "course-group-nav": true,
    "program-group-nav": true,
  });

  const resizingRef = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!resizingRef.current) return;
      const clamped = Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, e.clientX));
      onWidthChange(clamped);
    };

    const handleMouseUp = () => {
      resizingRef.current = false;
      document.body.style.cursor = "";
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [onWidthChange]);

  const isPathActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const handleNavigate = (href: string) => {
    router.push(href);
    if (isMobile) onCloseMobile();
  };

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderGroupOrLeaf = (item: NavGroupItem) => {
    const icon = getItemIcon(item.id);

    if (item.children && item.children.length > 0) {
      const hasActiveChild = item.children.some((c) => isPathActive(c.href));
      const isExpanded = Boolean(openGroups[item.id] || hasActiveChild);

      return (
        <Box key={item.id}>
          <Tooltip title={collapsed ? item.label : ""} placement="right">
            <ListItemButton
              onClick={() => {
                if (collapsed) {
                  onToggleCollapse();
                } else {
                  toggleGroup(item.id);
                }
              }}
              sx={{
                borderRadius: 1.5,
                mb: 0.25,
                px: collapsed ? 1.5 : 1.25,
                py: 0.75,
                justifyContent: collapsed ? "center" : "flex-start",
                color: hasActiveChild ? UMS_COLORS.primary : UMS_COLORS.textPrimary,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 32,
                  color: hasActiveChild ? UMS_COLORS.primary : UMS_COLORS.textSecondary,
                }}
              >
                {icon}
              </ListItemIcon>
              {!collapsed && (
                <>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: "0.85rem",
                      fontWeight: hasActiveChild ? 600 : 500,
                    }}
                  />
                  {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                </>
              )}
            </ListItemButton>
          </Tooltip>

          {!collapsed && (
            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
              <List disablePadding sx={{ pl: 2.5 }}>
                {item.children.map((child) => {
                  const active = isPathActive(child.href);
                  return (
                    <ListItemButton
                      key={child.id}
                      onClick={() => handleNavigate(child.href)}
                      sx={{
                        borderRadius: 1.5,
                        mb: 0.25,
                        py: 0.6,
                        px: 1.25,
                        bgcolor: active ? UMS_COLORS.primarySoftBg : "transparent",
                        color: active ? UMS_COLORS.primary : UMS_COLORS.textPrimary,
                        "&:hover": {
                          bgcolor: active ? UMS_COLORS.primarySoftBg : UMS_COLORS.background,
                        },
                      }}
                    >
                      <ListItemText
                        primary={child.label}
                        primaryTypographyProps={{
                          fontSize: "0.825rem",
                          fontWeight: active ? 600 : 400,
                        }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </Collapse>
          )}
        </Box>
      );
    }

    const active = item.href ? isPathActive(item.href) : false;
    return (
      <Tooltip key={item.id} title={collapsed ? item.label : ""} placement="right">
        <ListItemButton
          onClick={() => item.href && handleNavigate(item.href)}
          sx={{
            borderRadius: 1.5,
            mb: 0.25,
            px: collapsed ? 1.5 : 1.25,
            py: 0.75,
            justifyContent: collapsed ? "center" : "flex-start",
            bgcolor: active ? UMS_COLORS.primarySoftBg : "transparent",
            color: active ? UMS_COLORS.primary : UMS_COLORS.textPrimary,
            "&:hover": {
              bgcolor: active ? UMS_COLORS.primarySoftBg : UMS_COLORS.background,
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: collapsed ? 0 : 32,
              color: active ? UMS_COLORS.primary : UMS_COLORS.textSecondary,
            }}
          >
            {icon}
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{
                fontSize: "0.85rem",
                fontWeight: active ? 600 : 500,
              }}
            />
          )}
        </ListItemButton>
      </Tooltip>
    );
  };

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: UMS_COLORS.surface,
        position: "relative",
      }}
    >
      <Box sx={{ height: 60 }} />

      <Box sx={{ px: collapsed ? 1 : 1.5, pt: 1.5, pb: 1 }}>
        {!collapsed && (
          <Paper
            variant="outlined"
            sx={{
              px: 1.5,
              py: 1,
              mb: 1,
              bgcolor: UMS_COLORS.background,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Module
              </Typography>
              <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                UMS
              </Typography>
            </Box>
            <AppsIcon fontSize="small" color="primary" />
          </Paper>
        )}

        <Button
          fullWidth
          variant={pathname === "/ums" ? "contained" : "outlined"}
          onClick={() => handleNavigate("/ums")}
          startIcon={!collapsed ? <HomeOutlinedIcon fontSize="small" /> : undefined}
          sx={{
            justifyContent: collapsed ? "center" : "flex-start",
            minWidth: 0,
            px: collapsed ? 1 : 1.5,
          }}
        >
          {collapsed ? <HomeOutlinedIcon fontSize="small" /> : "University Home"}
        </Button>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflowY: "auto", px: collapsed ? 0.75 : 1.25, py: 1 }}>
        {UMS_NAV_SECTIONS.map((section) => (
          <Box key={section.title} sx={{ mb: 1.5 }}>
            {!collapsed && (
              <Typography
                variant="caption"
                sx={{
                  px: 1.25,
                  py: 0.5,
                  display: "block",
                  fontWeight: 700,
                  letterSpacing: 0.7,
                  color: UMS_COLORS.textSecondary,
                }}
              >
                {section.title}
              </Typography>
            )}
            <List disablePadding>{section.items.map(renderGroupOrLeaf)}</List>
          </Box>
        ))}
      </Box>

      {!isMobile && (
        <>
          <Divider />
          <Box
            sx={{
              px: 1.25,
              py: 0.75,
              display: "flex",
              justifyContent: collapsed ? "center" : "flex-end",
            }}
          >
            <Tooltip title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              <IconButton size="small" onClick={onToggleCollapse}>
                {collapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Box>

          {!collapsed && (
            <Box
              onMouseDown={() => {
                resizingRef.current = true;
                document.body.style.cursor = "col-resize";
              }}
              sx={{
                position: "absolute",
                top: 60,
                right: 0,
                bottom: 0,
                width: 4,
                cursor: "col-resize",
                "&:hover": { bgcolor: "rgba(0, 104, 181, 0.25)" },
              }}
            />
          )}
        </>
      )}
    </Box>
  );

  const effectiveWidth = collapsed ? COLLAPSED_WIDTH : width;

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onCloseMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          "& .MuiDrawer-paper": {
            width: 264,
            boxSizing: "border-box",
            borderRight: `1px solid ${UMS_COLORS.border}`,
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: effectiveWidth,
        flexShrink: 0,
        transition: "width 0.12s ease",
        "& .MuiDrawer-paper": {
          width: effectiveWidth,
          boxSizing: "border-box",
          borderRight: `1px solid ${UMS_COLORS.border}`,
          overflowX: "hidden",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
