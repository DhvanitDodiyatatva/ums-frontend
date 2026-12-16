"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Checkbox, FormControlLabel, Grid2 as Grid, Stack, TextField, Typography } from "@mui/material";
import type { ProgramFormValues } from "@/features/program/schema";

export function ProgramMarksheetTab() {
  const { register, control } = useFormContext<ProgramFormValues>();

  return (
    <Stack spacing={2.5}>
      <Typography variant="subtitle1" fontWeight={600}>
        Marksheet Exam
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Marksheet Exam Prefix"
            placeholder="Enter marksheet exam prefix"
            fullWidth
            size="small"
            {...register("exam_marksheet_prefix")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Marksheet Special Subject"
            placeholder="Enter marksheet special subject"
            fullWidth
            size="small"
            {...register("marksheet_special_subject")}
          />
        </Grid>
      </Grid>

      <Typography variant="subtitle2" color="text.secondary">
        Marksheet Display Options
      </Typography>
      <Grid container spacing={1}>
        {[
          { name: "is_display_ext_int_marks_marksheet" as const, label: "Display Ext/Int Marks on Marksheet" },
          { name: "is_display_ncte_code_marksheet" as const, label: "Display NCTE Code on Marksheet" },
          { name: "is_display_special_course_marksheet" as const, label: "Display Special Course on Marksheet" },
          { name: "is_display_csv_special_course_marksheet" as const, label: "Display CSV Special Course on Marksheet" },
        ].map((item) => (
          <Grid key={item.name} size={{ xs: 12, sm: 6 }}>
            <Controller
              name={item.name}
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label={item.label}
                />
              )}
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
