"use client";

import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { UMS_COLORS } from "@/lib/theme";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

interface FileUploadDropzoneProps {
  label?: string;
  accept?: string;
  file: File | null;
  existingFileName?: string | null;
  existingFileUrl?: string | null;
  onFileSelect: (file: File | null) => void;
  buttonLabel?: string;
}

function resolveMediaUrl(url: string): string {
  if (/^https?:\/\//i.test(url) || url.startsWith("blob:")) {
    return url;
  }
  const normalized = url.startsWith("/") ? url : `/${url}`;
  return `${API_BASE_URL}${normalized}`;
}

function detectFileKind(nameOrUrl: string, mimeType?: string): "pdf" | "image" | "other" {
  const lower = nameOrUrl.toLowerCase().split("?")[0];
  if (mimeType?.includes("pdf") || lower.endsWith(".pdf")) return "pdf";
  if (
    mimeType?.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp|svg|bmp)$/i.test(lower)
  ) {
    return "image";
  }
  return "other";
}

export function FileUploadDropzone({
  label,
  accept,
  file,
  existingFileName,
  existingFileUrl,
  onFileSelect,
  buttonLabel = "Browse File",
}: FileUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const displayName = file ? file.name : existingFileName || "No file chosen";

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<"pdf" | "image" | "other">("other");
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const closePreview = () => {
    setPreviewOpen(false);
    setPreviewError(null);
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
  };

  const handleViewDocument = async () => {
    setPreviewOpen(true);
    setPreviewError(null);

    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewKind(detectFileKind(file.name, file.type));
      setPreviewUrl(objectUrl);
      return;
    }

    if (!existingFileUrl) {
      setPreviewError("Document URL is not available.");
      return;
    }

    const resolved = resolveMediaUrl(existingFileUrl);
    const kind = detectFileKind(existingFileName || resolved);
    setPreviewKind(kind);
    setLoadingPreview(true);

    try {
      const res = await axios.get<Blob>(resolved, { responseType: "blob" });
      const blobType = res.data.type || "";
      if (blobType) {
        setPreviewKind(detectFileKind(existingFileName || resolved, blobType));
      }
      const objectUrl = URL.createObjectURL(res.data);
      setPreviewUrl(objectUrl);
    } catch {
      setPreviewUrl(resolved);
    } finally {
      setLoadingPreview(false);
    }
  };

  const canView = Boolean(file || existingFileUrl);
  const directExternalUrl = existingFileUrl ? resolveMediaUrl(existingFileUrl) : previewUrl;

  return (
    <Box>
      {label && (
        <Typography variant="body2" fontWeight={500} sx={{ mb: 0.75 }}>
          {label}
        </Typography>
      )}
      <Box
        sx={{
          p: 2,
          borderRadius: 2,
          border: `1px dashed ${UMS_COLORS.border}`,
          bgcolor: UMS_COLORS.background,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            hidden
            onChange={(e) => {
              const selected = e.target.files?.[0] || null;
              onFileSelect(selected);
              if (inputRef.current) inputRef.current.value = "";
            }}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={<CloudUploadOutlinedIcon fontSize="small" />}
            onClick={() => inputRef.current?.click()}
          >
            {buttonLabel}
          </Button>
          <Typography variant="body2" color="text.secondary">
            {displayName}
          </Typography>
        </Stack>

        {(file || existingFileName) && (
          <Stack direction="row" spacing={1} alignItems="center">
            {canView && (
              <Button
                size="small"
                color="primary"
                startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                onClick={() => void handleViewDocument()}
              >
                View
              </Button>
            )}
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutlineIcon fontSize="small" />}
              onClick={() => onFileSelect(null)}
            >
              Remove
            </Button>
          </Stack>
        )}
      </Box>

      <Dialog open={previewOpen} onClose={closePreview} maxWidth="lg" fullWidth>
        <DialogTitle
          sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}
        >
          <Typography variant="subtitle1" fontWeight={600} noWrap>
            {displayName}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            {(previewUrl || directExternalUrl) && (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                  component="a"
                  href={previewUrl || directExternalUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in New Tab
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadOutlinedIcon fontSize="small" />}
                  component="a"
                  href={previewUrl || directExternalUrl || undefined}
                  download={displayName}
                >
                  Download
                </Button>
              </>
            )}
            <IconButton size="small" onClick={closePreview} aria-label="Close preview">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 0, minHeight: 480, bgcolor: UMS_COLORS.background }}>
          {loadingPreview ? (
            <Box
              sx={{
                height: 480,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircularProgress size={32} />
            </Box>
          ) : previewError ? (
            <Box sx={{ p: 3 }}>
              <Alert severity="error">{previewError}</Alert>
            </Box>
          ) : previewUrl && previewKind === "pdf" ? (
            <Box
              component="iframe"
              src={previewUrl}
              title={displayName}
              sx={{ width: "100%", height: "72vh", border: 0, display: "block" }}
            />
          ) : previewUrl && previewKind === "image" ? (
            <Box
              sx={{
                p: 3,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: 480,
              }}
            >
              <Box
                component="img"
                src={previewUrl}
                alt={displayName}
                sx={{ maxWidth: "100%", maxHeight: "70vh", objectFit: "contain", borderRadius: 1 }}
              />
            </Box>
          ) : (
            <Stack
              spacing={2}
              alignItems="center"
              justifyContent="center"
              sx={{ height: 320, p: 3, textAlign: "center" }}
            >
              <Typography variant="body1" fontWeight={500}>
                Inline preview is not supported for this file format ({displayName}).
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Use Download or Open in New Tab above to view the document.
              </Typography>
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
