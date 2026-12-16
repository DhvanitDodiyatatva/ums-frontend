"use client";

import { MasterListPage } from "@/features/masters/components/MasterListPage";
import { courseGroupPolicyHooks } from "@/features/course/hooks";
import type { CourseGroupPolicy } from "@/features/course/types";
import { StatusChip } from "@/components/common/StatusChip";
import { formatDisplayDateTime } from "@/lib/formatters";

export default function CourseGroupPolicyListPage() {
  return (
    <MasterListPage<CourseGroupPolicy>
      title="Group Policy"
      addLabel="Create Group Policy"
      basePath="/ums/course-group-policy"
      exportFilename="course-group-policies"
      showExport={false}
      useListQuery={courseGroupPolicyHooks.useList}
      useDeleteMutation={courseGroupPolicyHooks.useDelete}
      getRowLabel={(r) => r.name}
      columns={[
        { id: "name", label: "Group Policy Name", minWidth: 200, render: (r) => r.name },
        { id: "course_group", label: "Group Name", sortKey: "course_group__name", minWidth: 180, render: (r) => r.course_group_name },
        { id: "status", label: "Status", sortKey: "is_approved", minWidth: 110, render: (r) => <StatusChip active={r.is_approved} /> },
        {
          id: "proposed_status",
          label: "Approval Status",
          minWidth: 130,
          render: (r) => <StatusChip active={r.proposed_status === "Approved"} activeLabel={r.proposed_status || "Approved"} inactiveLabel={r.proposed_status || "Pending"} />,
        },
        { id: "min_courses", label: "Min Course", minWidth: 110, render: (r) => r.min_courses },
        { id: "max_courses", label: "Max Course", minWidth: 110, render: (r) => r.max_courses },
        { id: "created_at", label: "Created At", minWidth: 170, render: (r) => formatDisplayDateTime(r.created_at) },
        { id: "updated_at", label: "Last Updated At", minWidth: 170, render: (r) => formatDisplayDateTime(r.updated_at) },
      ]}
    />
  );
}
