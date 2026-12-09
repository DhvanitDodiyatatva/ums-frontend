"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { bosHooks } from "@/features/masters/hooks";
import type { BoardOfStudies } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function BosListPage() {
  return (
    <MasterListPage<BoardOfStudies>
      title="Boards of Studies (BOS)"
      addLabel="Add BOS"
      basePath="/ums/bos"
      exportFilename="bos"
      useListQuery={bosHooks.useList}
      useDeleteMutation={bosHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "BOS Name", minWidth: 220, render: (r) => r.name },
        { id: "faculty", label: "Faculty Name", sortKey: "faculty__name", minWidth: 200, render: (r) => r.faculty_name },
        { id: "bos_chair", label: "BOS Chair", minWidth: 160, render: (r) => r.bos_chair || "—" },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "BOS Name", accessor: (r) => r.name },
        { header: "Faculty Name", accessor: (r) => r.faculty_name },
        { header: "BOS Chair", accessor: (r) => r.bos_chair },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
