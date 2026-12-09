"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { inputTypeHooks } from "@/features/masters/hooks";
import type { InputType } from "@/features/masters/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function InputTypeListPage() {
  return (
    <MasterListPage<InputType>
      title="Input Types"
      addLabel="Add Input Type"
      basePath="/ums/input-type"
      exportFilename="input-types"
      useListQuery={inputTypeHooks.useList}
      useDeleteMutation={inputTypeHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Input Type Name", minWidth: 220, render: (r) => r.name },
        { id: "short_code", label: "Short Code", minWidth: 110, render: (r) => r.short_code },
        { id: "is_choice", label: "Has Choices", minWidth: 110, render: (r) => (r.is_choice ? "Yes" : "No") },
        { id: "is_multi", label: "Multi Select", sortKey: "is_multiple_selection", minWidth: 110, render: (r) => (r.is_multiple_selection ? "Yes" : "No") },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
      exportColumns={[
        { header: "Input Type Name", accessor: (r) => r.name },
        { header: "Short Code", accessor: (r) => r.short_code },
        { header: "Has Choices", accessor: (r) => (r.is_choice ? "Yes" : "No") },
        { header: "Multi Select", accessor: (r) => (r.is_multiple_selection ? "Yes" : "No") },
        { header: "Active", accessor: (r) => (r.is_approved ? "Active" : "Deactive") },
      ]}
    />
  );
}
