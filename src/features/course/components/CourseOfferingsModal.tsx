"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  LinearProgress,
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
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { courseApi } from "@/features/course/api";
import type { CourseOfferingRow } from "@/features/course/types";
import { UMS_COLORS } from "@/lib/theme";

interface CourseOfferingsModalProps {
  open: boolean;
  courseEncId: string | null;
  courseName?: string;
  courseCode?: string;
  onClose: () => void;
}

function resolveCourseTypeLabel(row: CourseOfferingRow): string {
  const tags: string[] = [];
  if (row.is_core) tags.push("Core");
  if (row.is_elective) tags.push("Elective");
  if (row.is_open_elective) tags.push("Open Elective");
  if (row.is_university_elective) tags.push("University Elective");
  return tags.join(", ") || "—";
}

export function CourseOfferingsModal({
  open,
  courseEncId,
  courseName,
  courseCode,
  onClose,
}: CourseOfferingsModalProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    if (!open) {
      setSearchInput("");
      setDebouncedSearch("");
      setPage(0);
    }
  }, [open]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["course-offerings", courseEncId, debouncedSearch, page],
    queryFn: () =>
      courseApi.getOfferings(courseEncId as string, {
        search: debouncedSearch || undefined,
        limit: rowsPerPage,
        offset: page * rowsPerPage,
      }),
    enabled: Boolean(open && courseEncId),
  });

  const offerings = data?.offerings || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Course Offering Details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {data?.course_name || courseName} ({data?.course_code || courseCode})
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search by program name, code, or term..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Box sx={{ height: 3 }}>
            {(isLoading || isFetching) && <LinearProgress />}
          </Box>

          <TableContainer sx={{ border: `1px solid ${UMS_COLORS.border}`, borderRadius: 1.5 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: UMS_COLORS.background }}>
                  <TableCell>Sr. No.</TableCell>
                  <TableCell>Academic Batch</TableCell>
                  <TableCell>Program</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Term</TableCell>
                  <TableCell>Course Type</TableCell>
                  <TableCell>Course Group</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {offerings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No course offerings found for this course yet.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  offerings.map((row, idx) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                      <TableCell>{row.academic_batch_name}</TableCell>
                      <TableCell>
                        {row.program_name
                          ? `${row.program_name}${row.program_code ? ` (${row.program_code})` : ""}`
                          : "—"}
                      </TableCell>
                      <TableCell>{row.program_level_name || "—"}</TableCell>
                      <TableCell>{row.term_name || `Term ${row.term_number}`}</TableCell>
                      <TableCell>
                        <Chip label={resolveCourseTypeLabel(row)} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>{row.course_group_policy_name || "—"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={1}>
            <Typography variant="body2" color="text.secondary">
              {totalCount === 0 ? 0 : page * rowsPerPage + 1}–
              {Math.min((page + 1) * rowsPerPage, totalCount)} of {totalCount}
            </Typography>
            <IconButton size="small" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeftIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
