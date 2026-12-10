"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { intakeQuotaHooks } from "@/features/masters/hooks";

const intakeQuotaSchema = z.object({
  name: z.string().trim().min(1, "Quota name is required"),
  code: z.string().trim().optional(),
  percentage: z.string().trim().optional(),
  is_approved: z.boolean(),
});

type IntakeQuotaFormValues = z.infer<typeof intakeQuotaSchema>;

export function IntakeQuotaForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = intakeQuotaHooks.useDetail(editId ?? null);
  const createMutation = intakeQuotaHooks.useCreate();
  const updateMutation = intakeQuotaHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<IntakeQuotaFormValues>({
    resolver: zodResolver(intakeQuotaSchema),
    defaultValues: {
      name: "",
      code: "",
      percentage: "",
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        code: d.code || "",
        percentage: d.percentage !== null ? String(d.percentage) : "",
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: IntakeQuotaFormValues) => {
    const pct = values.percentage ? Number(values.percentage) : null;
    const payload = {
      name: values.name,
      code: values.code || "",
      percentage: Number.isNaN(pct as number) ? null : pct,
      is_approved: values.is_approved,
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/intake-quota");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Intake Quota" : "Create Intake Quota"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/intake-quota"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <TextField
            label="Quota Name *"
            placeholder="E.g. Management Quota"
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
            placeholder="E.g. MGMT"
            fullWidth
            size="small"
            {...register("code")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Percentage (%)"
            type="number"
            placeholder="E.g. 25"
            fullWidth
            size="small"
            {...register("percentage")}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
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
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
