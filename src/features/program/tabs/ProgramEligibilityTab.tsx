"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Checkbox, FormControlLabel, Grid2 as Grid, Stack, Typography } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { eligibilityHeadHooks, intakeQuotaHooks } from "@/features/masters/hooks";
import type { ProgramFormValues } from "@/features/program/schema";

export function ProgramEligibilityTab() {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProgramFormValues>();

  const eligQuery = eligibilityHeadHooks.useAll();
  const quotaQuery = intakeQuotaHooks.useAll();
  const isQuotaEnabled = watch("is_quota_intake_enabled");

  const eligOptions = (eligQuery.data || []).map((e) => ({ id: e.id, label: e.name }));
  const quotaOptions = (quotaQuery.data || []).map((q) => ({
    id: q.id,
    label: q.code ? `${q.name} (${q.code})` : q.name,
  }));

  return (
    <Stack spacing={2.5}>
      <Typography variant="subtitle1" fontWeight={600}>
        Eligibility &amp; Quota
      </Typography>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12 }}>
          <Controller
            name="eligibility_head_ids"
            control={control}
            render={({ field }) => (
              <MultiSelectCombobox
                label="Eligibility Head"
                placeholder="Select Eligibility Heads"
                options={eligOptions}
                loading={eligQuery.isLoading}
                value={field.value}
                onChange={(vals) => field.onChange(vals.map(Number))}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Controller
            name="is_quota_intake_enabled"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.value}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      field.onChange(checked);
                      if (!checked) setValue("intake_quota_id", null, { shouldDirty: true });
                    }}
                  />
                }
                label="Is Quota Intake Enabled"
              />
            )}
          />
        </Grid>

        {isQuotaEnabled && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name="intake_quota_id"
              control={control}
              render={({ field }) => (
                <AsyncCombobox
                  label="Intake Quota"
                  required
                  placeholder="Select Intake Quota"
                  options={quotaOptions}
                  loading={quotaQuery.isLoading}
                  value={field.value}
                  onChange={(val) => field.onChange(val ? Number(val) : null)}
                  error={Boolean(errors.intake_quota_id)}
                  helperText={errors.intake_quota_id?.message}
                />
              )}
            />
          </Grid>
        )}
      </Grid>
    </Stack>
  );
}
