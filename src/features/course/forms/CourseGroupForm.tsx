"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { courseGroupHooks } from "@/features/course/hooks";

const courseGroupSchema = z.object({
  name: z.string().trim().min(1, "Group Name is required"),
  is_approved: z.boolean(),
});

type CourseGroupValues = z.infer<typeof courseGroupSchema>;

export function CourseGroupForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = courseGroupHooks.useDetail(editId ?? null);
  const createMutation = courseGroupHooks.useCreate();
  const updateMutation = courseGroupHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<CourseGroupValues>({
    resolver: zodResolver(courseGroupSchema),
    defaultValues: { name: "", is_approved: true },
  });

  useEffect(() => {
    if (detailQuery.data) {
      reset({ name: detailQuery.data.name, is_approved: detailQuery.data.is_approved });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: CourseGroupValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    router.push("/ums/course-group");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Course Group" : "Create Course Group"}
      submitLabel="Submit"
      backPath="/ums/course-group"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Group Name *"
            placeholder="Enter Course Group Name"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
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
