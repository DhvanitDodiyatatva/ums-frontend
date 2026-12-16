"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Checkbox, FormControlLabel, Grid2 as Grid, Stack, TextField } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { FileUploadDropzone } from "@/components/common/FileUploadDropzone";
import { RichTextEditor } from "@/components/common/RichTextEditor";
import { bosHooks, facultyHooks } from "@/features/masters/hooks";
import { courseHooks } from "@/features/course/hooks";
import type { Course } from "@/features/course/types";
import { UMS_COLORS } from "@/lib/theme";

const courseBasicSchema = z.object({
  name: z.string().trim().min(1, "Course Name is required"),
  code: z.string().trim().min(1, "Course Display Code is required"),
  short_name: z.string().optional(),
  display_code: z.string().optional(),
  marksheet_name: z.string().optional(),
  paper_effective_year: z.string().optional(),
  specialization: z.string().optional(),
  pass_letter: z.string().optional(),
  fail_letter: z.string().optional(),
  faculty_id: z.number({ required_error: "Faculty Name is required" }).min(1, "Faculty Name is required"),
  bos_id: z.number({ required_error: "BOS Name is required" }).min(1, "BOS Name is required"),
  course_objective: z.string().optional(),
  pedagogy: z.string().optional(),
  is_approved: z.boolean(),
  is_practical: z.boolean(),
  is_internal: z.boolean(),
  is_calculated_for_gpa: z.boolean(),
  is_only_fail_pass: z.boolean(),
  is_head_level_combined_credit: z.boolean(),
});

type CourseBasicValues = z.infer<typeof courseBasicSchema>;

interface CourseBasicTabProps {
  course?: Course;
  editId?: string;
}

export function CourseBasicTab({ course, editId }: CourseBasicTabProps) {
  const router = useRouter();
  const facultiesQuery = facultyHooks.useAll();
  const bosQuery = bosHooks.useAll();
  const createMutation = courseHooks.useCreate();
  const updateMutation = courseHooks.useUpdate();

  const [syllabusFile, setSyllabusFile] = useState<File | null>(null);
  const [existingSyllabusName, setExistingSyllabusName] = useState<string | null>(null);
  const [clearSyllabus, setClearSyllabus] = useState(false);

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<CourseBasicValues>({
    resolver: zodResolver(courseBasicSchema),
    defaultValues: {
      name: "",
      code: "",
      short_name: "",
      display_code: "",
      marksheet_name: "",
      paper_effective_year: "",
      specialization: "",
      pass_letter: "",
      fail_letter: "",
      faculty_id: 0,
      bos_id: 0,
      course_objective: "",
      pedagogy: "",
      is_approved: true,
      is_practical: false,
      is_internal: false,
      is_calculated_for_gpa: true,
      is_only_fail_pass: false,
      is_head_level_combined_credit: false,
    },
  });

  useEffect(() => {
    if (course) {
      reset({
        name: course.name,
        code: course.code,
        short_name: course.short_name || "",
        display_code: course.display_code || "",
        marksheet_name: course.marksheet_name || "",
        paper_effective_year: course.paper_effective_year || "",
        specialization: course.specialization || "",
        pass_letter: course.pass_letter || "",
        fail_letter: course.fail_letter || "",
        faculty_id: course.faculty_id,
        bos_id: course.bos_id,
        course_objective: course.course_objective || "",
        pedagogy: course.pedagogy || "",
        is_approved: course.is_approved,
        is_practical: course.is_practical,
        is_internal: course.is_internal,
        is_calculated_for_gpa: course.is_calculated_for_gpa,
        is_only_fail_pass: course.is_only_fail_pass,
        is_head_level_combined_credit: course.is_head_level_combined_credit,
      });
      setExistingSyllabusName(
        course.syllabus ? course.syllabus.split("/").pop() || course.syllabus : null
      );
      setSyllabusFile(null);
      setClearSyllabus(false);
    }
  }, [course, reset]);

  const selectedFacultyId = watch("faculty_id");

  const facultyOptions = (facultiesQuery.data || []).map((f) => ({
    id: f.id,
    label: `${f.name} (${f.code})`,
  }));

  const bosOptions = (bosQuery.data || [])
    .filter((b) => !selectedFacultyId || b.faculty_id === selectedFacultyId)
    .map((b) => ({ id: b.id, label: b.name }));

  const onSubmit = async (values: CourseBasicValues) => {
    const payload = {
      name: values.name,
      code: values.code,
      short_name: values.short_name || "",
      display_code: values.display_code || "",
      marksheet_name: values.marksheet_name || "",
      paper_effective_year: values.paper_effective_year || "",
      specialization: values.specialization || "",
      pass_letter: values.pass_letter || "",
      fail_letter: values.fail_letter || "",
      faculty_id: values.faculty_id,
      bos_id: values.bos_id,
      course_objective: values.course_objective || "",
      pedagogy: values.pedagogy || "",
      is_approved: values.is_approved,
      is_practical: values.is_practical,
      is_internal: values.is_internal,
      is_calculated_for_gpa: values.is_calculated_for_gpa,
      is_only_fail_pass: values.is_only_fail_pass,
      is_head_level_combined_credit: values.is_head_level_combined_credit,
      syllabus_file: syllabusFile,
      clear_syllabus: clearSyllabus,
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      const created = await createMutation.mutateAsync(payload);
      router.replace(`/ums/course/edit?id=${encodeURIComponent(created.encrypted_id)}&f.tab=~1`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={2.5}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Course Name *"
              placeholder="E.g. MBBS"
              fullWidth
              size="small"
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
              {...register("name")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Course Display Code *"
              placeholder="E.g. MED-001"
              fullWidth
              size="small"
              error={Boolean(errors.code)}
              helperText={errors.code?.message}
              {...register("code")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Short Name"
              placeholder="E.g. CS-I"
              fullWidth
              size="small"
              {...register("short_name")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Display Code"
              placeholder="E.g. 0101"
              fullWidth
              size="small"
              {...register("display_code")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Marksheet Name"
              placeholder="Name on marksheet"
              fullWidth
              size="small"
              {...register("marksheet_name")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Paper Effective Year"
              placeholder="E.g. 2020"
              fullWidth
              size="small"
              {...register("paper_effective_year")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Specialization"
              placeholder="E.g. PAINTING"
              fullWidth
              size="small"
              {...register("specialization")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Pass Letter"
              placeholder="E.g. PP"
              fullWidth
              size="small"
              {...register("pass_letter")}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Fail Letter"
              placeholder="E.g. FF"
              fullWidth
              size="small"
              {...register("fail_letter")}
            />
          </Grid>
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
                  onChange={(val) => {
                    const nextId = Number(val || 0);
                    field.onChange(nextId);
                    setValue("bos_id", 0);
                  }}
                  error={Boolean(errors.faculty_id)}
                  helperText={errors.faculty_id?.message}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name="bos_id"
              control={control}
              render={({ field }) => (
                <AsyncCombobox
                  label="BOS Name"
                  required
                  placeholder="Select BOS Name"
                  options={bosOptions}
                  loading={bosQuery.isLoading}
                  value={field.value || null}
                  onChange={(val) => field.onChange(Number(val || 0))}
                  error={Boolean(errors.bos_id)}
                  helperText={errors.bos_id?.message}
                />
              )}
            />
          </Grid>
        </Grid>

        <Controller
          name="course_objective"
          control={control}
          render={({ field }) => (
            <RichTextEditor
              label="Course Objective"
              placeholder="Write your course objective here..."
              value={field.value || ""}
              onChange={field.onChange}
            />
          )}
        />

        <Controller
          name="pedagogy"
          control={control}
          render={({ field }) => (
            <RichTextEditor
              label="Pedagogy"
              placeholder="Write your pedagogy here..."
              value={field.value || ""}
              onChange={field.onChange}
            />
          )}
        />

        <Grid container spacing={1}>
          {[
            { name: "is_approved" as const, label: "Is Active" },
            { name: "is_practical" as const, label: "Is Practical" },
            { name: "is_internal" as const, label: "Is Internal" },
            { name: "is_calculated_for_gpa" as const, label: "Calculated For GPA" },
            { name: "is_only_fail_pass" as const, label: "Is Only Pass/Fail" },
            { name: "is_head_level_combined_credit" as const, label: "Head Level Combined Credit" },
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

        <FileUploadDropzone
          label="Syllabus Upload"
          accept=".pdf,.doc,.docx"
          file={syllabusFile}
          existingFileName={clearSyllabus ? null : existingSyllabusName}
          existingFileUrl={clearSyllabus ? null : course?.syllabus || null}
          onFileSelect={(file) => {
            setSyllabusFile(file);
            setClearSyllabus(!file);
          }}
        />

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button
            type="button"
            onClick={() => router.push("/ums/course")}
            sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {createMutation.isPending || updateMutation.isPending
              ? "Saving..."
              : editId
                ? "Update"
                : "Create"}
          </Button>
        </Stack>
      </Stack>
    </form>
  );
}
