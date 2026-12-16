"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { StatusChip } from "@/components/common/StatusChip";
import { courseHooks } from "@/features/course/hooks";
import { CourseBasicTab } from "@/features/course/tabs/CourseBasicTab";
import { CourseEvalMatrixTab } from "@/features/course/tabs/CourseEvalMatrixTab";
import { CourseRichItemsTab } from "@/features/course/tabs/CourseRichItemsTab";
import { CourseLinksTab } from "@/features/course/tabs/CourseLinksTab";
import { CourseOutcomesTab } from "@/features/course/tabs/CourseOutcomesTab";
import { UMS_COLORS } from "@/lib/theme";

const COURSE_TABS = [
  "Course",
  "Evaluation Matrix",
  "Syllabus Detail",
  "Practical Tutorial",
  "Reference Book",
  "Supplementary Learning Material",
  "Course Outcome",
];

function parseTabIndex(raw: string | null): number {
  if (!raw) return 0;
  const cleaned = raw.replace("~", "");
  const num = Number(cleaned);
  if (Number.isNaN(num) || num < 0 || num >= COURSE_TABS.length) return 0;
  return num;
}

export function CourseWorkspace({ editId }: { editId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = editId ? parseTabIndex(searchParams.get("f.tab")) : 0;

  const detailQuery = courseHooks.useDetail(editId ?? null);
  const course = detailQuery.data;

  useEffect(() => {
    if (course?.name) {
      document.title = `${course.name} | UMS`;
    }
    return () => {
      document.title = "UMS | University Management System";
    };
  }, [course?.name]);

  const handleTabChange = (_: unknown, nextTab: number) => {
    if (!editId) return;
    router.replace(`/ums/course/edit?id=${encodeURIComponent(editId)}&f.tab=~${nextTab}`);
  };

  if (editId && detailQuery.isLoading) {
    return (
      <Paper variant="outlined" sx={{ p: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={30} />
      </Paper>
    );
  }

  if (editId && (detailQuery.isError || !course)) {
    return (
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Alert severity="error">Course not found or invalid encrypted identifier.</Alert>
      </Paper>
    );
  }

  return (
    <Stack spacing={2.5}>
      {editId && course && (
        <Paper variant="outlined" sx={{ p: 2.5, bgcolor: UMS_COLORS.surface }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                bgcolor: UMS_COLORS.primarySoftBg,
                color: UMS_COLORS.primary,
                fontWeight: 700,
              }}
            >
              {course.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                <Typography variant="h6" fontWeight={700}>
                  {course.name}
                </Typography>
                <StatusChip active={course.is_approved} />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                Code: <strong>{course.code}</strong>
                {course.short_name ? ` · Short name: ${course.short_name}` : ""}
                {course.paper_effective_year ? ` · Effective year: ${course.paper_effective_year}` : ""}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      )}

      <Paper variant="outlined" sx={{ bgcolor: UMS_COLORS.surface, overflow: "hidden" }}>
        <Stack direction={{ xs: "column", md: "row" }}>
          <Box
            sx={{
              width: { xs: "100%", md: 240 },
              flexShrink: 0,
              borderRight: { md: `1px solid ${UMS_COLORS.border}` },
              borderBottom: { xs: `1px solid ${UMS_COLORS.border}`, md: "none" },
              bgcolor: UMS_COLORS.background,
              py: 1.5,
            }}
          >
            <Tabs
              orientation="vertical"
              value={activeTab}
              onChange={handleTabChange}
              sx={{
                "& .MuiTab-root": {
                  alignItems: "flex-start",
                  textAlign: "left",
                  textTransform: "none",
                  minHeight: 42,
                  px: 2.5,
                  fontSize: "0.875rem",
                },
                "& .Mui-selected": {
                  bgcolor: UMS_COLORS.primarySoftBg,
                  color: UMS_COLORS.primary,
                  fontWeight: 600,
                },
              }}
            >
              {COURSE_TABS.map((label, idx) => (
                <Tab key={label} label={label} disabled={!editId && idx > 0} />
              ))}
            </Tabs>
          </Box>

          <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, minWidth: 0 }}>
            {activeTab === 0 && <CourseBasicTab course={course} editId={editId} />}
            {editId && course && activeTab === 1 && (
              <CourseEvalMatrixTab courseEncId={editId} courseCode={course.code} />
            )}
            {editId && activeTab === 2 && (
              <CourseRichItemsTab courseEncId={editId} mode="syllabus" />
            )}
            {editId && activeTab === 3 && (
              <CourseRichItemsTab courseEncId={editId} mode="practical" />
            )}
            {editId && activeTab === 4 && (
              <CourseLinksTab courseEncId={editId} mode="books" />
            )}
            {editId && activeTab === 5 && (
              <CourseLinksTab courseEncId={editId} mode="materials" />
            )}
            {editId && activeTab === 6 && <CourseOutcomesTab courseEncId={editId} />}
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}
