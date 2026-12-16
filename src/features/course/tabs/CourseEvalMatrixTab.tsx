"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid2 as Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { useToast } from "@/components/common/ToastProvider";
import { extractApiErrorMessage } from "@/features/masters/hooks";
import { courseApi } from "@/features/course/api";
import type { CourseEvaluationMatrix, CourseEvaluationMatrixPayload } from "@/features/course/types";
import { UMS_COLORS } from "@/lib/theme";

interface MatrixDraft {
  key: string;
  encrypted_id?: string;
  id?: number;
  name: string;
  theory_hrs_per_week: string;
  practical_hrs_per_week: string;
  tutorial_hrs_per_week: string;
  credits: string;
  external_theory_exam_hrs: string;
  external_practical_exam_hrs: string;
  internal_total_theory_marks: string;
  internal_passing_theory_marks: string;
  external_total_theory_marks: string;
  external_passing_theory_marks: string;
  internal_total_practical_marks: string;
  internal_passing_practical_marks: string;
  external_total_practical_marks: string;
  external_passing_practical_marks: string;
  final_total_marks: string;
  final_passing_marks: string;
  is_approved: boolean;
}

function toDraft(m?: CourseEvaluationMatrix): MatrixDraft {
  return {
    key: m ? `saved-${m.id}` : `new-${Date.now()}-${Math.random()}`,
    encrypted_id: m?.encrypted_id,
    id: m?.id,
    name: m?.name || "",
    theory_hrs_per_week: String(m?.theory_hrs_per_week ?? "0"),
    practical_hrs_per_week: String(m?.practical_hrs_per_week ?? "0"),
    tutorial_hrs_per_week: String(m?.tutorial_hrs_per_week ?? "0"),
    credits: String(m?.credits ?? "0"),
    external_theory_exam_hrs: String(m?.external_theory_exam_hrs ?? "0"),
    external_practical_exam_hrs: String(m?.external_practical_exam_hrs ?? "0"),
    internal_total_theory_marks: String(m?.internal_total_theory_marks ?? "0"),
    internal_passing_theory_marks: String(m?.internal_passing_theory_marks ?? "0"),
    external_total_theory_marks: String(m?.external_total_theory_marks ?? "0"),
    external_passing_theory_marks: String(m?.external_passing_theory_marks ?? "0"),
    internal_total_practical_marks: String(m?.internal_total_practical_marks ?? "0"),
    internal_passing_practical_marks: String(m?.internal_passing_practical_marks ?? "0"),
    external_total_practical_marks: String(m?.external_total_practical_marks ?? "0"),
    external_passing_practical_marks: String(m?.external_passing_practical_marks ?? "0"),
    final_total_marks: String(m?.final_total_marks ?? "0"),
    final_passing_marks: String(m?.final_passing_marks ?? "0"),
    is_approved: m?.is_approved ?? true,
  };
}

function MatrixCard({
  courseEncId,
  courseCode,
  initial,
  onRemoveUnsaved,
  onSaved,
  onRequestDelete,
}: {
  courseEncId: string;
  courseCode: string;
  initial: MatrixDraft;
  onRemoveUnsaved?: () => void;
  onSaved: () => void;
  onRequestDelete?: (encId: string, label: string) => void;
}) {
  const { showSuccess, showError } = useToast();
  const [draft, setDraft] = useState<MatrixDraft>(initial);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!draft.name.trim()) {
        throw new Error("Matrix Name is required.");
      }
      const payload: CourseEvaluationMatrixPayload = {
        course_encrypted_id: courseEncId,
        name: draft.name.trim(),
        theory_hrs_per_week: Number(draft.theory_hrs_per_week || 0),
        practical_hrs_per_week: Number(draft.practical_hrs_per_week || 0),
        tutorial_hrs_per_week: Number(draft.tutorial_hrs_per_week || 0),
        credits: Number(draft.credits || 0),
        external_theory_exam_hrs: Number(draft.external_theory_exam_hrs || 0),
        external_practical_exam_hrs: Number(draft.external_practical_exam_hrs || 0),
        internal_total_theory_marks: Number(draft.internal_total_theory_marks || 0),
        internal_passing_theory_marks: Number(draft.internal_passing_theory_marks || 0),
        external_total_theory_marks: Number(draft.external_total_theory_marks || 0),
        external_passing_theory_marks: Number(draft.external_passing_theory_marks || 0),
        internal_total_practical_marks: Number(draft.internal_total_practical_marks || 0),
        internal_passing_practical_marks: Number(draft.internal_passing_practical_marks || 0),
        external_total_practical_marks: Number(draft.external_total_practical_marks || 0),
        external_passing_practical_marks: Number(draft.external_passing_practical_marks || 0),
        final_total_marks: Number(draft.final_total_marks || 0),
        final_passing_marks: Number(draft.final_passing_marks || 0),
        is_approved: draft.is_approved,
      };
      if (draft.encrypted_id) {
        return courseApi.updateEvalMatrix(draft.encrypted_id, payload);
      }
      return courseApi.createEvalMatrix(payload);
    },
    onSuccess: () => {
      showSuccess(
        draft.encrypted_id ? "Evaluation Matrix updated." : "Evaluation Matrix created."
      );
      onSaved();
    },
    onError: (err) => {
      showError(extractApiErrorMessage(err, "Failed to save Evaluation Matrix."));
    },
  });

  const numField = (label: string, key: keyof MatrixDraft, required = true) => (
    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
      <TextField
        label={required ? `${label} *` : label}
        type="number"
        size="small"
        fullWidth
        value={draft[key]}
        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
      />
    </Grid>
  );

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={2.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle1" fontWeight={600}>
            Evaluation Matrix · {courseCode} / {draft.id ? `#${draft.id}` : "New"}
          </Typography>
          {draft.encrypted_id && onRequestDelete && (
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutlineIcon fontSize="small" />}
              onClick={() => onRequestDelete(draft.encrypted_id as string, draft.name)}
            >
              Delete Evaluation Matrix
            </Button>
          )}
        </Stack>

        <Typography variant="subtitle2" color="primary.main">
          Hours and credit
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Name *"
              size="small"
              fullWidth
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
            />
          </Grid>
          {numField("Theory Hours Per Week", "theory_hrs_per_week")}
          {numField("Practical Hours Per Week", "practical_hrs_per_week")}
          {numField("Tutorial Hours Per Week", "tutorial_hrs_per_week")}
          {numField("Credit", "credits")}
        </Grid>

        <Divider />
        <Typography variant="subtitle2" color="primary.main">
          Exam hours
        </Typography>
        <Grid container spacing={2}>
          {numField("External Theory Exam Hours", "external_theory_exam_hrs")}
          {numField("External Practical Exam Hours", "external_practical_exam_hrs")}
        </Grid>

        <Divider />
        <Typography variant="subtitle2" color="primary.main">
          Marks
        </Typography>
        <Grid container spacing={2}>
          {numField("Internal Total Theory Marks", "internal_total_theory_marks")}
          {numField("Internal Passing Theory Marks", "internal_passing_theory_marks")}
          {numField("External Total Theory Marks", "external_total_theory_marks")}
          {numField("External Passing Theory Marks", "external_passing_theory_marks")}
          {numField("Internal Total Practical Marks", "internal_total_practical_marks")}
          {numField("Internal Passing Practical Marks", "internal_passing_practical_marks")}
          {numField("External Total Practical Marks", "external_total_practical_marks")}
          {numField("External Passing Practical Marks", "external_passing_practical_marks")}
          {numField("Final Total Marks", "final_total_marks", false)}
          {numField("Final Passing Marks", "final_passing_marks", false)}
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={draft.is_approved}
                  onChange={(e) => setDraft((prev) => ({ ...prev, is_approved: e.target.checked }))}
                />
              }
              label="Is Approved ?"
            />
          </Grid>
        </Grid>

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button
            type="button"
            onClick={() => {
              if (!draft.encrypted_id && onRemoveUnsaved) {
                onRemoveUnsaved();
              } else {
                setDraft(initial);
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
            {saveMutation.isPending
              ? "Saving..."
              : draft.encrypted_id
                ? "Update"
                : "Create"}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

export function CourseEvalMatrixTab({
  courseEncId,
  courseCode,
}: {
  courseEncId: string;
  courseCode: string;
}) {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();
  const [unsavedDrafts, setUnsavedDrafts] = useState<MatrixDraft[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ encId: string; name: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["course-eval-matrix", courseEncId],
    queryFn: () => courseApi.listEvalMatrices(courseEncId),
  });

  const deleteMutation = useMutation({
    mutationFn: (encId: string) => courseApi.deleteEvalMatrix(encId),
    onSuccess: () => {
      showSuccess("Evaluation Matrix deleted.");
      void queryClient.invalidateQueries({ queryKey: ["course-eval-matrix", courseEncId] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      showError(extractApiErrorMessage(err, "Failed to delete Evaluation Matrix."));
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={26} />
      </Box>
    );
  }

  const savedMatrices = data || [];

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" fontWeight={600}>
          Evaluation Matrix
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon fontSize="small" />}
          onClick={() => setUnsavedDrafts((prev) => [...prev, toDraft()])}
        >
          Add Evaluation Matrix
        </Button>
      </Stack>

      {savedMatrices.length === 0 && unsavedDrafts.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            No evaluation matrices added yet. Click &quot;Add Evaluation Matrix&quot; to create one.
          </Typography>
        </Paper>
      )}

      {savedMatrices.map((m) => (
        <MatrixCard
          key={`saved-${m.id}`}
          courseEncId={courseEncId}
          courseCode={courseCode}
          initial={toDraft(m)}
          onSaved={() =>
            void queryClient.invalidateQueries({ queryKey: ["course-eval-matrix", courseEncId] })
          }
          onRequestDelete={(encId, name) => setDeleteTarget({ encId, name })}
        />
      ))}

      {unsavedDrafts.map((draft) => (
        <MatrixCard
          key={draft.key}
          courseEncId={courseEncId}
          courseCode={courseCode}
          initial={draft}
          onRemoveUnsaved={() =>
            setUnsavedDrafts((prev) => prev.filter((item) => item.key !== draft.key))
          }
          onSaved={() => {
            setUnsavedDrafts((prev) => prev.filter((item) => item.key !== draft.key));
            void queryClient.invalidateQueries({ queryKey: ["course-eval-matrix", courseEncId] });
          }}
        />
      ))}

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        description={`Delete evaluation matrix "${deleteTarget?.name || ""}"?`}
        loading={deleteMutation.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.encId);
        }}
      />
    </Stack>
  );
}
