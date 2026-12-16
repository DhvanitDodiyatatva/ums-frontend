"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { programTypeHooks } from "@/features/program/hooks";
import type { ProgramType } from "@/features/program/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function ProgramTypeListPage() {
  return (
    <MasterListPage<ProgramType>
      title="Program Types"
      addLabel="Add"
      basePath="/ums/program-type"
      exportFilename="program-types"
      showExport={false}
      useListQuery={programTypeHooks.useList}
      useDeleteMutation={programTypeHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Program Type Name", minWidth: 220, render: (r) => r.name },
        {
          id: "status",
          label: "Is Active",
          sortKey: "is_approved",
          minWidth: 110,
          render: (r) => <StatusChip active={r.is_approved} />,
        },
        {
          id: "program_level",
          label: "Program Level",
          sortKey: "program_level__name",
          minWidth: 160,
          render: (r) => r.program_level?.name || "—",
        },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
    />
  );
}
