"use client";

import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import {
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  Grid2 as Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import type { ProgramFormValues } from "@/features/program/schema";
import { UMS_COLORS } from "@/lib/theme";

export function ProgramDegreeTab() {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<ProgramFormValues>();

  const bifurcationType = watch("program_bifurcation_type");
  const isAgeFactor = watch("is_age_factor_for_admission");
  const isNep = watch("is_nep");

  const specArray = useFieldArray({
    control,
    name: "program_specializations",
  });

  const nepArray = useFieldArray({
    control,
    name: "program_exit_levels",
  });

  return (
    <Stack spacing={3}>
      <Typography variant="subtitle1" fontWeight={600}>
        Degree Program
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Degree Program Name"
            fullWidth
            size="small"
            {...register("degree_name")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Degree Name Line 2"
            fullWidth
            size="small"
            {...register("degree_name_line_two")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Degree Name Line 3"
            fullWidth
            size="small"
            {...register("degree_name_line_three")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Degree Name Line 4"
            fullWidth
            size="small"
            {...register("degree_name_line_four")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Total Credits"
            placeholder="E.g. 100"
            type="number"
            fullWidth
            size="small"
            {...register("total_credits")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Minimum Credits Required *"
            placeholder="E.g. 50"
            type="number"
            fullWidth
            size="small"
            error={Boolean(errors.required_credits_for_degree)}
            helperText={errors.required_credits_for_degree?.message}
            {...register("required_credits_for_degree")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Controller
            name="result_methodology"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth size="small">
                <InputLabel>Result Methodology *</InputLabel>
                <Select
                  label="Result Methodology *"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  <MenuItem value="Grade Based">Grade Based</MenuItem>
                  <MenuItem value="Marks Based">Marks Based</MenuItem>
                </Select>
              </FormControl>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Controller
            name="program_bifurcation_type"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth size="small">
                <InputLabel>Program Bifurcation Type</InputLabel>
                <Select
                  label="Program Bifurcation Type"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  <MenuItem value="None">None</MenuItem>
                  <MenuItem value="Specialization">Specialization</MenuItem>
                  <MenuItem value="Branch">Branch</MenuItem>
                  <MenuItem value="Subject">Subject</MenuItem>
                </Select>
              </FormControl>
            )}
          />
        </Grid>
      </Grid>

      {bifurcationType !== "None" && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={1.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" fontWeight={600}>
                {bifurcationType} Details
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon fontSize="small" />}
                onClick={() => specArray.append({ name: "", marksheet_display_name: "" })}
              >
                Add {bifurcationType}
              </Button>
            </Stack>
            <TableContainer sx={{ border: `1px solid ${UMS_COLORS.border}`, borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: UMS_COLORS.background }}>
                    <TableCell width={50}>#</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Marksheet Display Name</TableCell>
                    <TableCell width={70} align="right">
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {specArray.fields.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 2.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          No entries added yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    specArray.fields.map((fieldItem, idx) => (
                      <TableRow key={fieldItem.id}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            fullWidth
                            placeholder="Computer Science"
                            {...register(`program_specializations.${idx}.name`)}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            fullWidth
                            placeholder="B.Tech Computer Science"
                            {...register(`program_specializations.${idx}.marksheet_display_name`)}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" color="error" onClick={() => specArray.remove(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </Paper>
      )}

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Degree Certificate Details
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Degree File Number"
            type="number"
            fullWidth
            size="small"
            {...register("degree_file_number")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Controller
            name="degree_subject_type"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth size="small">
                <InputLabel>Degree Subject Type</InputLabel>
                <Select
                  label="Degree Subject Type"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  <MenuItem value="None">None</MenuItem>
                  <MenuItem value="Major">Major</MenuItem>
                  <MenuItem value="Minor">Minor</MenuItem>
                  <MenuItem value="Special">Special</MenuItem>
                </Select>
              </FormControl>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Degree Special Subject"
            fullWidth
            size="small"
            {...register("degree_special_subject")}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            label="Degree Sequence Number"
            type="number"
            fullWidth
            size="small"
            {...register("degree_sequence_number")}
          />
        </Grid>
      </Grid>

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Program Options
      </Typography>
      <Grid container spacing={1}>
        {[
          { name: "is_combined_degree" as const, label: "Combined Degree" },
          { name: "is_special_term_granting" as const, label: "Special Term Granting" },
          { name: "is_parallel_learning_allowed" as const, label: "Parallel Learning Allowed" },
          { name: "is_integrated_degree" as const, label: "Integrated Degree" },
          { name: "is_direct_enrollment_allowed" as const, label: "Direct Enrollment Allowed" },
          { name: "is_only_for_admission_purpose" as const, label: "Only for Admission Purpose" },
          {
            name: "is_multiple_admission_batches_per_year" as const,
            label: "Multiple Admission Batches per Year",
          },
        ].map((item) => (
          <Grid key={item.name} size={{ xs: 12, sm: 6, md: 4 }}>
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

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Admission Age Rules
      </Typography>
      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 12, md: 5 }}>
          <Controller
            name="is_age_factor_for_admission"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                label="Age Factor for Admission"
              />
            )}
          />
        </Grid>
        {isAgeFactor && (
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Minimum Age for Admission *"
              type="number"
              fullWidth
              size="small"
              error={Boolean(errors.minimum_age_for_admission)}
              helperText={errors.minimum_age_for_admission?.message}
              {...register("minimum_age_for_admission")}
            />
          </Grid>
        )}
      </Grid>

      <Divider />

      <Typography variant="subtitle2" fontWeight={600}>
        Undergraduate Rules
      </Typography>
      <Controller
        name="is_nep"
        control={control}
        render={({ field }) => (
          <FormControlLabel
            control={<Checkbox checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
            label="National Education Policy (NEP)"
          />
        )}
      />

      {isNep && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={1.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" fontWeight={600}>
                NEP Exit Level
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon fontSize="small" />}
                onClick={() => nepArray.append({ qualification_title: "" })}
              >
                Add NEP
              </Button>
            </Stack>
            <TableContainer sx={{ border: `1px solid ${UMS_COLORS.border}`, borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: UMS_COLORS.background }}>
                    <TableCell width={50}>#</TableCell>
                    <TableCell>Qualification Title</TableCell>
                    <TableCell width={70} align="right">
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {nepArray.fields.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 2.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          No NEP exit levels added yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    nepArray.fields.map((fieldItem, idx) => (
                      <TableRow key={fieldItem.id}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            fullWidth
                            placeholder="Exit Level 1"
                            {...register(`program_exit_levels.${idx}.qualification_title`)}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" color="error" onClick={() => nepArray.remove(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
