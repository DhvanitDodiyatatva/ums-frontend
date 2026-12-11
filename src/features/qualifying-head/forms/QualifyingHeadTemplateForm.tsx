"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Checkbox, FormControlLabel, Grid2 as Grid, TextField } from "@mui/material";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { MasterFormPage } from "@/features/masters/components/MasterFormPage";
import { eligibilityHeadHooks } from "@/features/masters/hooks";
import {
  qualifyingHeadHooks,
  qualifyingHeadTemplateHooks,
} from "@/features/qualifying-head/hooks";

const templateSchema = z.object({
  name: z.string().trim().min(1, "Qualifying Head Template Name is required"),
  display_preference_no: z.coerce.number().int().min(1, "Display preference number must be at least 1"),
  qualifying_head_ids: z.array(z.number()).min(1, "Select at least one Qualifying Head"),
  is_add_more: z.boolean(),
  is_approved: z.boolean(),
  is_eligibility_dependent: z.boolean(),
  is_employer: z.boolean(),
  is_required_for_merit: z.boolean(),
  eligibility_head_ids: z.array(z.number()),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

export function QualifyingHeadTemplateForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const detailQuery = qualifyingHeadTemplateHooks.useDetail(editId ?? null);
  const allHeadsQuery = qualifyingHeadHooks.useAll();
  const allEligQuery = eligibilityHeadHooks.useAll();
  const createMutation = qualifyingHeadTemplateHooks.useCreate();
  const updateMutation = qualifyingHeadTemplateHooks.useUpdate();

  const {
    register,
    control,
    watch,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: "",
      display_preference_no: 1,
      qualifying_head_ids: [],
      is_add_more: false,
      is_approved: true,
      is_eligibility_dependent: false,
      is_employer: false,
      is_required_for_merit: false,
      eligibility_head_ids: [],
    },
  });

  useEffect(() => {
    if (detailQuery.data) {
      const d = detailQuery.data;
      reset({
        name: d.name,
        display_preference_no: d.display_preference_no,
        qualifying_head_ids: (d.qualifying_head_data || []).map((q) => q.id),
        is_add_more: d.is_add_more,
        is_approved: d.is_approved,
        is_eligibility_dependent: d.is_eligibility_dependent,
        is_employer: d.is_employer,
        is_required_for_merit: d.is_required_for_merit,
        eligibility_head_ids: (d.eligibility_head_data || []).map((e) => e.id),
      });
    }
  }, [detailQuery.data, reset]);

  const isEligibilityDependent = watch("is_eligibility_dependent");

  const qhOptions = (allHeadsQuery.data || []).map((q) => ({
    id: q.id,
    label: `${q.name} (${q.label})`,
  }));

  const eligOptions = (allEligQuery.data || []).map((e) => ({
    id: e.id,
    label: e.name,
  }));

  const onSubmit = async (values: TemplateFormValues) => {
    const payload = {
      ...values,
      eligibility_head_ids: values.is_eligibility_dependent ? values.eligibility_head_ids : [],
    };
    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    router.push("/ums/qualifying-head-template");
  };

  return (
    <MasterFormPage
      title={editId ? "Update Qualifying Head Template" : "Create Qualifying Head Template"}
      submitLabel={editId ? "Update" : "Create"}
      backPath="/ums/qualifying-head-template"
      isLoadingInitial={Boolean(editId && detailQuery.isLoading)}
      loadError={editId && detailQuery.isError ? "Record not found or invalid identifier." : null}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Qualifying Head Template Name *"
            placeholder="Enter Qualifying Head Template Name"
            fullWidth
            size="small"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Display Preference No *"
            placeholder="Enter Display Preference No"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.display_preference_no)}
            helperText={errors.display_preference_no?.message}
            {...register("display_preference_no")}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Controller
            name="qualifying_head_ids"
            control={control}
            render={({ field }) => (
              <MultiSelectCombobox
                label="Qualifying Heads"
                required
                placeholder="Select Qualifying Heads"
                options={qhOptions}
                loading={allHeadsQuery.isLoading}
                value={field.value}
                onChange={(vals) => field.onChange(vals.map(Number))}
                error={Boolean(errors.qualifying_head_ids)}
                helperText={errors.qualifying_head_ids?.message}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Grid container spacing={1}>
            {[
              { name: "is_add_more" as const, label: "Is Add More" },
              { name: "is_approved" as const, label: "Is Active" },
              { name: "is_eligibility_dependent" as const, label: "Is Eligibility Dependent" },
              { name: "is_employer" as const, label: "Is For Employee" },
              { name: "is_required_for_merit" as const, label: "Required for Merit Admission" },
            ].map((item) => (
              <Grid key={item.name} size={{ xs: 12, sm: 6, md: 4 }}>
                <Controller
                  name={item.name}
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label={item.label}
                    />
                  )}
                />
              </Grid>
            ))}
          </Grid>
        </Grid>

        {isEligibilityDependent && (
          <Grid size={{ xs: 12 }}>
            <Controller
              name="eligibility_head_ids"
              control={control}
              render={({ field }) => (
                <MultiSelectCombobox
                  label="Eligibility Heads"
                  placeholder="Please select an eligibility head"
                  options={eligOptions}
                  loading={allEligQuery.isLoading}
                  value={field.value}
                  onChange={(vals) => field.onChange(vals.map(Number))}
                />
              )}
            />
          </Grid>
        )}
      </Grid>
    </MasterFormPage>
  );
}
