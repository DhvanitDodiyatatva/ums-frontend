"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Stack, Typography } from "@mui/material";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { qualifyingHeadTemplateHooks } from "@/features/qualifying-head/hooks";
import type { ProgramFormValues } from "@/features/program/schema";

export function ProgramTemplateTab() {
  const { control } = useFormContext<ProgramFormValues>();
  const templatesQuery = qualifyingHeadTemplateHooks.useAll({ is_employer: false });

  const templateOptions = (templatesQuery.data || []).map((t) => ({
    id: t.id,
    label: t.name,
  }));

  return (
    <Stack spacing={2.5}>
      <Typography variant="subtitle1" fontWeight={600}>
        Qualifying Head Template
      </Typography>

      <Controller
        name="qualifying_head_template_ids"
        control={control}
        render={({ field }) => (
          <MultiSelectCombobox
            label="Qualifying head templates"
            placeholder="Select Qualifying head templates"
            options={templateOptions}
            loading={templatesQuery.isLoading}
            value={field.value}
            onChange={(vals) => field.onChange(vals.map(Number))}
          />
        )}
      />
    </Stack>
  );
}
