"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { facultyHooks } from "@/features/masters/hooks";

const facultySchema = z.object({
  name: z.string().trim().min(1, "Faculty name is required"),
  code: z.string().trim().min(1, "Faculty code is required"),
  short_name: z.string().trim().optional(),
  degree_code: z.string().trim().optional(),
  degree_sequence_number: z.string().trim().optional(),
  is_approved: z.boolean(),
});

type FacultyFormValues = z.infer<typeof facultySchema>;

export function FacultyForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = facultyHooks.useDetail(editId ?? null);
  const createMutation = facultyHooks.useCreate();
  const updateMutation = facultyHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<FacultyFormValues>({
    resolver: zodResolver(facultySchema),
    defaultValues: {
      name: "",
      code: "",
      short_name: "",
      degree_code: "",
      degree_sequence_number: "",
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        code: d.code,
        short_name: d.short_name || "",
        degree_code: d.degree_code || "",
        degree_sequence_number:
          d.degree_sequence_number !== null ? String(d.degree_sequence_number) : "",
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: FacultyFormValues) => {
    const seq = values.degree_sequence_number ? Number(values.degree_sequence_number) : null;
    const payload = {
      name: values.name,
      code: values.code,
      short_name: values.short_name || "",
      degree_code: values.degree_code || "",
      degree_sequence_number: Number.isNaN(seq as number) ? null : seq,
      is_approved: values.is_approved,
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/faculty");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Faculty" : "Create Faculty"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/faculty"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Faculty Name *"
            placeholder="E.g. Faculty of Engineering"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Faculty Code *"
            placeholder="E.g. FET"
            fullWidth
            size="small"
            error={Boolean(errors.code)}
            helperText={errors.code?.message}
            {...register("code")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Short Name"
            placeholder="E.g. FET"
            fullWidth
            size="small"
            {...register("short_name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Degree Code"
            placeholder="E.g. BE"
            fullWidth
            size="small"
            {...register("degree_code")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Degree Sequence Number"
            type="number"
            fullWidth
            size="small"
            {...register("degree_sequence_number")}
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
