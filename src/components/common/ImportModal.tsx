"use client";

import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { FileUploadDropzone } from "@/components/common/FileUploadDropzone";
import { UMS_COLORS } from "@/lib/theme";

interface ImportModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  onImport: (file: File) => Promise<void>;
  onDownloadTemplate?: () => void;
}

export function ImportModal({
  open,
  title = "Import File",
  onClose,
  onImport,
  onDownloadTemplate,
}: ImportModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setSelectedFile(null);
    setErrorMsg(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setErrorMsg("Please choose an Excel (.xlsx) or CSV (.csv) file first.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onImport(selectedFile);
      setSelectedFile(null);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to import file.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            Upload an Excel (`.xlsx`) or CSV (`.csv`) spreadsheet matching the module columns.
          </Typography>

          {onDownloadTemplate && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadOutlinedIcon fontSize="small" />}
              onClick={onDownloadTemplate}
              sx={{ alignSelf: "flex-start" }}
            >
              Download Sample Template
            </Button>
          )}

          <FileUploadDropzone
            accept=".xlsx,.xls,.csv"
            file={selectedFile}
            onFileSelect={setSelectedFile}
          />

          {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          disabled={submitting}
          sx={{ bgcolor: UMS_COLORS.primarySoftBg, color: UMS_COLORS.primary }}
        >
          Cancel
        </Button>
        <Button variant="contained" onClick={() => void handleSubmit()} disabled={submitting}>
          {submitting ? "Importing..." : "Upload & Import"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
