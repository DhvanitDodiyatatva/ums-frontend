"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { departmentHooks } from "@/features/masters/hooks";
import type { Department } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function DepartmentListPage() {
  return (
    <MasterListPage<Department>
      title="Departments"
      addLabel="Add Department"
      basePath="/ums/department"
      exportFilename="departments"
      useListQuery={departmentHooks.useList}
      useDeleteMutation={departmentHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Department Name", minWidth: 220, render: (r) => r.name },
        { id: "code", label: "Code", minWidth: 100, render: (r) => r.code || "—" },
        { id: "faculty", label: "Faculty Name", sortKey: "faculty__name", minWidth: 190, render: (r) => r.faculty_name || "—" },
        { id: "academic", label: "Academic Dept", sortKey: "is_academic_department", minWidth: 120, render: (r) => (r.is_academic_department ? "Yes" : "No") },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "Department Name", accessor: (r) => r.name },
        { header: "Code", accessor: (r) => r.code },
        { header: "Faculty Name", accessor: (r) => r.faculty_name },
        { header: "Academic Dept", accessor: (r) => (r.is_academic_department ? "Yes" : "No") },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
