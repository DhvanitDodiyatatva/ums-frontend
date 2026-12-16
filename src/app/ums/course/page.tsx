"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { UmsDataTable, type StatusFilterValue } from "@/components/common/UmsDataTable";
import { StatusChip } from "@/components/common/StatusChip";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { ImportModal } from "@/components/common/ImportModal";
import { useToast } from "@/components/common/ToastProvider";
import { CourseOfferingsModal } from "@/features/course/components/CourseOfferingsModal";
import { courseApi } from "@/features/course/api";
import { courseHooks } from "@/features/course/hooks";
import type { Course } from "@/features/course/types";
import { exportToExcel, formatDisplayDateTime } from "@/lib/formatters";

export default function CourseListPage() {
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
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [offeringsCourse, setOfferingsCourse] = useState<Course | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = courseHooks.useList({
    limit: rowsPerPage,
    offset: page * rowsPerPage,
    search: debouncedSearch || undefined,
    is_approved: statusFilter,
    ordering: ordering || undefined,
  });

  const deleteMutation = courseHooks.useDelete();
  const rows = data?.results || [];
  const totalCount = data?.count || 0;

  const handleExport = async () => {
    try {
      const blob = await courseApi.exportExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "courses.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      showSuccess("Courses exported.");
    } catch {
      showError("Failed to export Courses.");
    }
  };

  return (
    <>
      <UmsDataTable<Course>
        title="Courses"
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
          { id: "name", label: "Course Name", minWidth: 220, render: (r) => r.name },
          { id: "code", label: "Course Code", minWidth: 140, render: (r) => r.code },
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
            minWidth: 130,
            render: (r) => (
              <StatusChip
                active={r.proposed_status === "Approved"}
                activeLabel={r.proposed_status || "Approved"}
                inactiveLabel={r.proposed_status || "Pending"}
              />
            ),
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
              onClick={() => router.push("/ums/course/add")}
            >
              Add Course
            </Button>
          </>
        }
        onEdit={(row) =>
          router.push(`/ums/course/edit?id=${encodeURIComponent(row.encrypted_id)}&f.tab=~0`)
        }
        editHref={(row) =>
          `/ums/course/edit?id=${encodeURIComponent(row.encrypted_id)}&f.tab=~0`
        }
        extraRowActions={[
          {
            label: "View Course Offerings",
            icon: <VisibilityOutlinedIcon fontSize="small" />,
            onClick: (row) => setOfferingsCourse(row),
          },
        ]}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <CourseOfferingsModal
        open={Boolean(offeringsCourse)}
        courseEncId={offeringsCourse?.encrypted_id || null}
        courseName={offeringsCourse?.name}
        courseCode={offeringsCourse?.code}
        onClose={() => setOfferingsCourse(null)}
      />

      <ImportModal
        open={importOpen}
        title="Import Courses"
        onClose={() => setImportOpen(false)}
        onDownloadTemplate={() =>
          exportToExcel(
            [
              {
                name: "Data Structures",
                code: "CS-201",
                shortName: "DS",
                displayCode: "201",
                marksheetName: "Data Structures",
                year: "2024",
                facultyCode: "FET",
                bosName: "BOS Computer Engineering",
                active: "TRUE",
                practical: "TRUE",
                internal: "FALSE",
                gpa: "TRUE",
              },
            ],
            [
              { header: "Course Name", accessor: (r) => r.name },
              { header: "Course Code", accessor: (r) => r.code },
              { header: "Short Name", accessor: (r) => r.shortName },
              { header: "Display Code", accessor: (r) => r.displayCode },
              { header: "Marksheet Name", accessor: (r) => r.marksheetName },
              { header: "Effective Year", accessor: (r) => r.year },
              { header: "Faculty Code", accessor: (r) => r.facultyCode },
              { header: "BOS Name", accessor: (r) => r.bosName },
              { header: "Is Active", accessor: (r) => r.active },
              { header: "Is Practical", accessor: (r) => r.practical },
              { header: "Is Internal", accessor: (r) => r.internal },
              { header: "Calculated For GPA", accessor: (r) => r.gpa },
            ],
            "courses-template"
          )
        }
        onImport={async (file) => {
          const summary = await courseApi.importFile(file);
          void queryClient.invalidateQueries({ queryKey: ["course"] });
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
