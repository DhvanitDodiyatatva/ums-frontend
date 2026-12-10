"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { academicBatchHooks } from "@/features/masters/hooks";

const batchSchema = z
  .object({
    name: z.string().trim().min(1, "Academic Batch name is required"),
    start_date: z.string().min(1, "Start date is required"),
    end_date: z.string().min(1, "End date is required"),
    is_approved: z.boolean(),
  })
  .refine((data) => dayjs(data.end_date).isAfter(dayjs(data.start_date)), {
    message: "End date must be after start date",
    path: ["end_date"],
  });

type BatchFormValues = z.infer<typeof batchSchema>;

export function AcademicBatchForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = academicBatchHooks.useDetail(editId ?? null);
  const createMutation = academicBatchHooks.useCreate();
  const updateMutation = academicBatchHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<BatchFormValues>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      name: "",
      start_date: "",
      end_date: "",
      is_approved: true,
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        start_date: d.start_date,
        end_date: d.end_date,
        is_approved: d.is_approved,
      });
    }
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: BatchFormValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    router.push("/ums/academic-batch");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Academic Batch" : "Create Academic Batch"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/academic-batch"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Batch Name *"
            placeholder="E.g. 2026-27 Batch"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name="start_date"
            control={control}
            render={({ field }) => (
              <DatePicker
                label="Start Date *"
                format="DD-MM-YYYY"
                value={field.value ? dayjs(field.value) : null}
                onChange={(val) =>
                  field.onChange(val && val.isValid() ? val.format("YYYY-MM-DD") : "")
                }
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    error: Boolean(errors.start_date),
                    helperText: errors.start_date?.message,
                  },
                }}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name="end_date"
            control={control}
            render={({ field }) => (
              <DatePicker
                label="End Date *"
                format="DD-MM-YYYY"
                value={field.value ? dayjs(field.value) : null}
                onChange={(val) =>
                  field.onChange(val && val.isValid() ? val.format("YYYY-MM-DD") : "")
                }
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    error: Boolean(errors.end_date),
                    helperText: errors.end_date?.message,
                  },
                }}
              />
            )}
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
