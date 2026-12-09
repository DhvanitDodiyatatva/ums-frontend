export interface NavLeafItem {
  id: string;
  label: string;
  href: string;
  section: string;
  parentLabel?: string;
}

export interface NavGroupItem {
  id: string;
  label: string;
  href?: string;
  children?: NavLeafItem[];
}

export interface NavSection {
  title: string;
  items: NavGroupItem[];
}

export const UMS_NAV_SECTIONS: NavSection[] = [
  // {
  //   title: "INSTITUTION",
  //   items: [
  //     { id: "faculty", label: "Faculty", href: "/ums/faculty" },
  //     { id: "bos", label: "BOS", href: "/ums/bos" },
  //     { id: "department", label: "Department", href: "/ums/department" },
  //   ],
  // },
  {
    title: "ACADEMIC SETUP",
    items: [
      { id: "academic-year", label: "Academic Year", href: "/ums/academic-year" },
      { id: "academic-batch", label: "Academic Batch", href: "/ums/academic-batch" },
      {
        id: "academic-batch-carry-forward",
        label: "Academic Batch Carry Forward",
        href: "/ums/academic-batch-carry-forward",
      },
      // { id: "eligibility-head", label: "Eligibility Head", href: "/ums/eligibility-head" },
      // { id: "intake-quota", label: "Intake Quota", href: "/ums/intake-quota" },
      // { id: "input-type", label: "Input Type", href: "/ums/input-type" },
      {
        id: "qualifying-head-group",
        label: "Qualifying Head",
        children: [
          {
            id: "qualifying-head",
            label: "Qualifying Head",
            href: "/ums/qualifying-head",
            section: "Academic Setup",
            parentLabel: "Qualifying Head",
          },
          {
            id: "qualifying-head-template",
            label: "Qualifying Head Template",
            href: "/ums/qualifying-head-template",
            section: "Academic Setup",
            parentLabel: "Qualifying Head",
          },
        ],
      },
      {
        id: "course-group-nav",
        label: "Course",
        children: [
          {
            id: "course",
            label: "Course",
            href: "/ums/course",
            section: "Academic Setup",
            parentLabel: "Course",
          },
          {
            id: "course-group",
            label: "Course Group",
            href: "/ums/course-group",
            section: "Academic Setup",
            parentLabel: "Course",
          },
          {
            id: "course-group-policy",
            label: "Course Group Policy",
            href: "/ums/course-group-policy",
            section: "Academic Setup",
            parentLabel: "Course",
          },
        ],
      },
      {
        id: "program-group-nav",
        label: "Program",
        children: [
          {
            id: "program",
            label: "Program",
            href: "/ums/program",
            section: "Academic Setup",
            parentLabel: "Program",
          },
          {
            id: "program-level",
            label: "Program Level",
            href: "/ums/program-level",
            section: "Academic Setup",
            parentLabel: "Program",
          },
          {
            id: "program-type",
            label: "Program Type",
            href: "/ums/program-type",
            section: "Academic Setup",
            parentLabel: "Program",
          },
        ],
      },
    ],
  },
];

export const ALL_NAV_LEAVES: NavLeafItem[] = UMS_NAV_SECTIONS.flatMap((section) => {
  const sectionLabel =
    section.title === "INSTITUTION" ? "Institution" : "Academic Setup";
  return section.items.flatMap((item) => {
    if (item.children) {
      return item.children;
    }
    if (item.href) {
      return [
        {
          id: item.id,
          label: item.label,
          href: item.href,
          section: sectionLabel,
        },
      ];
    }
    return [];
  });
});

export interface BreadcrumbTrail {
  crumbs: Array<{ label: string; href?: string }>;
  backHref?: string;
  backLabel?: string;
}

export function resolveBreadcrumbs(pathname: string): BreadcrumbTrail {
  if (pathname === "/ums") {
    return { crumbs: [{ label: "UMS" }, { label: "University Home" }] };
  }

  const matchedLeaf = ALL_NAV_LEAVES.find(
    (leaf) => pathname === leaf.href || pathname.startsWith(`${leaf.href}/`)
  );

  if (!matchedLeaf) {
    return { crumbs: [{ label: "UMS", href: "/ums" }, { label: "Page" }] };
  }

  const crumbs: Array<{ label: string; href?: string }> = [
    { label: "UMS", href: "/ums" },
    { label: matchedLeaf.section },
  ];

  if (matchedLeaf.parentLabel && matchedLeaf.parentLabel !== matchedLeaf.label) {
    crumbs.push({ label: matchedLeaf.parentLabel });
  }

  const isAdd = pathname.endsWith("/add");
  const isEdit = pathname.endsWith("/edit");

  if (isAdd || isEdit) {
    crumbs.push({ label: matchedLeaf.label, href: matchedLeaf.href });
    crumbs.push({ label: isAdd ? "Add" : "Edit" });
    return {
      crumbs,
      backHref: matchedLeaf.href,
      backLabel: `Back to ${matchedLeaf.label}`,
    };
  }

  crumbs.push({ label: matchedLeaf.label });
  return { crumbs };
}
