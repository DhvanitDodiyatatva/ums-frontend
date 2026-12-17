"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { AsyncCombobox } from "@/components/common/AsyncCombobox";
import { MultiSelectCombobox } from "@/components/common/MultiSelectCombobox";
import { UmsDataTable } from "@/components/common/UmsDataTable";
import { useToast } from "@/components/common/ToastProvider";
import { academicBatchHooks, extractApiErrorMessage } from "@/features/masters/hooks";
import { programApi } from "@/features/program/api";
import { batchCarryForwardApi } from "@/features/batch-carry-forward/api";
import type {
  BatchCarryForwardLog,
  BatchCarryForwardResult,
} from "@/features/batch-carry-forward/types";
import { formatDisplayDateTime } from "@/lib/formatters";
import { UMS_COLORS } from "@/lib/theme";

const carryForwardSchema = z
  .object({
    from_academic_batch_id: z
      .number({ required_error: "From Academic Batch is required" })
      .min(1, "From Academic Batch is required"),
    to_academic_batch_id: z
      .number({ required_error: "To Academic Batch is required" })
      .min(1, "To Academic Batch is required"),
    is_mapped_course_carried_forward: z.boolean(),
    program_ids: z.array(z.number()).min(1, "Select at least one Program"),
  })
  .refine((d) => d.from_academic_batch_id !== d.to_academic_batch_id, {
    message: "To Academic Batch must differ from From Academic Batch",
    path: ["to_academic_batch_id"],
  });

type CarryForwardValues = z.infer<typeof carryForwardSchema>;

export default function AcademicBatchCarryForwardPage() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();
  const [lastResult, setLastResult] = useState<BatchCarryForwardResult | null>(null);

  // History table state
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [ordering, setOrdering] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const {
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CarryForwardValues>({
    resolver: zodResolver(carryForwardSchema),
    defaultValues: {
      from_academic_batch_id: 0,
      to_academic_batch_id: 0,
      is_mapped_course_carried_forward: false,
      program_ids: [],
    },
  });

  const fromBatchId = watch("from_academic_batch_id");
  const batchesQuery = academicBatchHooks.useAll();

  const programsQuery = useQuery({
    queryKey: ["batch-programs-basic", fromBatchId],
    queryFn: () => programApi.listBasicByBatch(fromBatchId),
    enabled: fromBatchId > 0,
  });

  const historyQuery = useQuery({
    queryKey: ["batch-carry-forward-history", debouncedSearch, ordering, page, rowsPerPage],
    queryFn: () =>
      batchCarryForwardApi.history({
        limit: rowsPerPage,
        offset: page * rowsPerPage,
        search: debouncedSearch || undefined,
        ordering: ordering || undefined,
      }),
  });

  const submitMutation = useMutation({
    mutationFn: (values: CarryForwardValues) => batchCarryForwardApi.submit(values),
    onSuccess: (res) => {
      setLastResult(res);
      showSuccess(
        `Carried forward ${res.programs_carried_count} program(s) and ${res.offerings_carried_count} course offering(s).`
      );
      void queryClient.invalidateQueries({ queryKey: ["batch-carry-forward-history"] });
      void queryClient.invalidateQueries({ queryKey: ["batch-programs-basic"] });
      void queryClient.invalidateQueries({ queryKey: ["program"] });
    },
    onError: (err) => {
      showError(extractApiErrorMessage(err, "Failed to execute batch carry forward."));
    },
  });

  const batchOptions = (batchesQuery.data || []).map((b) => ({
    id: b.id,
    label: b.name,
  }));

  const toBatchOptions = batchOptions.filter((b) => b.id !== fromBatchId);

  const programOptions = (programsQuery.data || []).map((p) => ({
    id: p.id,
    label: `${p.name} (${p.code})`,
  }));

  const onSubmit = (values: CarryForwardValues) => {
    setLastResult(null);
    submitMutation.mutate(values);
  };

  return (
    <Stack spacing={3}>
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 }, bgcolor: UMS_COLORS.surface }}>
        <Typography variant="h1" sx={{ mb: 3 }}>
          Academic Batch Carry Forward
        </Typography>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={2.5}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name="from_academic_batch_id"
                  control={control}
                  render={({ field }) => (
                    <AsyncCombobox
                      label="From Academic Batch"
                      required
                      placeholder="Select From Academic Batch"
                      options={batchOptions}
                      loading={batchesQuery.isLoading}
                      value={field.value || null}
                      onChange={(val) => {
                        const nextId = Number(val || 0);
                        field.onChange(nextId);
                        setValue("program_ids", []);
                        setLastResult(null);
                      }}
                      error={Boolean(errors.from_academic_batch_id)}
                      helperText={errors.from_academic_batch_id?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name="to_academic_batch_id"
                  control={control}
                  render={({ field }) => (
                    <AsyncCombobox
                      label="To Academic Batch"
                      required
                      placeholder="Select To Academic Batch"
                      options={toBatchOptions}
                      loading={batchesQuery.isLoading}
                      value={field.value || null}
                      onChange={(val) => field.onChange(Number(val || 0))}
                      error={Boolean(errors.to_academic_batch_id)}
                      helperText={errors.to_academic_batch_id?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Controller
                  name="is_mapped_course_carried_forward"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Is mapped course carried forward"
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Controller
                  name="program_ids"
                  control={control}
                  render={({ field }) => (
                    <MultiSelectCombobox
                      label="Programs"
                      required
                      placeholder={
                        fromBatchId > 0
                          ? "Select Programs"
                          : "Select From Academic Batch first"
                      }
                      options={programOptions}
                      loading={programsQuery.isLoading}
                      disabled={fromBatchId <= 0}
                      value={field.value}
                      onChange={(vals) => field.onChange(vals.map(Number))}
                      error={Boolean(errors.program_ids)}
                      helperText={
                        errors.program_ids?.message ||
                        (fromBatchId > 0 && !programsQuery.isLoading && programOptions.length === 0
                          ? "No programs are mapped to the selected source batch yet. Map batches in Program -> Edit."
                          : undefined)
                      }
                    />
                  )}
                />
              </Grid>
            </Grid>

            {lastResult && (
              <Alert severity="success" onClose={() => setLastResult(null)}>
                Carry forward completed from <strong>{lastResult.from_academic_batch}</strong> to{" "}
                <strong>{lastResult.to_academic_batch}</strong>: {lastResult.programs_carried_count}{" "}
                program(s) carried ({lastResult.programs_skipped_count} already mapped),{" "}
                {lastResult.offerings_carried_count} course offering(s) carried (
                {lastResult.offerings_skipped_count} skipped).
              </Alert>
            )}

            <Stack direction="row" justifyContent="flex-end">
              <Button
                type="submit"
                variant="contained"
                disabled={submitMutation.isPending}
                sx={{ px: 3.5 }}
              >
                {submitMutation.isPending ? "Submitting..." : "Submit"}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Paper>

      <UmsDataTable<BatchCarryForwardLog>
        title="Carry Forward History"
        rows={historyQuery.data?.results || []}
        totalCount={historyQuery.data?.count || 0}
        loading={historyQuery.isLoading || historyQuery.isFetching}
        showStatusFilter={false}
        search={searchInput}
        onSearchChange={setSearchInput}
        ordering={ordering}
        onOrderingChange={(next) => {
          setOrdering(next);
          setPage(0);
        }}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(nextLimit) => {
          setRowsPerPage(nextLimit);
          setPage(0);
        }}
        columns={[
          {
            id: "from_batch",
            label: "From Batch",
            sortKey: "from_academic_batch__name",
            minWidth: 160,
            render: (r) => r.from_academic_batch_name,
          },
          {
            id: "to_batch",
            label: "To Batch",
            sortKey: "to_academic_batch__name",
            minWidth: 160,
            render: (r) => r.to_academic_batch_name,
          },
          {
            id: "courses_included",
            label: "Mapped Courses Carried",
            sortable: false,
            minWidth: 160,
            render: (r) => (r.is_mapped_course_carried_forward ? "Yes" : "No"),
          },
          {
            id: "programs_carried_count",
            label: "Programs Carried (Skipped)",
            minWidth: 180,
            render: (r) => `${r.programs_carried_count} (${r.programs_skipped_count})`,
          },
          {
            id: "offerings_carried_count",
            label: "Offerings Carried (Skipped)",
            minWidth: 180,
            render: (r) => `${r.offerings_carried_count} (${r.offerings_skipped_count})`,
          },
          {
            id: "created_at",
            label: "Executed At",
            minWidth: 170,
            render: (r) => formatDisplayDateTime(r.created_at),
          },
        ]}
      />
    </Stack>
  );
}
