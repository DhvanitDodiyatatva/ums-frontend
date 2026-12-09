"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { eligibilityHeadHooks } from "@/features/masters/hooks";
import type { EligibilityHead } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function EligibilityHeadListPage() {
  return (
    <MasterListPage<EligibilityHead>
      title="Eligibility Heads"
      addLabel="Add Eligibility Head"
      basePath="/ums/eligibility-head"
      exportFilename="eligibility-heads"
      useListQuery={eligibilityHeadHooks.useList}
      useDeleteMutation={eligibilityHeadHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Eligibility Head Name", minWidth: 240, render: (r) => r.name },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "Eligibility Head Name", accessor: (r) => r.name },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
