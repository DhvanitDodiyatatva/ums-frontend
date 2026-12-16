"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { programLevelHooks } from "@/features/program/hooks";
import type { ProgramLevel } from "@/features/program/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function ProgramLevelListPage() {
  return (
    <MasterListPage<ProgramLevel>
      title="Program Levels"
      addLabel="Add"
      basePath="/ums/program-level"
      exportFilename="program-levels"
      showExport={false}
      useListQuery={programLevelHooks.useList}
      useDeleteMutation={programLevelHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Program Level Name", minWidth: 220, render: (r) => r.name },
        {
          id: "status",
          label: "Is Active",
          sortKey: "is_approved",
          minWidth: 110,
          render: (r) => <StatusChip active={r.is_approved} />,
        },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
    />
  );
}
