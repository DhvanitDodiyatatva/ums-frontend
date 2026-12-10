"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, Stack, TextField } from "@mui/material";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { inputTypeHooks } from "@/features/masters/hooks";

const inputTypeSchema = z.object({
  name: z.string().trim().min(1, "Input Type name is required"),
  short_code: z.string().trim().min(1, "Short code is required"),
  is_multiple_selection: z.boolean(),
  is_choice: z.boolean(),
  is_approved: z.boolean(),
});

type InputTypeFormValues = z.infer<typeof inputTypeSchema>;

export function InputTypeForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = inputTypeHooks.useDetail(editId ?? null);
  const createMutation = inputTypeHooks.useCreate();
  const updateMutation = inputTypeHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<InputTypeFormValues>({
    resolver: zodResolver(inputTypeSchema),
    defaultValues: {
      name: "",
      short_code: "",
      is_multiple_selection: false,
      is_choice: false,
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        short_code: d.short_code,
        is_multiple_selection: d.is_multiple_selection,
        is_choice: d.is_choice,
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: InputTypeFormValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    router.push("/ums/input-type");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Input Type" : "Create Input Type"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/input-type"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Input Type Name *"
            placeholder="E.g. Single Select DropDown"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Short Code *"
            placeholder="E.g. SS"
            fullWidth
            size="small"
            error={Boolean(errors.short_code)}
            helperText={errors.short_code?.message}
            {...register("short_code")}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="is_multiple_selection"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Is Multiple Selection"
                />
              )}
            />
            <Controller
              name="is_choice"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Has Choices (Dropdown Options)"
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
