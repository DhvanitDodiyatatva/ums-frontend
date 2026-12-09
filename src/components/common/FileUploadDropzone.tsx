"use client";

import { useRef } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { UMS_COLORS } from "@/lib/theme";

interface FileUploadDropzoneProps {
  label?: string;
  accept?: string;
  file: File | null;
  existingFileName?: string | null;
  onFileSelect: (file: File | null) => void;
  buttonLabel?: string;
}

export function FileUploadDropzone({
  label,
  accept,
  file,
  existingFileName,
  onFileSelect,
  buttonLabel = "Browse File",
}: FileUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const displayName = file ? file.name : existingFileName || "No file chosen";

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
          <Button
            size="small"
            color="error"
            startIcon={<DeleteOutlineIcon fontSize="small" />}
            onClick={() => onFileSelect(null)}
          >
            Remove
          </Button>
        )}
      </Box>
    </Box>
  );
}
