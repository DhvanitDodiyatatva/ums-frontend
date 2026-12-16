"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { courseGroupHooks, courseGroupPolicyHooks } from "@/features/course/hooks";

const policySchema = z
  .object({
    name: z.string().trim().min(1, "Group Policy Name is required"),
    course_group_id: z.number({ required_error: "Course Group is required" }).min(1, "Course Group is required"),
    min_courses: z.coerce.number().int().min(0, "Min Course must be >= 0"),
    max_courses: z.coerce.number().int().min(1, "Max Course must be >= 1"),
    is_approved: z.boolean(),
  })
  .refine((d) => d.max_courses >= d.min_courses, {
    message: "Max Course must be greater than or equal to Min Course",
    path: ["max_courses"],
  });

type PolicyFormValues = z.infer<typeof policySchema>;

export function CourseGroupPolicyForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = courseGroupPolicyHooks.useDetail(editId ?? null);
  const groupsQuery = courseGroupHooks.useAll();
  const createMutation = courseGroupPolicyHooks.useCreate();
  const updateMutation = courseGroupPolicyHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<PolicyFormValues>({
    resolver: zodResolver(policySchema),
    defaultValues: {
      name: "",
      course_group_id: 0,
      min_courses: 1,
      max_courses: 1,
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        course_group_id: d.course_group_id,
        min_courses: d.min_courses,
        max_courses: d.max_courses,
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const groupOptions = (groupsQuery.data || []).map((g) => ({ id: g.id, label: g.name }));

  const onSubmit = async (values: PolicyFormValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    router.push("/ums/course-group-policy");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Group Policy" : "Create Group Policy"}
      submitLabel="Submit"
      backPath="/ums/course-group-policy"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Group Policy Name *"
            placeholder="Enter Group Policy Name"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="course_group_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Course Group"
                required
                placeholder="Select Course Group"
                options={groupOptions}
                loading={groupsQuery.isLoading}
                value={field.value || null}
                onChange={(val) => field.onChange(Number(val || 0))}
                error={Boolean(errors.course_group_id)}
                helperText={errors.course_group_id?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Min Course *"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.min_courses)}
            helperText={errors.min_courses?.message}
            {...register("min_courses")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Max Course *"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.max_courses)}
            helperText={errors.max_courses?.message}
            {...register("max_courses")}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Controller
            name="is_approved"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                label="Active"
              />
            )}
          />
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
