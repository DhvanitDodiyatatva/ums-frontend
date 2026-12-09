"use client";

import { useAcademicYearContext } from "@/components/layout/AcademicYearContext";
import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { academicYearHooks } from "@/features/academic-year/hooks";
import type { AcademicYear } from "@/features/academic-year/types";
import { formatDisplayDate, formatDisplayDateTime } from "@/lib/formatters";

export default function AcademicYearListPage() {
  const { reloadAcademicYears } = useAcademicYearContext();

  return (
    <MasterListPage<AcademicYear>
      title="Academic Year"
      addLabel="Add Academic Year"
      basePath="/ums/academic-year"
      exportFilename="academic-years"
      showStatusFilter={false}
      showExport={false}
      useListQuery={academicYearHooks.useList}
      useDeleteMutation={academicYearHooks.useDelete}
      getRowLabel={(r) => r.name}
      onDeleted={() => void reloadAcademicYears()}
      columns={[
        { id: "name", label: "Academic Year Name", minWidth: 200, render: (r) => r.name },
        { id: "start_date", label: "Start Date", minWidth: 140, render: (r) => formatDisplayDate(r.start_date) },
        { id: "end_date", label: "End Date", minWidth: 140, render: (r) => formatDisplayDate(r.end_date) },
        { id: "created_at", label: "Created At", minWidth: 180, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 180, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
    />
  );
}
