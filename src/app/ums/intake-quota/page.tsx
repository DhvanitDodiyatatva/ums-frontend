"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { intakeQuotaHooks } from "@/features/masters/hooks";
import type { IntakeQuota } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function IntakeQuotaListPage() {
  return (
    <MasterListPage<IntakeQuota>
      title="Intake Quotas"
      addLabel="Add Intake Quota"
      basePath="/ums/intake-quota"
      exportFilename="intake-quotas"
      useListQuery={intakeQuotaHooks.useList}
      useDeleteMutation={intakeQuotaHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Quota Name", minWidth: 200, render: (r) => r.name },
        { id: "code", label: "Code", minWidth: 100, render: (r) => r.code || "—" },
        {
          id: "percentage",
          label: "Percentage (%)",
          minWidth: 130,
          render: (r) => (r.percentage !== null && r.percentage !== "" ? `${r.percentage}%` : "—"),
        },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "Quota Name", accessor: (r) => r.name },
        { header: "Code", accessor: (r) => r.code },
        { header: "Percentage", accessor: (r) => r.percentage ?? "" },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
