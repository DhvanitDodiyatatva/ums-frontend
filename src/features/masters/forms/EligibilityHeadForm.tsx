"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { eligibilityHeadHooks } from "@/features/masters/hooks";

const eligibilityHeadSchema = z.object({
  name: z.string().trim().min(1, "Eligibility Head name is required"),
  is_approved: z.boolean(),
});

type EligibilityHeadFormValues = z.infer<typeof eligibilityHeadSchema>;

export function EligibilityHeadForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = eligibilityHeadHooks.useDetail(editId ?? null);
  const createMutation = eligibilityHeadHooks.useCreate();
  const updateMutation = eligibilityHeadHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<EligibilityHeadFormValues>({
    resolver: zodResolver(eligibilityHeadSchema),
    defaultValues: {
      name: "",
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      reset({
        name: detailQuery.data.name,
        is_approved: detailQuery.data.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: EligibilityHeadFormValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    router.push("/ums/eligibility-head");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Eligibility Head" : "Create Eligibility Head"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/eligibility-head"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Eligibility Head Name *"
            placeholder="E.g. 12th Science (PCM)"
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
                label="Is Active"
              />
            )}
          />
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
