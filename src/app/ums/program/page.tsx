"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import { UmsDataTable, type StatusFilterValue } from "@/components/common/UmsDataTable";
import { StatusChip } from "@/components/common/StatusChip";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { ImportModal } from "@/components/common/ImportModal";
import { useToast } from "@/components/common/ToastProvider";
import { programApi } from "@/features/program/api";
import { programHooks } from "@/features/program/hooks";
import type { Program } from "@/features/program/types";
import { exportToExcel, formatDisplayDateTime } from "@/lib/formatters";

export default function ProgramListPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showSuccess, showWarning, showError } = useToast();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [ordering, setOrdering] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Program | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = programHooks.useList({
    limit: rowsPerPage,
    offset: page * rowsPerPage,
    search: debouncedSearch || undefined,
    is_approved: statusFilter,
    ordering: ordering || undefined,
  });

  const deleteMutation = programHooks.useDelete();
  const rows = data?.results || [];
  const totalCount = data?.count || 0;

  const handleExport = async () => {
    try {
      const blob = await programApi.exportExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "programs.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      showSuccess("Programs exported.");
    } catch {
      showError("Failed to export Programs.");
    }
  };

  return (
    <>
      <UmsDataTable<Program>
        title="Programs"
        rows={rows}
        totalCount={totalCount}
        loading={isLoading || isFetching}
        search={searchInput}
        onSearchChange={setSearchInput}
        statusFilter={statusFilter}
        onStatusFilterChange={(next) => {
          setStatusFilter(next);
          setPage(0);
        }}
        ordering={ordering}
        onOrderingChange={(next) => {
          setOrdering(next);
          setPage(0);
        }}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(nextLimit) => {
          setRowsPerPage(nextLimit);
          setPage(0);
        }}
        columns={[
          {
            id: "faculty",
            label: "Faculty Name",
            sortKey: "faculty__name",
            minWidth: 200,
            render: (r) => r.faculty_data?.name || "—",
          },
          { id: "name", label: "Program Name", minWidth: 220, render: (r) => r.name },
          { id: "code", label: "Code", minWidth: 110, render: (r) => r.code },
          { id: "short_name", label: "Short Name", minWidth: 120, render: (r) => r.short_name },
          {
            id: "status",
            label: "Status",
            sortKey: "is_approved",
            minWidth: 110,
            render: (r) => <StatusChip active={r.is_approved} />,
          },
          {
            id: "created_at",
            label: "Created At",
            defaultHidden: true,
            minWidth: 170,
            render: (r) => formatDisplayDateTime(r.created_at),
          },
          {
            id: "updated_at",
            label: "Last Updated At",
            defaultHidden: true,
            minWidth: 170,
            render: (r) => formatDisplayDateTime(r.updated_at),
          },
        ]}
        headerActions={
          <>
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadOutlinedIcon fontSize="small" />}
              onClick={() => void handleExport()}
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
              onClick={() => router.push("/ums/program/add")}
            >
              Add Program
            </Button>
          </>
        }
        onEdit={(row) =>
          router.push(`/ums/program/edit?id=${encodeURIComponent(row.encrypted_id)}&f.tab=~0`)
        }
        editHref={(row) =>
          `/ums/program/edit?id=${encodeURIComponent(row.encrypted_id)}&f.tab=~0`
        }
        onDelete={(row) => setDeleteTarget(row)}
      />

      <ImportModal
        open={importOpen}
        title="Import Programs"
        onClose={() => setImportOpen(false)}
        onDownloadTemplate={() =>
          exportToExcel(
            [
              {
                name: "B.E. Computer Engineering",
                code: "BE-CE",
                shortName: "B.E.(CE)",
                facultyCode: "FET",
                deptName: "Computer Engineering",
                years: 4,
                terms: 8,
                level: "",
                type: "",
                active: "TRUE",
              },
            ],
            [
              { header: "Program Name", accessor: (r) => r.name },
              { header: "Code", accessor: (r) => r.code },
              { header: "Short Name", accessor: (r) => r.shortName },
              { header: "Faculty Code", accessor: (r) => r.facultyCode },
              { header: "Department Name", accessor: (r) => r.deptName },
              { header: "Years", accessor: (r) => r.years },
              { header: "Terms", accessor: (r) => r.terms },
              { header: "Program Level", accessor: (r) => r.level },
              { header: "Program Type", accessor: (r) => r.type },
              { header: "Is Active", accessor: (r) => r.active },
            ],
            "programs-template"
          )
        }
        onImport={async (file) => {
          const summary = await programApi.importFile(file);
          void queryClient.invalidateQueries({ queryKey: ["program"] });
          if (summary.errors.length > 0) {
            showWarning(
              `Created ${summary.created_count}, updated ${summary.updated_count}. ${summary.errors[0]}`
            );
          } else {
            showSuccess(
              `Imported successfully: ${summary.created_count} created, ${summary.updated_count} updated.`
            );
          }
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        description={`Are you sure you want to delete "${deleteTarget?.name || ""}"?`}
        loading={deleteMutation.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteMutation.mutateAsync(deleteTarget.encrypted_id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}
