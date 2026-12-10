"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { bosHooks, facultyHooks } from "@/features/masters/hooks";

const bosSchema = z.object({
  name: z.string().trim().min(1, "BOS name is required"),
  faculty_id: z.number({ required_error: "Faculty is required" }).min(1, "Faculty is required"),
  bos_chair: z.string().trim().optional(),
  bos_member: z.string().trim().optional(),
  description: z.string().trim().optional(),
  is_approved: z.boolean(),
});

type BosFormValues = z.infer<typeof bosSchema>;

export function BosForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = bosHooks.useDetail(editId ?? null);
  const facultiesQuery = facultyHooks.useAll();
  const createMutation = bosHooks.useCreate();
  const updateMutation = bosHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<BosFormValues>({
    resolver: zodResolver(bosSchema),
    defaultValues: {
      name: "",
      faculty_id: 0,
      bos_chair: "",
      bos_member: "",
      description: "",
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        faculty_id: d.faculty_id,
        bos_chair: d.bos_chair || "",
        bos_member: d.bos_member || "",
        description: d.description || "",
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const facultyOptions = (facultiesQuery.data || []).map((f) => ({
    id: f.id,
    label: `${f.name} (${f.code})`,
  }));

  const onSubmit = async (values: BosFormValues) => {
    const payload = {
      name: values.name,
      faculty_id: values.faculty_id,
      bos_chair: values.bos_chair || "",
      bos_member: values.bos_member || "",
      description: values.description || "",
      is_approved: values.is_approved,
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/bos");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Board of Studies (BOS)" : "Create Board of Studies (BOS)"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/bos"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="BOS Name *"
            placeholder="E.g. BOS Computer Engineering"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="faculty_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Faculty"
                required
                placeholder="Select Faculty"
                options={facultyOptions}
                loading={facultiesQuery.isLoading}
                value={field.value || null}
                onChange={(val) => field.onChange(Number(val || 0))}
                error={Boolean(errors.faculty_id)}
                helperText={errors.faculty_id?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="BOS Chair"
            placeholder="Enter BOS Chair name"
            fullWidth
            size="small"
            {...register("bos_chair")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="BOS Members"
            placeholder="Comma-separated member names"
            fullWidth
            size="small"
            {...register("bos_member")}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            label="Description"
            placeholder="Enter description"
            fullWidth
            multiline
            minRows={3}
            size="small"
            {...register("description")}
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
