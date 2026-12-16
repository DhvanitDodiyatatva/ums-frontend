"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid2 as Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { FileUploadDropzone } from "@/components/common/FileUploadDropzone";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { inputTypeHooks } from "@/features/masters/hooks";
import { qualifyingHeadHooks } from "@/features/qualifying-head/hooks";

const qhSchema = z.object({
  name: z.string().trim().min(1, "Qualifying Head name is required"),
  label: z.string().trim().min(1, "Label is required"),
  description: z.string().optional(),
  note_for_students: z.string().optional(),
  preference_no: z.coerce.number().int().min(1, "Preference number must be at least 1"),
  input_type_id: z.number({ required_error: "Input Type is required" }).min(1, "Input Type is required"),
  is_approved: z.boolean(),
  is_compulsory: z.boolean(),
  is_considered_in_merit: z.boolean(),
  is_document_upload_required: z.boolean(),
  is_tie_breaker_evaluation_head: z.boolean(),
  tie_breaker_evaluation_no: z.string().optional(),
  is_example_document: z.boolean(),
  is_exempted_from_entrance_exam: z.boolean(),
  visible_head_on_true_ids: z.array(z.number()),
  visible_head_on_false_ids: z.array(z.number()),
});

type QhFormValues = z.infer<typeof qhSchema>;

export function QualifyingHeadForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = qualifyingHeadHooks.useDetail(editId ?? null);
  const inputTypesQuery = inputTypeHooks.useAll();
  const allHeadsQuery = qualifyingHeadHooks.useAll();
  const createMutation = qualifyingHeadHooks.useCreate();
  const updateMutation = qualifyingHeadHooks.useUpdate();

  const [choices, setChoices] = useState<string[]>([""]);
  const [choiceError, setChoiceError] = useState<string | null>(null);
  const [exampleFile, setExampleFile] = useState<File | null>(null);
  const [existingDocName, setExistingDocName] = useState<string | null>(null);
  const [clearDoc, setClearDoc] = useState(false);

  const {
    register,
    control,
    watch,
    reset,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm<QhFormValues>({
    resolver: zodResolver(qhSchema),
    defaultValues: {
      name: "",
      label: "",
      description: "",
      note_for_students: "",
      preference_no: 1,
      input_type_id: 0,
      is_approved: true,
      is_compulsory: false,
      is_considered_in_merit: false,
      is_document_upload_required: false,
      is_tie_breaker_evaluation_head: false,
      tie_breaker_evaluation_no: "",
      is_example_document: false,
      is_exempted_from_entrance_exam: false,
      visible_head_on_true_ids: [],
      visible_head_on_false_ids: [],
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        label: d.label,
        description: d.description || "",
        note_for_students: d.note_for_students || "",
        preference_no: d.preference_no,
        input_type_id: d.input_type_id,
        is_approved: d.is_approved,
        is_compulsory: d.is_compulsory,
        is_considered_in_merit: d.is_considered_in_merit,
        is_document_upload_required: d.is_document_upload_required,
        is_tie_breaker_evaluation_head: d.is_tie_breaker_evaluation_head,
        tie_breaker_evaluation_no:
          d.tie_breaker_evaluation_no !== null ? String(d.tie_breaker_evaluation_no) : "",
        is_example_document: d.is_example_document,
        is_exempted_from_entrance_exam: d.is_exempted_from_entrance_exam,
        visible_head_on_true_ids: (d.visible_head_on_true_data || []).map((h) => h.id),
        visible_head_on_false_ids: (d.visible_head_on_false_data || []).map((h) => h.id),
      });
      setChoices(
        d.choice_data && d.choice_data.length > 0 ? d.choice_data.map((c) => c.name) : [""]
      );
      setExistingDocName(d.example_document ? d.example_document.split("/").pop() || d.example_document : null);
      setExampleFile(null);
      setClearDoc(false);
    }
  }, [detailQuery.data, reset]);

  const inputTypeId = watch("input_type_id");
  const isTieBreaker = watch("is_tie_breaker_evaluation_head");
  const isExampleDoc = watch("is_example_document");

  const selectedInputType = (inputTypesQuery.data || []).find((it) => it.id === inputTypeId);
  const isChoiceType = Boolean(selectedInputType?.is_choice);
  const isCheckboxType = selectedInputType?.short_code === "CB";

  const inputTypeOptions = (inputTypesQuery.data || []).map((it) => ({
    id: it.id,
    label: `${it.name} (${it.short_code})`,
  }));

  const currentNumericId = detailQuery.data?.id;
  const dependentHeadOptions = (allHeadsQuery.data || [])
    .filter((h) => h.id !== currentNumericId)
    .map((h) => ({ id: h.id, label: `${h.name} (${h.label})` }));

  const onSubmit = async (values: QhFormValues) => {
    setChoiceError(null);

    if (values.is_tie_breaker_evaluation_head) {
      const tieNum = Number(values.tie_breaker_evaluation_no);
      if (!values.tie_breaker_evaluation_no || Number.isNaN(tieNum) || tieNum <= 0) {
        setError("tie_breaker_evaluation_no", {
          message: "Tie breaker evaluation number must be greater than 0",
        });
        return;
      }
    }

    const cleanedChoices = choices.map((c) => c.trim()).filter(Boolean);
    if (isChoiceType && cleanedChoices.length === 0) {
      setChoiceError("Add at least one non-empty choice for dropdown input types.");
      return;
    }

    const payload = {
      name: values.name,
      label: values.label,
      description: values.description || "",
      note_for_students: values.note_for_students || "",
      preference_no: values.preference_no,
      input_type_id: values.input_type_id,
      is_approved: values.is_approved,
      is_compulsory: values.is_compulsory,
      is_considered_in_merit: values.is_considered_in_merit,
      is_document_upload_required: values.is_document_upload_required,
      is_tie_breaker_evaluation_head: values.is_tie_breaker_evaluation_head,
      tie_breaker_evaluation_no: values.is_tie_breaker_evaluation_head
        ? Number(values.tie_breaker_evaluation_no)
        : null,
      is_example_document: values.is_example_document,
      example_document_file: values.is_example_document ? exampleFile : null,
      clear_example_document: !values.is_example_document || clearDoc,
      is_exempted_from_entrance_exam: values.is_exempted_from_entrance_exam,
      choices: isChoiceType ? cleanedChoices : [],
      visible_head_on_true_ids: isCheckboxType ? values.visible_head_on_true_ids : [],
      visible_head_on_false_ids: isCheckboxType ? values.visible_head_on_false_ids : [],
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/qualifying-head");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Qualifying Head" : "Create Qualifying Head"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/qualifying-head"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Qualifying Head *"
            placeholder="Enter Qualifying Head"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Label *"
            placeholder="Enter label"
            fullWidth
            size="small"
            error={Boolean(errors.label)}
            helperText={errors.label?.message}
            {...register("label")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Preference No *"
            placeholder="Enter preference number"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.preference_no)}
            helperText={errors.preference_no?.message}
            {...register("preference_no")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Description"
            placeholder="Enter description"
            fullWidth
            multiline
            minRows={3}
            size="small"
            {...register("description")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Note for students"
            placeholder="Enter note for students"
            fullWidth
            multiline
            minRows={3}
            size="small"
            {...register("note_for_students")}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Grid container spacing={1}>
            {[
              { name: "is_approved" as const, label: "Is Active" },
              { name: "is_compulsory" as const, label: "Is Compulsory" },
              { name: "is_considered_in_merit" as const, label: "Is Considered in Merit" },
              { name: "is_document_upload_required" as const, label: "Is Document Upload Required" },
              {
                name: "is_tie_breaker_evaluation_head" as const,
                label: "Is Tie Breaker Evaluation Head",
              },
              { name: "is_example_document" as const, label: "Is Example Document Available" },
              {
                name: "is_exempted_from_entrance_exam" as const,
                label: "Is Exempted from Entrance Exam",
              },
            ].map((item) => (
              <Grid key={item.name} size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name={item.name}
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label={item.label}
                    />
                  )}
                />
              </Grid>
            ))}
          </Grid>
        </Grid>

        {isTieBreaker && (
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Tie Breaker Evaluation No *"
              placeholder="Enter tie breaker evaluation number..."
              type="number"
              fullWidth
              size="small"
              error={Boolean(errors.tie_breaker_evaluation_no)}
              helperText={errors.tie_breaker_evaluation_no?.message}
              {...register("tie_breaker_evaluation_no")}
            />
          </Grid>
        )}

        {isExampleDoc && (
          <Grid size={{ xs: 12 }}>
            <FileUploadDropzone
              label="Example Document"
              file={exampleFile}
              existingFileName={clearDoc ? null : existingDocName}
              existingFileUrl={clearDoc ? null : detailQuery.data?.example_document || null}
              onFileSelect={(file) => {
                setExampleFile(file);
                if (!file) {
                  setClearDoc(true);
                } else {
                  setClearDoc(false);
                }
              }}
            />
          </Grid>
        )}

        <Grid size={{ xs: 12 }}>
          <Divider />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="input_type_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Input Type"
                required
                placeholder="Select Input Type"
                options={inputTypeOptions}
                loading={inputTypesQuery.isLoading}
                value={field.value || null}
                onChange={(val) => field.onChange(Number(val || 0))}
                error={Boolean(errors.input_type_id)}
                helperText={errors.input_type_id?.message}
              />
            )}
          />
        </Grid>

        {isChoiceType && (
          <Grid size={{ xs: 12 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2">Dropdown Choices *</Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon fontSize="small" />}
                    onClick={() => setChoices((prev) => [...prev, ""])}
                  >
                    Add Choices
                  </Button>
                </Stack>

                {choices.map((choiceVal, idx) => (
                  <Stack key={idx} direction="row" spacing={1} alignItems="center">
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Enter your choice here"
                      value={choiceVal}
                      onChange={(e) => {
                        const next = [...choices];
                        next[idx] = e.target.value;
                        setChoices(next);
                        setChoiceError(null);
                      }}
                    />
                    <IconButton
                      color="error"
                      size="small"
                      disabled={choices.length === 1}
                      onClick={() =>
                        setChoices((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove choice"
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                ))}

                {choiceError && (
                  <Typography variant="caption" color="error">
                    {choiceError}
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>
        )}

        {isCheckboxType && (
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="visible_head_on_true_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelectCombobox
                    label="Visible on Yes"
                    placeholder="Select Qualifying Heads visible on Yes"
                    options={dependentHeadOptions}
                    loading={allHeadsQuery.isLoading}
                    value={field.value}
                    onChange={(vals) => field.onChange(vals.map(Number))}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="visible_head_on_false_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelectCombobox
                    label="Visible on No"
                    placeholder="Select Qualifying Heads visible on No"
                    options={dependentHeadOptions}
                    loading={allHeadsQuery.isLoading}
                    value={field.value}
                    onChange={(vals) => field.onChange(vals.map(Number))}
                  />
                )}
              />
            </Grid>
          </>
        )}
      </Grid>
      <Box />
    </MasterFormPage>
  );
}
