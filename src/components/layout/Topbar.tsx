"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import LogoutIcon from "@mui/icons-material/Logout";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useAuth } from "@/features/auth/AuthContext";
import { useAcademicYearContext } from "@/components/layout/AcademicYearContext";
import { ALL_NAV_LEAVES } from "@/components/layout/nav-config";
import { UMS_COLORS } from "@/lib/theme";

interface TopbarProps {
  onToggleSidebar: () => void;
  openSearchTrigger?: number;
}

export function Topbar({ onToggleSidebar, openSearchTrigger }: TopbarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { academicYears, selectedAcademicYearId, setSelectedAcademicYearId } =
    useAcademicYearContext();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (openSearchTrigger && openSearchTrigger > 0) {
      setSearchOpen(true);
    }
  }, [openSearchTrigger]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_NAV_LEAVES;
    return ALL_NAV_LEAVES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        (item.parentLabel || "").toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const userInitial = (user?.full_name || user?.username || "U").charAt(0).toUpperCase();

  return (
    <>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: UMS_COLORS.surface,
          borderBottom: `1px solid ${UMS_COLORS.border}`,
          height: 60,
          justifyContent: "center",
        }}
      >
        <Toolbar sx={{ minHeight: "60px !important", px: { xs: 1.5, sm: 2.5 }, gap: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Tooltip title="Toggle navigation">
              <IconButton onClick={onToggleSidebar} edge="start" aria-label="open drawer">
                <MenuIcon />
              </IconButton>
            </Tooltip>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              color="primary.main"
              sx={{ display: { xs: "none", sm: "block" }, letterSpacing: 0.3 }}
            >
              UMS Portal
            </Typography>
          </Stack>

          <Box sx={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <Box
              onClick={() => setSearchOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSearchOpen(true);
              }}
              sx={{
                width: "100%",
                maxWidth: 420,
                height: 36,
                px: 1.5,
                borderRadius: "999px",
                border: `1px solid ${UMS_COLORS.border}`,
                bgcolor: UMS_COLORS.background,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                transition: "border-color 0.15s",
                "&:hover": { borderColor: UMS_COLORS.primary },
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <SearchIcon fontSize="small" sx={{ color: UMS_COLORS.textSecondary }} />
                <Typography variant="body2" color="text.secondary">
                  Search modules...
                </Typography>
              </Stack>
              <Chip
                label="Ctrl K"
                size="small"
                variant="outlined"
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  display: { xs: "none", sm: "inline-flex" },
                }}
              />
            </Box>
          </Box>

          <Stack direction="row" alignItems="center" spacing={1.25}>
            <FormControl size="small" sx={{ minWidth: { xs: 110, sm: 150 }, display: { xs: "none", md: "flex" } }}>
              <Select
                displayEmpty
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value as number | "")}
                sx={{
                  height: 34,
                  fontSize: "0.825rem",
                  bgcolor: UMS_COLORS.background,
                }}
              >
                <MenuItem value="">
                  <em>AY Select</em>
                </MenuItem>
                {academicYears.map((ay) => (
                  <MenuItem key={ay.id} value={ay.id}>
                    {ay.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Tooltip title="Help & Shortcuts">
              <IconButton size="small" onClick={() => setHelpOpen(true)}>
                <HelpOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Notifications">
              <IconButton size="small">
                <Badge badgeContent={0} color="primary" showZero>
                  <NotificationsNoneIcon fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>

            <Box
              onClick={(e) => setUserMenuAnchor(e.currentTarget)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                pl: 0.75,
                pr: 1,
                py: 0.5,
                borderRadius: 2,
                cursor: "pointer",
                "&:hover": { bgcolor: UMS_COLORS.background },
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: UMS_COLORS.primary,
                  fontSize: "0.875rem",
                  fontWeight: 600,
                }}
              >
                {userInitial}
              </Avatar>
              <Box sx={{ display: { xs: "none", lg: "block" }, textAlign: "left" }}>
                <Typography variant="body2" fontWeight={600} lineHeight={1.2}>
                  {user?.full_name || "Super Admin"}
                </Typography>
                <Typography variant="caption" color="text.secondary" lineHeight={1.1}>
                  {user?.role_display || "Super Admin"}
                </Typography>
              </Box>
              <KeyboardArrowDownIcon fontSize="small" sx={{ color: UMS_COLORS.textSecondary }} />
            </Box>
          </Stack>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={() => setUserMenuAnchor(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2">{user?.full_name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setUserMenuAnchor(null);
            void logout();
          }}
        >
          <LogoutIcon fontSize="small" sx={{ mr: 1.25, color: "error.main" }} />
          <Typography variant="body2" color="error.main">
            Sign Out
          </Typography>
        </MenuItem>
      </Menu>

      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ pb: 1 }}>Quick Jump to UMS Module</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            size="small"
            placeholder="Type module name (e.g., Academic Year, Course, Program)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ mb: 1.5 }}
          />
          <List dense sx={{ maxHeight: 340, overflowY: "auto" }}>
            {filteredModules.map((mod) => (
              <ListItemButton
                key={mod.id}
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                  router.push(mod.href);
                }}
                sx={{ borderRadius: 1.5 }}
              >
                <ListItemText
                  primary={mod.label}
                  secondary={
                    mod.parentLabel
                      ? `${mod.section} > ${mod.parentLabel}`
                      : mod.section
                  }
                />
              </ListItemButton>
            ))}
            {filteredModules.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                No matching modules found.
              </Typography>
            )}
          </List>
        </DialogContent>
      </Dialog>

      <Dialog open={helpOpen} onClose={() => setHelpOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>UMS Portal Help</DialogTitle>
        <DialogContent>
          <Stack spacing={1}>
            <Typography variant="body2">
              <strong>Ctrl + K</strong>: Open Quick Module Search
            </Typography>
            <Typography variant="body2">
              <strong>Sidebar Resize</strong>: Drag the right border of the sidebar (220px–420px).
            </Typography>
            <Typography variant="body2">
              <strong>Role</strong>: Single-role Super Admin access.
            </Typography>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
}
