"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, Stack, TextField } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { departmentHooks, facultyHooks } from "@/features/masters/hooks";

const departmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required"),
  code: z.string().trim().optional(),
  faculty_id: z.number().nullable(),
  is_academic_department: z.boolean(),
  is_university: z.boolean(),
  is_approved: z.boolean(),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export function DepartmentForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = departmentHooks.useDetail(editId ?? null);
  const facultiesQuery = facultyHooks.useAll();
  const createMutation = departmentHooks.useCreate();
  const updateMutation = departmentHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: "",
      code: "",
      faculty_id: null,
      is_academic_department: true,
      is_university: true,
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        code: d.code || "",
        faculty_id: d.faculty_id,
        is_academic_department: d.is_academic_department,
        is_university: d.is_university,
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const facultyOptions = (facultiesQuery.data || []).map((f) => ({
    id: f.id,
    label: `${f.name} (${f.code})`,
  }));

  const onSubmit = async (values: DepartmentFormValues) => {
    const payload = {
      name: values.name,
      code: values.code || "",
      faculty_id: values.faculty_id,
      is_academic_department: values.is_academic_department,
      is_university: values.is_university,
      is_approved: values.is_approved,
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/department");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Department" : "Create Department"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/department"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <TextField
            label="Department Name *"
            placeholder="E.g. Computer Engineering"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Code"
            placeholder="E.g. CE"
            fullWidth
            size="small"
            {...register("code")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name="faculty_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Faculty"
                placeholder="Select Faculty (optional)"
                options={facultyOptions}
                loading={facultiesQuery.isLoading}
                value={field.value}
                onChange={(val) => field.onChange(val ? Number(val) : null)}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="is_academic_department"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Is Academic Department"
                />
              )}
            />
            <Controller
              name="is_university"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Is University"
                />
              )}
            />
            <Controller
              name="is_approved"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Is Active"
                />
              )}
            />
          </Stack>
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
