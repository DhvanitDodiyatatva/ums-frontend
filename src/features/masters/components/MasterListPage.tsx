"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import {
  UmsDataTable,
  type StatusFilterValue,
  type UmsColumn,
} from "@/components/common/UmsDataTable";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { exportToExcel, type ExportColumn } from "@/lib/formatters";
import type { ListQueryParams } from "@/features/masters/api";
import type { PaginatedData } from "@/types/api";

interface MasterListPageProps<T extends { id: number | string; encrypted_id: string }> {
  title: string;
  addLabel: string;
  basePath: string;
  exportFilename: string;
  showStatusFilter?: boolean;
  showExport?: boolean;
  columns: UmsColumn<T>[];
  exportColumns?: ExportColumn<T>[];
  useListQuery: (params: ListQueryParams) => {
    data?: PaginatedData<T>;
    isLoading: boolean;
    isFetching: boolean;
  };
  useDeleteMutation: () => {
    mutateAsync: (id: number | string) => Promise<void>;
    isPending: boolean;
  };
  getRowLabel: (row: T) => string;
  onDeleted?: () => void;
}

export function MasterListPage<T extends { id: number | string; encrypted_id: string }>({
  title,
  addLabel,
  basePath,
  exportFilename,
  showStatusFilter = true,
  showExport = true,
  columns,
  exportColumns = [],
  useListQuery,
  useDeleteMutation,
  getRowLabel,
  onDeleted,
}: MasterListPageProps<T>) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [ordering, setOrdering] = useState<string>("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = useListQuery({
    limit: rowsPerPage,
    offset: page * rowsPerPage,
    search: debouncedSearch || undefined,
    is_approved: statusFilter,
    ordering: ordering || undefined,
  });

  const deleteMutation = useDeleteMutation();
  const rows = data?.results || [];
  const totalCount = data?.count || 0;

  return (
    <>
      <UmsDataTable
        title={title}
        rows={rows}
        totalCount={totalCount}
        columns={columns}
        loading={isLoading || isFetching}
        search={searchInput}
        onSearchChange={setSearchInput}
        showStatusFilter={showStatusFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={(next) => {
          setStatusFilter(next);
          setPage(0);
        }}
        ordering={ordering}
        onOrderingChange={(nextOrdering) => {
          setOrdering(nextOrdering);
          setPage(0);
        }}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(nextLimit) => {
          setRowsPerPage(nextLimit);
          setPage(0);
        }}
        headerActions={
          <>
            {showExport && exportColumns.length > 0 && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadOutlinedIcon fontSize="small" />}
                onClick={() => exportToExcel(rows, exportColumns, exportFilename)}
                disabled={rows.length === 0}
              >
                Export
              </Button>
            )}
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon fontSize="small" />}
              onClick={() => router.push(`${basePath}/add`)}
            >
              {addLabel}
            </Button>
          </>
        }
        onEdit={(row) => router.push(`${basePath}/edit?id=${encodeURIComponent(row.encrypted_id)}`)}
        editHref={(row) => `${basePath}/edit?id=${encodeURIComponent(row.encrypted_id)}`}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        description={`Are you sure you want to delete "${deleteTarget ? getRowLabel(deleteTarget) : ""}"?`}
        loading={deleteMutation.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteMutation.mutateAsync(deleteTarget.encrypted_id);
          setDeleteTarget(null);
          onDeleted?.();
        }}
      />
    </>
  );
}
