"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, Stack, TextField } from "@mui/material";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { programLevelHooks } from "@/features/program/hooks";

const levelSchema = z.object({
  name: z.string().trim().min(1, "Program Level Name is required"),
  enrollment_level_code: z.string().optional(),
  display_order: z.coerce.number().int().min(1, "Display order must be >= 1"),
  is_phd: z.boolean(),
  is_approved: z.boolean(),
});

type LevelFormValues = z.infer<typeof levelSchema>;

export function ProgramLevelForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = programLevelHooks.useDetail(editId ?? null);
  const createMutation = programLevelHooks.useCreate();
  const updateMutation = programLevelHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<LevelFormValues>({
    resolver: zodResolver(levelSchema),
    defaultValues: {
      name: "",
      enrollment_level_code: "",
      display_order: 1,
      is_phd: false,
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        enrollment_level_code: d.enrollment_level_code || "",
        display_order: d.display_order,
        is_phd: d.is_phd,
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: LevelFormValues) => {
    const payload = {
      ...values,
      enrollment_level_code: values.enrollment_level_code || "",
    };
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/program-level");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Program Level" : "Create Program Level"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/program-level"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <TextField
            label="Program Level Name *"
            placeholder="E.g. Under Graduate"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Enrollment Level Code"
            placeholder="E.g. UG"
            fullWidth
            size="small"
            {...register("enrollment_level_code")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Display Order"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.display_order)}
            helperText={errors.display_order?.message}
            {...register("display_order")}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
            <Controller
              name="is_phd"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Is PhD"
                />
              )}
            />
          </Stack>
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
