"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import {
  UmsDataTable,
  type StatusFilterValue,
} from "@/components/common/UmsDataTable";
import { StatusChip } from "@/components/common/StatusChip";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { ImportModal } from "@/components/common/ImportModal";
import { useToast } from "@/components/common/ToastProvider";
import { qualifyingHeadApi } from "@/features/qualifying-head/api";
import { qualifyingHeadHooks } from "@/features/qualifying-head/hooks";
import type { QualifyingHead } from "@/features/qualifying-head/types";
import { exportToExcel, formatDisplayDateTime } from "@/lib/formatters";

export default function QualifyingHeadListPage() {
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
  const [deleteTarget, setDeleteTarget] = useState<QualifyingHead | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = qualifyingHeadHooks.useList({
    limit: rowsPerPage,
    offset: page * rowsPerPage,
    search: debouncedSearch || undefined,
    is_approved: statusFilter,
    ordering: ordering || undefined,
  });

  const deleteMutation = qualifyingHeadHooks.useDelete();
  const rows = data?.results || [];
  const totalCount = data?.count || 0;

  const handleServerExport = async () => {
    try {
      const blob = await qualifyingHeadApi.exportExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "qualifying-heads.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      showSuccess("Qualifying Heads exported.");
    } catch {
      showError("Failed to export Qualifying Heads.");
    }
  };

  const handleDownloadSampleTemplate = () => {
    exportToExcel(
      [
        {
          name: "10th Board Name",
          label: "Board Name",
          description: "Name of examination board",
          note: "Select from list",
          code: "SS",
          pref: 1,
          active: "TRUE",
          compulsory: "TRUE",
          merit: "FALSE",
          doc: "FALSE",
          tie: "FALSE",
          tieNo: "",
          choices: "GSEB | CBSE | ICSE",
        },
      ],
      [
        { header: "Name", accessor: (r) => r.name },
        { header: "Label", accessor: (r) => r.label },
        { header: "Description", accessor: (r) => r.description },
        { header: "Note For Students", accessor: (r) => r.note },
        { header: "Input Type Short Code", accessor: (r) => r.code },
        { header: "Preference No", accessor: (r) => r.pref },
        { header: "Is Active", accessor: (r) => r.active },
        { header: "Is Compulsory", accessor: (r) => r.compulsory },
        { header: "Is Considered In Merit", accessor: (r) => r.merit },
        { header: "Is Document Upload Required", accessor: (r) => r.doc },
        { header: "Is Tie Breaker", accessor: (r) => r.tie },
        { header: "Tie Breaker No", accessor: (r) => r.tieNo },
        { header: "Choices (| separated)", accessor: (r) => r.choices },
      ],
      "qualifying-heads-template"
    );
  };

  return (
    <>
      <UmsDataTable<QualifyingHead>
        title="Qualifying Heads"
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
          { id: "name", label: "Qualifying Head Name", minWidth: 200, render: (r) => r.name },
          { id: "label", label: "Label", minWidth: 160, render: (r) => r.label },
          {
            id: "description",
            label: "Description",
            minWidth: 180,
            sortable: false,
            render: (r) => r.description || "—",
          },
          {
            id: "note_for_students",
            label: "Note For Students",
            minWidth: 180,
            sortable: false,
            render: (r) => r.note_for_students || "—",
          },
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
            minWidth: 170,
            render: (r) => formatDisplayDateTime(r.created_at),
          },
          {
            id: "updated_at",
            label: "Last Updated At",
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
              onClick={() => void handleServerExport()}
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
              onClick={() => router.push("/ums/qualifying-head/add")}
            >
              Add Qualifying Head
            </Button>
          </>
        }
        onEdit={(row) =>
          router.push(`/ums/qualifying-head/edit?id=${encodeURIComponent(row.encrypted_id)}`)
        }
        editHref={(row) =>
          `/ums/qualifying-head/edit?id=${encodeURIComponent(row.encrypted_id)}`
        }
        onDelete={(row) => setDeleteTarget(row)}
      />

      <ImportModal
        open={importOpen}
        title="Import Qualifying Heads"
        onClose={() => setImportOpen(false)}
        onDownloadTemplate={handleDownloadSampleTemplate}
        onImport={async (file) => {
          const summary = await qualifyingHeadApi.importFile(file);
          void queryClient.invalidateQueries({ queryKey: ["qualifying-head"] });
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
