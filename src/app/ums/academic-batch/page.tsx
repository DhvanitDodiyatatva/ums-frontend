"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { academicBatchHooks } from "@/features/masters/hooks";
import type { AcademicBatch } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDate, formatDisplayDateTime } from "@/lib/formatters";

export default function AcademicBatchListPage() {
  return (
    <MasterListPage<AcademicBatch>
      title="Academic Batches"
      addLabel="Add Academic Batch"
      basePath="/ums/academic-batch"
      exportFilename="academic-batches"
      useListQuery={academicBatchHooks.useList}
      useDeleteMutation={academicBatchHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Batch Name", minWidth: 200, render: (r) => r.name },
        { id: "start_date", label: "Start Date", minWidth: 130, render: (r) => formatDisplayDate(r.start_date) },
        { id: "end_date", label: "End Date", minWidth: 130, render: (r) => formatDisplayDate(r.end_date) },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "Batch Name", accessor: (r) => r.name },
        { header: "Start Date", accessor: (r) => r.start_date },
        { header: "End Date", accessor: (r) => r.end_date },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
