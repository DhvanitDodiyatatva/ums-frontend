"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { RichTextEditor } from "@/components/common/RichTextEditor";
import { useToast } from "@/components/common/ToastProvider";
import { extractApiErrorMessage } from "@/features/masters/hooks";
import { courseApi } from "@/features/course/api";
import { UMS_COLORS } from "@/lib/theme";

interface RichItemRow {
  id?: number;
  content: string;
  content_hours: string;
}

export function CourseRichItemsTab({
  courseEncId,
  mode,
}: {
  courseEncId: string;
  mode: "syllabus" | "practical";
}) {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();
  const isSyllabus = mode === "syllabus";
  const queryKey = [isSyllabus ? "course-syllabus" : "course-practicals", courseEncId];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () =>
      isSyllabus ? courseApi.getSyllabus(courseEncId) : courseApi.getPracticals(courseEncId),
  });

  const [items, setItems] = useState<RichItemRow[]>([{ content: "", content_hours: "" }]);

  useEffect(() => {
    if (data) {
      setItems(
        data.length > 0
          ? data.map((item) => ({
              id: item.id,
              content: item.content,
              content_hours:
                item.content_hours !== null && item.content_hours !== undefined
                  ? String(item.content_hours)
                  : "",
            }))
          : [{ content: "", content_hours: "" }]
      );
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      if (isSyllabus) {
        await courseApi.saveSyllabus(
          courseEncId,
          items.map((item) => ({
            id: item.id,
            content: item.content,
            content_hours: Number(item.content_hours || 0),
          }))
        );
        return;
      }
      await courseApi.savePracticals(
        courseEncId,
        items.map((item) => ({
          id: item.id,
          content: item.content,
          content_hours: item.content_hours ? Number(item.content_hours) : null,
        }))
      );
    },
    onSuccess: () => {
      showSuccess(isSyllabus ? "Syllabus Details saved." : "Practical / Tutorial Details saved.");
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => {
      showError(extractApiErrorMessage(err, "Failed to save items."));
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={26} />
      </Box>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" fontWeight={600}>
          {isSyllabus ? "Syllabus Detail" : "Practical Tutorial"}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon fontSize="small" />}
          onClick={() => setItems((prev) => [...prev, { content: "", content_hours: "" }])}
        >
          Add More
        </Button>
      </Stack>

      {items.map((item, idx) => (
        <Paper key={idx} variant="outlined" sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" fontWeight={600}>
                {isSyllabus ? `Course Chapter ${idx + 1}` : `Practicals / Tutorials: ${idx + 1}`}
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
              label="Content"
              required
              value={item.content}
              onChange={(html) => {
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, content: html } : row))
                );
              }}
            />

            <TextField
              label={isSyllabus ? "Content hours *" : "Content hours"}
              placeholder="Enter hours"
              type="number"
              size="small"
              sx={{ maxWidth: 260 }}
              value={item.content_hours}
              onChange={(e) => {
                const val = e.target.value;
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, content_hours: val } : row))
                );
              }}
            />
          </Stack>
        </Paper>
      ))}

      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        <Button
          type="button"
          onClick={() => {
            if (data && data.length > 0) {
              setItems(
                data.map((d) => ({
                  id: d.id,
                  content: d.content,
                  content_hours: d.content_hours !== null ? String(d.content_hours) : "",
                }))
              );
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
