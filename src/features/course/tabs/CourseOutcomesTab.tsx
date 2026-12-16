"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Button,
  CircularProgress,
  Grid2 as Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { RichTextEditor } from "@/components/common/RichTextEditor";
import { useToast } from "@/components/common/ToastProvider";
import { extractApiErrorMessage } from "@/features/masters/hooks";
import { courseApi } from "@/features/course/api";
import type { CourseOutcomeItem } from "@/features/course/types";
import { UMS_COLORS } from "@/lib/theme";

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function CourseOutcomesTab({ courseEncId }: { courseEncId: string }) {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const syllabusQuery = useQuery({
    queryKey: ["course-syllabus", courseEncId],
    queryFn: () => courseApi.getSyllabus(courseEncId),
  });
  const practicalsQuery = useQuery({
    queryKey: ["course-practicals", courseEncId],
    queryFn: () => courseApi.getPracticals(courseEncId),
  });
  const outcomesQuery = useQuery({
    queryKey: ["course-outcomes", courseEncId],
    queryFn: () => courseApi.getOutcomes(courseEncId),
  });

  const [items, setItems] = useState<CourseOutcomeItem[]>([
    { statement: "", weightage: "", syllabus_detail_ids: [], practical_tutorial_ids: [] },
  ]);

  useEffect(() => {
    if (outcomesQuery.data) {
      setItems(
        outcomesQuery.data.length > 0
          ? outcomesQuery.data.map((o) => ({
              id: o.id,
              statement: o.statement,
              weightage: String(o.weightage),
              syllabus_detail_ids: o.syllabus_detail_ids || [],
              practical_tutorial_ids: o.practical_tutorial_ids || [],
            }))
          : [{ statement: "", weightage: "", syllabus_detail_ids: [], practical_tutorial_ids: [] }]
      );
    }
  }, [outcomesQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      courseApi.saveOutcomes(
        courseEncId,
        items.map((o) => ({
          statement: o.statement,
          weightage: Number(o.weightage || 0),
          syllabus_detail_ids: o.syllabus_detail_ids,
          practical_tutorial_ids: o.practical_tutorial_ids,
        }))
      ),
    onSuccess: () => {
      showSuccess("Course Outcomes saved.");
      void queryClient.invalidateQueries({ queryKey: ["course-outcomes", courseEncId] });
    },
    onError: (err) => {
      showError(extractApiErrorMessage(err, "Failed to save Course Outcomes."));
    },
  });

  if (outcomesQuery.isLoading) {
    return (
      <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={26} />
      </Box>
    );
  }

  const syllabusOptions = (syllabusQuery.data || [])
    .filter((s) => s.id !== undefined)
    .map((s, i) => ({
      id: s.id as number,
      label: `Chapter ${i + 1}: ${stripHtml(s.content).slice(0, 60) || "Untitled"}`,
    }));

  const practicalOptions = (practicalsQuery.data || [])
    .filter((p) => p.id !== undefined)
    .map((p, i) => ({
      id: p.id as number,
      label: `Practical ${i + 1}: ${stripHtml(p.content).slice(0, 60) || "Untitled"}`,
    }));

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" fontWeight={600}>
          Course Outcome
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon fontSize="small" />}
          onClick={() =>
            setItems((prev) => [
              ...prev,
              { statement: "", weightage: "", syllabus_detail_ids: [], practical_tutorial_ids: [] },
            ])
          }
        >
          Add More
        </Button>
      </Stack>

      {items.map((item, idx) => (
        <Paper key={idx} variant="outlined" sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" fontWeight={600}>
                Course Outcome: {idx + 1}
              </Typography>
              <IconButton
                size="small"
                color="error"
                disabled={items.length === 1}
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Stack>

            <RichTextEditor
              label="Course Outcome Statements"
              required
              value={item.statement}
              onChange={(html) => {
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, statement: html } : row))
                );
              }}
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Weightage (%) *"
                  placeholder="Ex. 15"
                  type="number"
                  size="small"
                  fullWidth
                  value={item.weightage}
                  onChange={(e) => {
                    const val = e.target.value;
                    setItems((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, weightage: val } : row))
                    );
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <MultiSelectCombobox
                  label="Syllabus"
                  placeholder="Select Syllabus"
                  options={syllabusOptions}
                  loading={syllabusQuery.isLoading}
                  value={item.syllabus_detail_ids}
                  onChange={(vals) => {
                    const nextIds = vals.map(Number);
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, syllabus_detail_ids: nextIds } : row
                      )
                    );
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <MultiSelectCombobox
                  label="Practical"
                  placeholder="Select Practicals"
                  options={practicalOptions}
                  loading={practicalsQuery.isLoading}
                  value={item.practical_tutorial_ids}
                  onChange={(vals) => {
                    const nextIds = vals.map(Number);
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, practical_tutorial_ids: nextIds } : row
                      )
                    );
                  }}
                />
              </Grid>
            </Grid>
          </Stack>
        </Paper>
      ))}

      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        <Button
          type="button"
          onClick={() => {
            if (outcomesQuery.data && outcomesQuery.data.length > 0) {
              setItems(outcomesQuery.data);
            }
          }}
          sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary }}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="contained"
          disabled={saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          {saveMutation.isPending ? "Saving..." : "Submit"}
        </Button>
      </Stack>
    </Stack>
  );
}
