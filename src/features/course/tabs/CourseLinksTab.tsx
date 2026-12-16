"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Button,
  CircularProgress,
  Grid2 as Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useToast } from "@/components/common/ToastProvider";
import { extractApiErrorMessage } from "@/features/masters/hooks";
import { courseApi } from "@/features/course/api";
import { UMS_COLORS } from "@/lib/theme";

interface LinkRow {
  title: string;
  link: string;
}

export function CourseLinksTab({
  courseEncId,
  mode,
}: {
  courseEncId: string;
  mode: "books" | "materials";
}) {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();
  const isBooks = mode === "books";
  const queryKey = [isBooks ? "course-books" : "course-materials", courseEncId];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async (): Promise<LinkRow[]> => {
      if (isBooks) {
        const res = await courseApi.getReferenceBooks(courseEncId);
        return res.map((r) => ({ title: r.book_name, link: r.reference_link }));
      }
      const res = await courseApi.getSupplementaryMaterials(courseEncId);
      return res.map((r) => ({ title: r.name, link: r.material_link }));
    },
  });

  const [items, setItems] = useState<LinkRow[]>([{ title: "", link: "" }]);

  useEffect(() => {
    if (data) {
      setItems(data.length > 0 ? data : [{ title: "", link: "" }]);
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      if (isBooks) {
        await courseApi.saveReferenceBooks(
          courseEncId,
          items.map((r) => ({ book_name: r.title, reference_link: r.link }))
        );
        return;
      }
      await courseApi.saveSupplementaryMaterials(
        courseEncId,
        items.map((r) => ({ name: r.title, material_link: r.link }))
      );
    },
    onSuccess: () => {
      showSuccess(isBooks ? "Reference Books saved." : "Supplementary Materials saved.");
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => {
      showError(extractApiErrorMessage(err, "Failed to save entries."));
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ py: 5, display: "flex", justifyContent: "center" }}>
        <CircularProgress size={26} />
      </Box>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" fontWeight={600}>
          {isBooks ? "Reference Book" : "Supplementary Learning Material"}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon fontSize="small" />}
          onClick={() => setItems((prev) => [...prev, { title: "", link: "" }])}
        >
          Add More
        </Button>
      </Stack>

      {items.map((item, idx) => (
        <Paper key={idx} variant="outlined" sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField
                label={isBooks ? "Book Name *" : "Supplementary Learning Material Name *"}
                size="small"
                fullWidth
                value={item.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, title: val } : row))
                  );
                }}
              />
            </Grid>
            <Grid size={{ xs: 11, md: 6 }}>
              <TextField
                label={isBooks ? "Reference link" : "Material link"}
                placeholder="https://..."
                size="small"
                fullWidth
                value={item.link}
                onChange={(e) => {
                  const val = e.target.value;
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, link: val } : row))
                  );
                }}
              />
            </Grid>
            <Grid size={{ xs: 1 }}>
              <IconButton
                size="small"
                color="error"
                disabled={items.length === 1}
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Grid>
          </Grid>
        </Paper>
      ))}

      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        <Button
          type="button"
          onClick={() => {
            if (data && data.length > 0) setItems(data);
          }}
          sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary }}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="contained"
          disabled={saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          {saveMutation.isPending ? "Saving..." : "Submit"}
        </Button>
      </Stack>
    </Stack>
  );
}
