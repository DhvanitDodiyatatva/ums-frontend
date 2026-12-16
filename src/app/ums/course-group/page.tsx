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
import { courseGroupApi } from "@/features/course/api";
import { courseGroupHooks } from "@/features/course/hooks";
import type { CourseGroup } from "@/features/course/types";
import { exportToExcel, formatDisplayDateTime } from "@/lib/formatters";

export default function CourseGroupListPage() {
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
  const [deleteTarget, setDeleteTarget] = useState<CourseGroup | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = courseGroupHooks.useList({
    limit: rowsPerPage,
    offset: page * rowsPerPage,
    search: debouncedSearch || undefined,
    is_approved: statusFilter,
    ordering: ordering || undefined,
  });

  const deleteMutation = courseGroupHooks.useDelete();
  const rows = data?.results || [];
  const totalCount = data?.count || 0;

  const handleExport = async () => {
    try {
      const blob = await courseGroupApi.exportExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "course-groups.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      showSuccess("Course Groups exported.");
    } catch {
      showError("Failed to export Course Groups.");
    }
  };

  return (
    <>
      <UmsDataTable<CourseGroup>
        title="Course Group"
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
          { id: "name", label: "Group Name", minWidth: 220, render: (r) => r.name },
          {
            id: "status",
            label: "Status",
            sortKey: "is_approved",
            minWidth: 110,
            render: (r) => <StatusChip active={r.is_approved} />,
          },
          {
            id: "proposed_status",
            label: "Approval Status",
            minWidth: 140,
            render: (r) => <StatusChip active={r.proposed_status === "Approved"} activeLabel={r.proposed_status || "Approved"} inactiveLabel={r.proposed_status || "Pending"} />,
          },
          { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
          { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
        ]}
        headerActions={
          <>
            <Button variant="outlined" size="small" startIcon={<DownloadOutlinedIcon fontSize="small" />} onClick={() => void handleExport()}>
              Export
            </Button>
            <Button variant="outlined" size="small" startIcon={<UploadFileOutlinedIcon fontSize="small" />} onClick={() => setImportOpen(true)}>
              Import
            </Button>
            <Button variant="contained" size="small" startIcon={<AddIcon fontSize="small" />} onClick={() => router.push("/ums/course-group/add")}>
              Create Course Group
            </Button>
          </>
        }
        onEdit={(row) => router.push(`/ums/course-group/edit?id=${encodeURIComponent(row.encrypted_id)}`)}
        editHref={(row) => `/ums/course-group/edit?id=${encodeURIComponent(row.encrypted_id)}`}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <ImportModal
        open={importOpen}
        title="Import Course Groups"
        onClose={() => setImportOpen(false)}
        onDownloadTemplate={() =>
          exportToExcel(
            [{ name: "Core Courses", active: "TRUE", approval: "Approved" }],
            [
              { header: "Group Name", accessor: (r) => r.name },
              { header: "Is Active", accessor: (r) => r.active },
              { header: "Approval Status", accessor: (r) => r.approval },
            ],
            "course-groups-template"
          )
        }
        onImport={async (file) => {
          const summary = await courseGroupApi.importFile(file);
          void queryClient.invalidateQueries({ queryKey: ["course-group"] });
          if (summary.errors.length > 0) {
            showWarning(`Created ${summary.created_count}, updated ${summary.updated_count}. ${summary.errors[0]}`);
          } else {
            showSuccess(`Imported successfully: ${summary.created_count} created, ${summary.updated_count} updated.`);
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
