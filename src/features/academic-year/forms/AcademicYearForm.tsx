"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { Grid2 as Grid, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useAcademicYearContext } from "@/components/layout/AcademicYearContext";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { academicYearHooks } from "@/features/academic-year/hooks";

const academicYearSchema = z
  .object({
    name: z.string().trim().min(1, "Academic year name is required"),
    start_date: z.string().min(1, "Start date is required"),
    end_date: z.string().min(1, "End date is required"),
  })
  .refine((data) => dayjs(data.end_date).isAfter(dayjs(data.start_date)), {
    message: "End date must be after start date",
    path: ["end_date"],
  });

type AcademicYearFormValues = z.infer<typeof academicYearSchema>;

export function AcademicYearForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const { reloadAcademicYears } = useAcademicYearContext();
  const detailQuery = academicYearHooks.useDetail(editId ?? null);
  const createMutation = academicYearHooks.useCreate();
  const updateMutation = academicYearHooks.useUpdate();

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<AcademicYearFormValues>({
    resolver: zodResolver(academicYearSchema),
    defaultValues: {
      name: "",
      start_date: "",
      end_date: "",
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      document.title = `${d.name} | UMS`;
      reset({
        name: d.name,
        start_date: d.start_date,
        end_date: d.end_date,
      });
    }
    return () => {
      document.title = "UMS | University Management System";
    };
  }, [detailQuery.data, reset]);

  const onSubmit = async (values: AcademicYearFormValues) => {
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    await reloadAcademicYears();
    router.push("/ums/academic-year");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Academic Year" : "Create Academic Year"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/academic-year"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Academic Year Name *"
            placeholder="Enter academic year name"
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
                format={editId ? "DD MMMM YYYY" : "DD-MM-YYYY"}
                value={field.value ? dayjs(field.value) : null}
                onChange={(val) =>
                  field.onChange(val && val.isValid() ? val.format("YYYY-MM-DD") : "")
                }
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    placeholder: "DD-MM-YYYY",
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
                format={editId ? "DD MMMM YYYY" : "DD-MM-YYYY"}
                value={field.value ? dayjs(field.value) : null}
                onChange={(val) =>
                  field.onChange(val && val.isValid() ? val.format("YYYY-MM-DD") : "")
                }
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    placeholder: "DD-MM-YYYY",
                    error: Boolean(errors.end_date),
                    helperText: errors.end_date?.message,
                  },
                }}
              />
            )}
          />
        </Grid>
      </Grid>
    </MasterFormPage>
  );
}
