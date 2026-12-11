"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { qualifyingHeadTemplateHooks } from "@/features/qualifying-head/hooks";
import type { QualifyingHeadTemplate } from "@/features/qualifying-head/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function QualifyingHeadTemplateListPage() {
  return (
    <MasterListPage<QualifyingHeadTemplate>
      title="Qualifying Head Templates"
      addLabel="Qualifying Head Template"
      basePath="/ums/qualifying-head-template"
      exportFilename="qualifying-head-templates"
      showExport={false}
      useListQuery={qualifyingHeadTemplateHooks.useList}
      useDeleteMutation={qualifyingHeadTemplateHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        {
          id: "name",
          label: "Qualifying Head Template Name",
          minWidth: 240,
          render: (r) => r.name,
        },
        {
          id: "display_preference_no",
          label: "Display Preference No",
          minWidth: 160,
          render: (r) => r.display_preference_no,
        },
        {
          id: "status",
          label: "Status",
          sortKey: "is_approved",
          minWidth: 110,
          render: (r) => <StatusChip active={r.is_approved} />,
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
    />
  );
}
