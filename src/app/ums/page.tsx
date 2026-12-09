"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Box,
  Button,
  Chip,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { ALL_NAV_LEAVES } from "@/components/layout/nav-config";
import {
  UmsDataTable,
  type StatusFilterValue,
  type UmsColumn,
} from "@/components/common/UmsDataTable";
import { StatusChip } from "@/components/common/StatusChip";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { RichTextEditor } from "@/components/common/RichTextEditor";
import { FileUploadDropzone } from "@/components/common/FileUploadDropzone";
import { ImportModal } from "@/components/common/ImportModal";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { useToast } from "@/components/common/ToastProvider";
import { useAuth } from "@/features/auth/AuthContext";
import { apiClient } from "@/lib/api-client";
import { exportToExcel, formatDisplayDate } from "@/lib/formatters";
import { UMS_COLORS } from "@/lib/theme";
import type { ApiEnvelope } from "@/types/api";

interface HealthPayload {
  status: string;
  database: string;
  db_error: string | null;
}

interface DemoRow {
  id: number;
  name: string;
  code: string;
  is_approved: boolean;
  created_at: string;
}

const DEMO_ROWS: DemoRow[] = [
  { id: 1, name: "2024-25 Academic Year", code: "AY-2425", is_approved: true, created_at: "2024-06-01" },
  { id: 2, name: "Bachelor of Engineering (CS)", code: "BE-CS", is_approved: true, created_at: "2024-06-15" },
  { id: 3, name: "10th SSC Marksheet Head", code: "QH-SSC", is_approved: false, created_at: "2024-07-02" },
];

export default function UmsHomePage() {
  const { user } = useAuth();
  const { showSuccess, showToast } = useToast();
  const [health, setHealth] = useState<HealthPayload | null>(null);

  // Interactive preview state for Phase 1 reusable components
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedBatch, setSelectedBatch] = useState<number | string | null>(1);
  const [selectedPrograms, setSelectedPrograms] = useState<Array<number | string>>([1]);
  const [richHtml, setRichHtml] = useState("<p>Sample course objective text...</p>");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DemoRow | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiEnvelope<HealthPayload>>("/api/v1/health/")
      .then((res) => setHealth(res.data.data))
      .catch(() => setHealth(null));
  }, []);

  const filteredDemoRows = useMemo(() => {
    return DEMO_ROWS.filter((row) => {
      const matchesSearch =
        !search.trim() ||
        row.name.toLowerCase().includes(search.toLowerCase()) ||
        row.code.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "true" && row.is_approved) ||
        (statusFilter === "false" && !row.is_approved);
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const demoColumns: UmsColumn<DemoRow>[] = [
    { id: "name", label: "Sample Name", minWidth: 200, render: (r) => r.name },
    { id: "code", label: "Code", minWidth: 120, render: (r) => r.code },
    {
      id: "status",
      label: "Status",
      sortKey: "is_approved",
      minWidth: 120,
      render: (r) => <StatusChip active={r.is_approved} />,
    },
    {
      id: "created_at",
      label: "Created At",
      defaultHidden: true,
      render: (r) => formatDisplayDate(r.created_at),
    },
  ];

  const institutionModules = ALL_NAV_LEAVES.filter((m) => m.section === "Institution");
  const academicModules = ALL_NAV_LEAVES.filter((m) => m.section === "Academic Setup");

  return (
    <Stack spacing={3}>
      {/* Overview Header Card */}
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={2}
        >
          <Box>
            <Typography variant="h1">University Home</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Signed in as <strong>{user?.full_name}</strong> ({user?.role_display}). Select any
              module from the sidebar or press <strong>Ctrl + K</strong> to jump quickly.
            </Typography>
          </Box>

          <Chip
            icon={
              health?.database === "connected" ? (
                <CheckCircleOutlineIcon />
              ) : (
                <ErrorOutlineIcon />
              )
            }
            label={
              health
                ? `Backend: ${health.status.toUpperCase()} · MySQL: ${health.database}`
                : "Backend status unavailable"
            }
            color={health?.database === "connected" ? "success" : "warning"}
            variant="outlined"
          />
        </Stack>
      </Paper>

      {/* Module Directory */}
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
          Institution Masters
        </Typography>
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          {institutionModules.map((mod) => (
            <Grid key={mod.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper
                component={Link}
                href={mod.href}
                variant="outlined"
                sx={{
                  p: 1.75,
                  display: "block",
                  textDecoration: "none",
                  color: "inherit",
                  "&:hover": {
                    borderColor: UMS_COLORS.primary,
                    bgcolor: UMS_COLORS.primarySoftBg,
                  },
                }}
              >
                <Typography variant="subtitle2" fontWeight={600}>
                  {mod.label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {mod.href}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
          Academic Setup Modules & Sub-Modules
        </Typography>
        <Grid container spacing={1.5}>
          {academicModules.map((mod) => (
            <Grid key={mod.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Paper
                component={Link}
                href={mod.href}
                variant="outlined"
                sx={{
                  p: 1.75,
                  display: "block",
                  textDecoration: "none",
                  color: "inherit",
                  "&:hover": {
                    borderColor: UMS_COLORS.primary,
                    bgcolor: UMS_COLORS.primarySoftBg,
                  },
                }}
              >
                <Typography variant="subtitle2" fontWeight={600}>
                  {mod.label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {mod.parentLabel ? `${mod.parentLabel} · ` : ""}
                  {mod.href}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Phase 1 Shared Component Sandbox Preview */}
      <UmsDataTable
        title="Shared DataTable Preview (Phase 1)"
        rows={filteredDemoRows}
        totalCount={filteredDemoRows.length}
        columns={demoColumns}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={setRowsPerPage}
        headerActions={
          <>
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadOutlinedIcon fontSize="small" />}
              onClick={() => {
                exportToExcel(
                  filteredDemoRows,
                  [
                    { header: "Name", accessor: (r) => r.name },
                    { header: "Code", accessor: (r) => r.code },
                  ],
                  "phase1-preview"
                );
                showSuccess("Exported sample Excel file.");
              }}
            >
              Export
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<UploadFileOutlinedIcon fontSize="small" />}
              onClick={() => setImportOpen(true)}
            >
              Import
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon fontSize="small" />}
              onClick={() => showToast("Add action ready for Phase 2+ modules", "info")}
            >
              Add Sample
            </Button>
          </>
        }
        onEdit={(row) => showToast(`Edit clicked for ${row.name}`, "info")}
        editHref={(row) => `/ums?preview=${row.id}`}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
          Shared Form Controls Preview (Phase 1)
        </Typography>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <AsyncCombobox
              label="Single Select Combobox"
              required
              options={[
                { id: 1, label: "2024-25 Batch" },
                { id: 2, label: "2025-26 Batch" },
              ]}
              value={selectedBatch}
              onChange={setSelectedBatch}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MultiSelectCombobox
              label="Multi Select Combobox"
              required
              options={[
                { id: 1, label: "B.E. Computer Engineering" },
                { id: 2, label: "B.Sc. Biotechnology" },
                { id: 3, label: "MBA Finance" },
              ]}
              value={selectedPrograms}
              onChange={setSelectedPrograms}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <RichTextEditor
              label="Rich Text Editor (Quill Toolbar)"
              value={richHtml}
              onChange={setRichHtml}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FileUploadDropzone
              label="File Upload Dropzone"
              file={uploadedFile}
              onFileSelect={setUploadedFile}
            />
          </Grid>
        </Grid>
      </Paper>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={async (file) => {
          showSuccess(`Sample import validated: ${file.name}`);
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        description={`Delete sample record "${deleteTarget?.name || ""}"?`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          showSuccess(`Confirmed delete for ${deleteTarget?.name}`);
          setDeleteTarget(null);
        }}
      />
    </Stack>
  );
}
