"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, Stack, TextField } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { programLevelHooks, programTypeHooks } from "@/features/program/hooks";

const typeSchema = z.object({
  program_level_id: z.number({ required_error: "Program Level is required" }).min(1, "Program Level is required"),
  name: z.string().trim().min(1, "Program Type Name is required"),
  is_approved: z.boolean(),
  is_phd: z.boolean(),
  is_merit_based: z.boolean(),
});

type TypeFormValues = z.infer<typeof typeSchema>;

export function ProgramTypeForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = programTypeHooks.useDetail(editId ?? null);
  const levelsQuery = programLevelHooks.useAll();
  const createMutation = programTypeHooks.useCreate();
  const updateMutation = programTypeHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<TypeFormValues>({
    resolver: zodResolver(typeSchema),
    defaultValues: {
      program_level_id: 0,
      name: "",
      is_approved: true,
      is_phd: false,
      is_merit_based: false,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        program_level_id: d.program_level_id,
        name: d.name,
        is_approved: d.is_approved,
        is_phd: d.is_phd,
        is_merit_based: d.is_merit_based,
      });
    }
  }, [detailQuery.data, reset]);

  const levelOptions = (levelsQuery.data || []).map((l) => ({ id: l.id, label: l.name }));

  const onSubmit = async (values: TypeFormValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    router.push("/ums/program-type");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Program Type" : "Create Program Type"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/program-type"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="program_level_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Program Level"
                required
                placeholder="Select Program Level"
                options={levelOptions}
                loading={levelsQuery.isLoading}
                value={field.value || null}
                onChange={(val) => field.onChange(Number(val || 0))}
                error={Boolean(errors.program_level_id)}
                helperText={errors.program_level_id?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Program Type Name *"
            placeholder="E.g. Bachelor of Engineering"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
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
            <Controller
              name="is_merit_based"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Is Merit Based"
                />
              )}
            />
          </Stack>
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
