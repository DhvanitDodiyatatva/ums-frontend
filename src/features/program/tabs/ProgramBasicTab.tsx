"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Checkbox, Divider, FormControlLabel, Grid2 as Grid, Stack, TextField, Typography } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { FileUploadDropzone } from "@/components/common/FileUploadDropzone";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { academicBatchHooks, departmentHooks, facultyHooks } from "@/features/masters/hooks";
import type { ProgramFormValues } from "@/features/program/schema";

interface ProgramBasicTabProps {
  imageFile: File | null;
  existingImageUrl: string | null;
  clearImage: boolean;
  onImageChange: (file: File | null) => void;
}

export function ProgramBasicTab({
  imageFile,
  existingImageUrl,
  clearImage,
  onImageChange,
}: ProgramBasicTabProps) {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<ProgramFormValues>();

  const facultiesQuery = facultyHooks.useAll();
  const departmentsQuery = departmentHooks.useAll({ is_academic_department: true });
  const batchesQuery = academicBatchHooks.useAll();

  const selectedFacultyId = watch("faculty_id");

  const facultyOptions = (facultiesQuery.data || []).map((f) => ({
    id: f.id,
    label: `${f.name} (${f.code})`,
  }));

  const deptOptions = (departmentsQuery.data || [])
    .filter((d) => !selectedFacultyId || !d.faculty_id || d.faculty_id === selectedFacultyId)
    .map((d) => ({ id: d.id, label: d.name }));

  const batchOptions = (batchesQuery.data || []).map((b) => ({ id: b.id, label: b.name }));

  const existingFileName =
    !clearImage && existingImageUrl ? existingImageUrl.split("/").pop() || existingImageUrl : null;

  return (
    <Stack spacing={2.5}>
      <Typography variant="subtitle1" fontWeight={600}>
        Basic details
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="faculty_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Faculty Name"
                required
                placeholder="Select Faculty Name"
                options={facultyOptions}
                loading={facultiesQuery.isLoading}
                value={field.value || null}
                onChange={(val) => field.onChange(Number(val || 0))}
                error={Boolean(errors.faculty_id)}
                helperText={errors.faculty_id?.message}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="department_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Department Name"
                required
                placeholder="Select Department Name"
                options={deptOptions}
                loading={departmentsQuery.isLoading}
                value={field.value || null}
                onChange={(val) => field.onChange(Number(val || 0))}
                error={Boolean(errors.department_id)}
                helperText={errors.department_id?.message}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Program Name *"
            placeholder="E.g. Bachelor engineering(chemical engineering)"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Program Display Code *"
            placeholder="E.g. 0001"
            fullWidth
            size="small"
            error={Boolean(errors.code)}
            helperText={errors.code?.message}
            {...register("code")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Enrollment Program Code"
            placeholder="Enrollment program code"
            fullWidth
            size="small"
            {...register("enrollment_program_code")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Program Short Name *"
            placeholder="E.g. B.E.(CH)"
            fullWidth
            size="small"
            error={Boolean(errors.short_name)}
            helperText={errors.short_name?.message}
            {...register("short_name")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Controller
            name="academic_batch_ids"
            control={control}
            render={({ field }) => (
              <MultiSelectCombobox
                label="Academic Batches"
                placeholder="Associate Academic Batches"
                options={batchOptions}
                loading={batchesQuery.isLoading}
                value={field.value}
                onChange={(vals) => field.onChange(vals.map(Number))}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField
            label="Program Description"
            placeholder="E.g. This is B.E. Program..."
            fullWidth
            multiline
            minRows={3}
            size="small"
            {...register("description")}
          />
        </Grid>
      </Grid>

      <Divider />

      <FileUploadDropzone
        label="Program image"
        accept="image/*"
        buttonLabel="Upload Program image"
        file={imageFile}
        existingFileName={existingFileName}
        existingFileUrl={clearImage ? null : existingImageUrl}
        onFileSelect={onImageChange}
      />

      <Divider />

      <Typography variant="subtitle1" fontWeight={600}>
        Status
      </Typography>
      <Grid container spacing={1}>
        {[
          { name: "is_approved" as const, label: "Is Active" },
          { name: "is_merit_based" as const, label: "Is Merit Based" },
          { name: "is_core_elective_course_included" as const, label: "Is Core/Elective Course Included" },
          { name: "is_major_minor_course_included" as const, label: "Is Major/Minor Course Included" },
        ].map((item) => (
          <Grid key={item.name} size={{ xs: 12, sm: 6 }}>
            <Controller
              name={item.name}
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label={item.label}
                />
              )}
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
