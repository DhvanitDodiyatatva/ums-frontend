"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Grid2 as Grid, Stack, TextField, Typography } from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { programLevelHooks, programTypeHooks } from "@/features/program/hooks";
import type { ProgramFormValues } from "@/features/program/schema";

export function ProgramDurationTab() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProgramFormValues>();

  const selectedLevelId = watch("program_level_id");
  const levelsQuery = programLevelHooks.useAll();
  const typesQuery = programTypeHooks.useAll(
    selectedLevelId ? { program_level_id: selectedLevelId } : undefined
  );

  const levelOptions = (levelsQuery.data || []).map((l) => ({ id: l.id, label: l.name }));
  const typeOptions = (typesQuery.data || []).map((t) => ({ id: t.id, label: t.name }));

  return (
    <Stack spacing={2.5}>
      <Typography variant="subtitle1" fontWeight={600}>
        Program Duration
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Number of Years *"
            placeholder="E.g. 4"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.no_of_years)}
            helperText={errors.no_of_years?.message}
            {...register("no_of_years")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Program Terms (SEM) *"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.program_terms)}
            helperText={errors.program_terms?.message}
            {...register("program_terms")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Max Program Term Allowed *"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.max_program_terms_to_be_carried)}
            helperText={errors.max_program_terms_to_be_carried?.message}
            {...register("max_program_terms_to_be_carried")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <TextField
            label="Term Duration"
            placeholder="E.g. 6 Months"
            fullWidth
            size="small"
            {...register("program_term_duration")}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name="program_level_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Program Level"
                placeholder="Select Program Level"
                options={levelOptions}
                loading={levelsQuery.isLoading}
                value={field.value}
                onChange={(val) => {
                  const next = val ? Number(val) : null;
                  field.onChange(next);
                  setValue("program_type_id", null, { shouldDirty: true });
                }}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Controller
            name="program_type_id"
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                label="Program Type"
                placeholder="Select Program Type"
                options={typeOptions}
                loading={typesQuery.isLoading}
                value={field.value}
                onChange={(val) => field.onChange(val ? Number(val) : null)}
              />
            )}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}
