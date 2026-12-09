"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { facultyHooks } from "@/features/masters/hooks";
import type { Faculty } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function FacultyListPage() {
  return (
    <MasterListPage<Faculty>
      title="Faculties"
      addLabel="Add Faculty"
      basePath="/ums/faculty"
      exportFilename="faculties"
      useListQuery={facultyHooks.useList}
      useDeleteMutation={facultyHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Faculty Name", minWidth: 220, render: (r) => r.name },
        { id: "code", label: "Code", minWidth: 100, render: (r) => r.code },
        { id: "short_name", label: "Short Name", minWidth: 110, render: (r) => r.short_name || "—" },
        { id: "degree_code", label: "Degree Code", minWidth: 110, render: (r) => r.degree_code || "—" },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "Faculty Name", accessor: (r) => r.name },
        { header: "Code", accessor: (r) => r.code },
        { header: "Short Name", accessor: (r) => r.short_name },
        { header: "Degree Code", accessor: (r) => r.degree_code },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
