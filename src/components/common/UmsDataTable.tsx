"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  Menu,
  MenuItem,
  Paper,
  Popover,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import FormatLineSpacingOutlinedIcon from "@mui/icons-material/FormatLineSpacingOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { UMS_COLORS } from "@/lib/theme";

export type TableDensity = "compact" | "standard" | "comfortable";
export type StatusFilterValue = "all" | "true" | "false";

export interface UmsColumn<T> {
  id: string;
  label: string;
  sortKey?: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number | boolean | null | undefined;
  defaultHidden?: boolean;
  align?: "left" | "center" | "right";
  minWidth?: number;
  render: (row: T) => ReactNode;
}

export interface ExtraRowAction<T> {
  label: string;
  icon?: ReactNode;
  onClick: (row: T) => void;
}

interface UmsDataTableProps<T extends { id: number | string }> {
  title: string;
  rows: T[];
  totalCount: number;
  columns: UmsColumn<T>[];
  loading?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  showStatusFilter?: boolean;
  statusFilter?: StatusFilterValue;
  onStatusFilterChange?: (value: StatusFilterValue) => void;
  ordering?: string;
  onOrderingChange?: (nextOrdering: string) => void;
  page: number;
  rowsPerPage: number;
  onPageChange: (nextPage: number) => void;
  onRowsPerPageChange: (nextLimit: number) => void;
  headerActions?: ReactNode;
  onEdit?: (row: T) => void;
  editHref?: (row: T) => string;
  onDelete?: (row: T) => void;
  extraRowActions?: ExtraRowAction<T>[];
  emptyMessage?: string;
}

const DENSITY_PADDING: Record<TableDensity, string> = {
  compact: "6px 12px",
  standard: "10px 14px",
  comfortable: "14px 16px",
};

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100, 200, 500];

export function UmsDataTable<T extends { id: number | string }>({
  title,
  rows,
  totalCount,
  columns,
  loading = false,
  search,
  onSearchChange,
  showStatusFilter = true,
  statusFilter = "all",
  onStatusFilterChange,
  ordering,
  onOrderingChange,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  headerActions,
  onEdit,
  editHref,
  onDelete,
  extraRowActions = [],
  emptyMessage = "No records found.",
}: UmsDataTableProps<T>) {
  const defaultHiddenIds = useMemo(
    () => columns.filter((c) => c.defaultHidden).map((c) => c.id),
    [columns]
  );

  const [hiddenColumnIds, setHiddenColumnIds] = useState<string[]>(defaultHiddenIds);
  const [density, setDensity] = useState<TableDensity>("standard");
  const [localOrdering, setLocalOrdering] = useState<string>("");

  const [densityAnchor, setDensityAnchor] = useState<null | HTMLElement>(null);
  const [columnsAnchor, setColumnsAnchor] = useState<null | HTMLElement>(null);
  const [rowMenuState, setRowMenuState] = useState<{
    anchor: HTMLElement | null;
    row: T | null;
  }>({ anchor: null, row: null });

  const activeOrdering = onOrderingChange ? ordering || "" : localOrdering;

  const handleSortClick = (sortField: string) => {
    let nextOrdering = sortField;
    if (activeOrdering === sortField) {
      nextOrdering = `-${sortField}`;
    } else if (activeOrdering === `-${sortField}`) {
      nextOrdering = "";
    }

    if (onOrderingChange) {
      onOrderingChange(nextOrdering);
    } else {
      setLocalOrdering(nextOrdering);
    }
  };

  const displayedRows = useMemo(() => {
    if (onOrderingChange || !activeOrdering) {
      return rows;
    }

    const isDesc = activeOrdering.startsWith("-");
    const field = isDesc ? activeOrdering.slice(1) : activeOrdering;
    const col = columns.find((c) => (c.sortKey || c.id) === field);

    return [...rows].sort((a, b) => {
      const aVal = col?.sortValue
        ? col.sortValue(a)
        : (a as Record<string, unknown>)[field];
      const bVal = col?.sortValue
        ? col.sortValue(b)
        : (b as Record<string, unknown>)[field];

      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return isDesc ? 1 : -1;
      if (bVal == null) return isDesc ? -1 : 1;

      let cmp = 0;
      if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else if (typeof aVal === "boolean" && typeof bVal === "boolean") {
        cmp = Number(aVal) - Number(bVal);
      } else {
        cmp = String(aVal).localeCompare(String(bVal), undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }
      return isDesc ? -cmp : cmp;
    });
  }, [rows, columns, activeOrdering, onOrderingChange]);

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenColumnIds.includes(col.id)),
    [columns, hiddenColumnIds]
  );

  const toggleColumn = (id: string) => {
    setHiddenColumnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasActionsColumn = Boolean(onEdit || editHref || onDelete || extraRowActions.length > 0);
  const startRecord = totalCount === 0 ? 0 : page * rowsPerPage + 1;
  const endRecord = Math.min((page + 1) * rowsPerPage, totalCount);
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, bgcolor: UMS_COLORS.surface }}>
      {/* Header Row */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <Typography variant="h1">{title}</Typography>
        {headerActions && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {headerActions}
          </Stack>
        )}
      </Stack>

      {/* Toolbar Row */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ flex: 1 }}>
          <TextField
            size="small"
            placeholder="Search..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ minWidth: { xs: "100%", sm: 260 }, maxWidth: 420, flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: UMS_COLORS.textSecondary }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          {showStatusFilter && onStatusFilterChange && (
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <Select
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value as StatusFilterValue)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="true">Active</MenuItem>
                <MenuItem value="false">Deactive</MenuItem>
              </Select>
            </FormControl>
          )}
        </Stack>

        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            size="small"
            startIcon={<FormatLineSpacingOutlinedIcon fontSize="small" />}
            onClick={(e) => setDensityAnchor(e.currentTarget)}
          >
            Density
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<ViewColumnOutlinedIcon fontSize="small" />}
            onClick={(e) => setColumnsAnchor(e.currentTarget)}
          >
            {hiddenColumnIds.length > 0
              ? `Columns · ${hiddenColumnIds.length} hidden`
              : "Columns"}
          </Button>
        </Stack>
      </Stack>

      {/* Loading Indicator */}
      <Box sx={{ height: 3, mb: 0.5 }}>
        {loading && <LinearProgress />}
      </Box>

      {/* Table */}
      <TableContainer
        sx={{
          border: `1px solid ${UMS_COLORS.border}`,
          borderRadius: 1.5,
          overflowX: "auto",
        }}
      >
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: UMS_COLORS.background }}>
              <TableCell
                sx={{
                  fontWeight: 600,
                  width: 60,
                  padding: DENSITY_PADDING[density],
                  color: UMS_COLORS.textSecondary,
                }}
              >
                No
              </TableCell>
              {visibleColumns.map((col) => {
                const isSortable = col.sortable !== false;
                const sortField = col.sortKey || col.id;
                const isAsc = activeOrdering === sortField;
                const isDesc = activeOrdering === `-${sortField}`;
                const isActive = isAsc || isDesc;

                return (
                  <TableCell
                    key={col.id}
                    align={col.align || "left"}
                    sortDirection={isActive ? (isDesc ? "desc" : "asc") : false}
                    sx={{
                      fontWeight: 600,
                      minWidth: col.minWidth,
                      padding: DENSITY_PADDING[density],
                      color: UMS_COLORS.textSecondary,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isSortable ? (
                      <TableSortLabel
                        active={isActive}
                        direction={isDesc ? "desc" : "asc"}
                        onClick={() => handleSortClick(sortField)}
                      >
                        {col.label}
                      </TableSortLabel>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                );
              })}
              {hasActionsColumn && (
                <TableCell
                  align="right"
                  sx={{
                    fontWeight: 600,
                    width: 130,
                    padding: DENSITY_PADDING[density],
                    color: UMS_COLORS.textSecondary,
                  }}
                >
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumns.length + (hasActionsColumn ? 2 : 1)}
                  align="center"
                  sx={{ py: 5 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {loading ? "Loading records..." : emptyMessage}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              displayedRows.map((row, index) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{ "&:last-child td": { borderBottom: 0 } }}
                >
                  <TableCell sx={{ padding: DENSITY_PADDING[density] }}>
                    {page * rowsPerPage + index + 1}
                  </TableCell>
                  {visibleColumns.map((col) => (
                    <TableCell
                      key={col.id}
                      align={col.align || "left"}
                      sx={{ padding: DENSITY_PADDING[density] }}
                    >
                      {col.render(row)}
                    </TableCell>
                  ))}
                  {hasActionsColumn && (
                    <TableCell align="right" sx={{ padding: DENSITY_PADDING[density], whiteSpace: "nowrap" }}>
                      {onEdit && (
                        <Tooltip title="Edit">
                          <IconButton size="small" onClick={() => onEdit(row)} color="primary">
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {editHref && (
                        <Tooltip title="Open in new tab">
                          <IconButton
                            size="small"
                            component="a"
                            href={editHref(row)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <OpenInNewOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {(onDelete || extraRowActions.length > 0) && (
                        <Tooltip title="More actions">
                          <IconButton
                            size="small"
                            onClick={(e) =>
                              setRowMenuState({ anchor: e.currentTarget, row })
                            }
                          >
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Footer Pagination */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems="center"
        spacing={1.5}
        sx={{ mt: 2 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            Rows per page:
          </Typography>
          <Select
            size="small"
            value={rowsPerPage}
            onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
            sx={{ height: 32, fontSize: "0.825rem" }}
          >
            {ROWS_PER_PAGE_OPTIONS.map((opt) => (
              <MenuItem key={opt} value={opt}>
                {opt}
              </MenuItem>
            ))}
          </Select>
        </Stack>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {startRecord}–{endRecord} of {totalCount}
          </Typography>
          <IconButton
            size="small"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            disabled={page + 1 >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <ChevronRightIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      {/* Density Menu */}
      <Menu
        anchorEl={densityAnchor}
        open={Boolean(densityAnchor)}
        onClose={() => setDensityAnchor(null)}
      >
        {(["compact", "standard", "comfortable"] as TableDensity[]).map((mode) => (
          <MenuItem
            key={mode}
            selected={density === mode}
            onClick={() => {
              setDensity(mode);
              setDensityAnchor(null);
            }}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </MenuItem>
        ))}
      </Menu>

      {/* Columns Visibility Popover */}
      <Popover
        open={Boolean(columnsAnchor)}
        anchorEl={columnsAnchor}
        onClose={() => setColumnsAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box sx={{ p: 2, minWidth: 230 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Select Columns
          </Typography>
          <Stack spacing={0.25} sx={{ maxHeight: 260, overflowY: "auto" }}>
            {columns.map((col) => (
              <FormControlLabel
                key={col.id}
                control={
                  <Checkbox
                    size="small"
                    checked={!hiddenColumnIds.includes(col.id)}
                    onChange={() => toggleColumn(col.id)}
                  />
                }
                label={<Typography variant="body2">{col.label}</Typography>}
              />
            ))}
          </Stack>
          <Divider sx={{ my: 1 }} />
          <Stack direction="row" spacing={1} justifyContent="space-between">
            <Button size="small" onClick={() => setHiddenColumnIds([])}>
              Show all
            </Button>
            <Button
              size="small"
              onClick={() => setHiddenColumnIds(columns.map((c) => c.id))}
            >
              Hide all
            </Button>
            <Button size="small" onClick={() => setHiddenColumnIds(defaultHiddenIds)}>
              Reset
            </Button>
          </Stack>
        </Box>
      </Popover>

      {/* Row More Actions Menu */}
      <Menu
        anchorEl={rowMenuState.anchor}
        open={Boolean(rowMenuState.anchor)}
        onClose={() => setRowMenuState({ anchor: null, row: null })}
      >
        {extraRowActions.map((action) => (
          <MenuItem
            key={action.label}
            onClick={() => {
              const target = rowMenuState.row;
              setRowMenuState({ anchor: null, row: null });
              if (target) action.onClick(target);
            }}
          >
            {action.icon && <Box sx={{ mr: 1, display: "flex" }}>{action.icon}</Box>}
            <Typography variant="body2">{action.label}</Typography>
          </MenuItem>
        ))}
        {onDelete && (
          <MenuItem
            onClick={() => {
              const target = rowMenuState.row;
              setRowMenuState({ anchor: null, row: null });
              if (target) onDelete(target);
            }}
          >
            <DeleteOutlineIcon fontSize="small" color="error" sx={{ mr: 1 }} />
            <Typography variant="body2" color="error">
              Delete
            </Typography>
          </MenuItem>
        )}
      </Menu>
    </Paper>
  );
}
