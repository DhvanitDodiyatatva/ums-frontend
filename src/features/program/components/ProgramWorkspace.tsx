"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { StatusChip } from "@/components/common/StatusChip";
import { programHooks } from "@/features/program/hooks";
import {
  DEFAULT_PROGRAM_VALUES,
  PROGRAM_TAB_FIELDS,
  PROGRAM_TAB_LABELS,
  programSchema,
  type ProgramFormValues,
} from "@/features/program/schema";
import { ProgramBasicTab } from "@/features/program/tabs/ProgramBasicTab";
import { ProgramDurationTab } from "@/features/program/tabs/ProgramDurationTab";
import { ProgramEligibilityTab } from "@/features/program/tabs/ProgramEligibilityTab";
import { ProgramMarksheetTab } from "@/features/program/tabs/ProgramMarksheetTab";
import { ProgramTemplateTab } from "@/features/program/tabs/ProgramTemplateTab";
import { ProgramDegreeTab } from "@/features/program/tabs/ProgramDegreeTab";
import type { ProgramPayload } from "@/features/program/types";
import { UMS_COLORS } from "@/lib/theme";

function parseTab(raw: string | null): number {
  if (!raw) return 0;
  const num = Number(raw.replace("~", ""));
  if (Number.isNaN(num) || num < 0 || num >= PROGRAM_TAB_LABELS.length) return 0;
  return num;
}

export function ProgramWorkspace({ editId }: { editId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [localTab, setLocalTab] = useState(0);
  const activeTab = editId ? parseTab(searchParams.get("f.tab")) : localTab;

  const detailQuery = programHooks.useDetail(editId ?? null);
  const createMutation = programHooks.useCreate();
  const updateMutation = programHooks.useUpdate();
  const program = detailQuery.data;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [clearImage, setClearImage] = useState(false);

  const methods = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: DEFAULT_PROGRAM_VALUES,
  });

  const {
    reset,
    handleSubmit,
    setError,
    formState: { dirtyFields },
  } = methods;

  useEffect(() => {
    if (program) {
      document.title = `${program.name} | UMS`;
      reset({
        faculty_id: program.faculty_id,
        department_id: program.department_id,
        name: program.name,
        code: program.code,
        enrollment_program_code: program.enrollment_program_code || "",
        short_name: program.short_name,
        description: program.description || "",
        academic_batch_ids: (program.academic_batch_data || []).map((b) => b.id),
        is_approved: program.is_approved,
        is_merit_based: program.is_merit_based,
        is_core_elective_course_included: program.is_core_elective_course_included,
        is_major_minor_course_included: program.is_major_minor_course_included,
        no_of_years: program.no_of_years,
        program_terms: program.program_terms,
        max_program_terms_to_be_carried: program.max_program_terms_to_be_carried,
        program_term_duration: program.program_term_duration || "6 Months",
        program_level_id: program.program_level_id,
        program_type_id: program.program_type_id,
        eligibility_head_ids: (program.eligibility_head_data || []).map((e) => e.id),
        is_quota_intake_enabled: program.is_quota_intake_enabled,
        intake_quota_id: program.intake_quota_id,
        exam_marksheet_prefix: program.exam_marksheet_prefix || "",
        marksheet_special_subject: program.marksheet_special_subject || "",
        is_display_ext_int_marks_marksheet: program.is_display_ext_int_marks_marksheet,
        is_display_ncte_code_marksheet: program.is_display_ncte_code_marksheet,
        is_display_special_course_marksheet: program.is_display_special_course_marksheet,
        is_display_csv_special_course_marksheet: program.is_display_csv_special_course_marksheet,
        qualifying_head_template_ids: (program.qualifying_head_template_data || []).map((q) => q.id),
        degree_name: program.degree_name || "",
        degree_name_line_two: program.degree_name_line_two || "",
        degree_name_line_three: program.degree_name_line_three || "",
        degree_name_line_four: program.degree_name_line_four || "",
        total_credits: program.total_credits !== null ? String(program.total_credits) : "",
        required_credits_for_degree: Number(program.required_credits_for_degree || 0),
        result_methodology: program.result_methodology || "Grade Based",
        program_bifurcation_type: program.program_bifurcation_type || "None",
        degree_file_number:
          program.degree_file_number !== null ? String(program.degree_file_number) : "",
        degree_subject_type: program.degree_subject_type || "None",
        degree_special_subject: program.degree_special_subject || "",
        degree_sequence_number:
          program.degree_sequence_number !== null ? String(program.degree_sequence_number) : "",
        is_combined_degree: program.is_combined_degree,
        is_special_term_granting: program.is_special_term_granting,
        is_parallel_learning_allowed: program.is_parallel_learning_allowed,
        is_integrated_degree: program.is_integrated_degree,
        is_direct_enrollment_allowed: program.is_direct_enrollment_allowed,
        is_only_for_admission_purpose: program.is_only_for_admission_purpose,
        is_multiple_admission_batches_per_year: program.is_multiple_admission_batches_per_year,
        is_age_factor_for_admission: program.is_age_factor_for_admission,
        minimum_age_for_admission:
          program.minimum_age_for_admission !== null
            ? String(program.minimum_age_for_admission)
            : "",
        is_nep: program.is_nep,
        program_specializations: (program.program_specializations_data || []).map((s) => ({
          name: s.name,
          marksheet_display_name: s.marksheet_display_name || "",
        })),
        program_exit_levels: (program.program_exit_level_data || []).map((e) => ({
          qualification_title: e.qualification_title,
        })),
      });
      setImageFile(null);
      setClearImage(false);
    }
    return () => {
      document.title = "UMS | University Management System";
    };
  }, [program, reset]);

  const handleTabChange = (_: unknown, nextTab: number) => {
    if (editId) {
      router.replace(`/ums/program/edit?id=${encodeURIComponent(editId)}&f.tab=~${nextTab}`);
    } else {
      setLocalTab(nextTab);
    }
  };

  const isTabDirty = (tabIdx: number): boolean => {
    if (tabIdx === 0 && (imageFile !== null || clearImage)) return true;
    return PROGRAM_TAB_FIELDS[tabIdx].some((field) =>
      Boolean((dirtyFields as Record<string, unknown>)[field])
    );
  };

  const onSubmit = async (values: ProgramFormValues) => {
    if (values.is_quota_intake_enabled && !values.intake_quota_id) {
      setError("intake_quota_id", { message: "Intake Quota is required when quota is enabled" });
      handleTabChange(null, 2);
      return;
    }
    if (values.is_age_factor_for_admission) {
      const minAge = Number(values.minimum_age_for_admission);
      if (!values.minimum_age_for_admission || Number.isNaN(minAge) || minAge <= 0) {
        setError("minimum_age_for_admission", { message: "Minimum age must be greater than 0" });
        handleTabChange(null, 5);
        return;
      }
    }

    const toOptInt = (v?: string) => (v && v.trim() !== "" ? Number(v) : null);

    const payload: ProgramPayload = {
      faculty_id: values.faculty_id,
      department_id: values.department_id,
      name: values.name,
      code: values.code,
      enrollment_program_code: values.enrollment_program_code || "",
      short_name: values.short_name,
      description: values.description || "",
      is_approved: values.is_approved,
      is_merit_based: values.is_merit_based,
      is_core_elective_course_included: values.is_core_elective_course_included,
      is_major_minor_course_included: values.is_major_minor_course_included,
      no_of_years: values.no_of_years,
      program_terms: values.program_terms,
      max_program_terms_to_be_carried: values.max_program_terms_to_be_carried,
      program_term_duration: values.program_term_duration || "6 Months",
      program_level_id: values.program_level_id,
      program_type_id: values.program_type_id,
      eligibility_head_ids: values.eligibility_head_ids,
      is_quota_intake_enabled: values.is_quota_intake_enabled,
      intake_quota_id: values.is_quota_intake_enabled ? values.intake_quota_id : null,
      exam_marksheet_prefix: values.exam_marksheet_prefix || "",
      marksheet_special_subject: values.marksheet_special_subject || "",
      is_display_ext_int_marks_marksheet: values.is_display_ext_int_marks_marksheet,
      is_display_ncte_code_marksheet: values.is_display_ncte_code_marksheet,
      is_display_special_course_marksheet: values.is_display_special_course_marksheet,
      is_display_csv_special_course_marksheet: values.is_display_csv_special_course_marksheet,
      qualifying_head_template_ids: values.qualifying_head_template_ids,
      academic_batch_ids: values.academic_batch_ids,
      degree_name: values.degree_name || "",
      degree_name_line_two: values.degree_name_line_two || "",
      degree_name_line_three: values.degree_name_line_three || "",
      degree_name_line_four: values.degree_name_line_four || "",
      total_credits: toOptInt(values.total_credits),
      required_credits_for_degree: values.required_credits_for_degree,
      result_methodology: values.result_methodology,
      program_bifurcation_type: values.program_bifurcation_type,
      degree_file_number: toOptInt(values.degree_file_number),
      degree_subject_type: values.degree_subject_type,
      degree_special_subject: values.degree_special_subject || "",
      degree_sequence_number: toOptInt(values.degree_sequence_number),
      is_combined_degree: values.is_combined_degree,
      is_special_term_granting: values.is_special_term_granting,
      is_parallel_learning_allowed: values.is_parallel_learning_allowed,
      is_integrated_degree: values.is_integrated_degree,
      is_direct_enrollment_allowed: values.is_direct_enrollment_allowed,
      is_only_for_admission_purpose: values.is_only_for_admission_purpose,
      is_multiple_admission_batches_per_year: values.is_multiple_admission_batches_per_year,
      is_age_factor_for_admission: values.is_age_factor_for_admission,
      minimum_age_for_admission: values.is_age_factor_for_admission
        ? toOptInt(values.minimum_age_for_admission)
        : null,
      is_nep: values.is_nep,
      program_specializations: values.program_specializations,
      program_exit_levels: values.is_nep ? values.program_exit_levels : [],
      image_file: imageFile,
      clear_image: clearImage,
    };

    if (editId) {
      await updateMutation.mutateAsync({ id: editId, payload });
    } else {
      const created = await createMutation.mutateAsync(payload);
      router.replace(`/ums/program/edit?id=${encodeURIComponent(created.encrypted_id)}&f.tab=~0`);
    }
  };

  if (editId && detailQuery.isLoading) {
    return (
      <Paper variant="outlined" sx={{ p: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={30} />
      </Paper>
    );
  }

  if (editId && (detailQuery.isError || !program)) {
    return (
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Alert severity="error">Program not found or invalid encrypted identifier.</Alert>
      </Paper>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Stack spacing={2.5}>
      {editId && program && (
        <Paper variant="outlined" sx={{ p: 2.5, bgcolor: UMS_COLORS.surface }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
            <Avatar
              src={program.image || undefined}
              sx={{
                width: 48,
                height: 48,
                bgcolor: UMS_COLORS.primarySoftBg,
                color: UMS_COLORS.primary,
                fontWeight: 700,
              }}
            >
              {program.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                <Typography variant="h6" fontWeight={700}>
                  {program.name}
                </Typography>
                <StatusChip active={program.is_approved} />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                Code: <strong>{program.code}</strong> · Short name: {program.short_name} · Years:{" "}
                {program.no_of_years}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      )}

      <FormProvider {...methods}>
        <Paper
          component="form"
          onSubmit={handleSubmit(onSubmit, () => {
            handleTabChange(null, 0);
          })}
          noValidate
          variant="outlined"
          sx={{ bgcolor: UMS_COLORS.surface, overflow: "hidden" }}
        >
          <Stack direction={{ xs: "column", md: "row" }}>
            <Box
              sx={{
                width: { xs: "100%", md: 255 },
                flexShrink: 0,
                borderRight: { md: `1px solid ${UMS_COLORS.border}` },
                borderBottom: { xs: `1px solid ${UMS_COLORS.border}`, md: "none" },
                bgcolor: UMS_COLORS.background,
                py: 1.5,
              }}
            >
              <Tabs
                orientation="vertical"
                value={activeTab}
                onChange={handleTabChange}
                sx={{
                  "& .MuiTab-root": {
                    alignItems: "flex-start",
                    textAlign: "left",
                    textTransform: "none",
                    minHeight: 44,
                    px: 2,
                    fontSize: "0.85rem",
                  },
                  "& .Mui-selected": {
                    bgcolor: UMS_COLORS.primarySoftBg,
                    color: UMS_COLORS.primary,
                    fontWeight: 600,
                  },
                }}
              >
                {PROGRAM_TAB_LABELS.map((label, idx) => {
                  const dirty = isTabDirty(idx);
                  return (
                    <Tab
                      key={label}
                      label={
                        <Stack direction="row" spacing={1} alignItems="center">
                          <span>{label}</span>
                          {dirty && (
                            <Chip
                              label="unsaved"
                              size="small"
                              color="warning"
                              variant="outlined"
                              sx={{ height: 18, fontSize: "0.65rem" }}
                            />
                          )}
                        </Stack>
                      }
                    />
                  );
                })}
              </Tabs>
            </Box>

            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, minWidth: 0 }}>
              {activeTab === 0 && (
                <ProgramBasicTab
                  imageFile={imageFile}
                  existingImageUrl={program?.image || null}
                  clearImage={clearImage}
                  onImageChange={(file) => {
                    setImageFile(file);
                    setClearImage(!file);
                  }}
                />
              )}
              {activeTab === 1 && <ProgramDurationTab />}
              {activeTab === 2 && <ProgramEligibilityTab />}
              {activeTab === 3 && <ProgramMarksheetTab />}
              {activeTab === 4 && <ProgramTemplateTab />}
              {activeTab === 5 && <ProgramDegreeTab />}

              <Stack
                direction="row"
                spacing={1.5}
                justifyContent="flex-end"
                sx={{ mt: 3, pt: 2, borderTop: `1px solid ${UMS_COLORS.border}` }}
              >
                <Button
                  type="button"
                  onClick={() => router.push("/ums/program")}
                  sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary }}
                >
                  Cancel
                </Button>
                {activeTab < PROGRAM_TAB_LABELS.length - 1 && (
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => handleTabChange(null, activeTab + 1)}
                  >
                    Next Tab
                  </Button>
                )}
                <Button type="submit" variant="contained" disabled={isSaving}>
                  {isSaving ? "Saving..." : editId ? "Update" : "Create"}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Paper>
      </FormProvider>
    </Stack>
  );
}
