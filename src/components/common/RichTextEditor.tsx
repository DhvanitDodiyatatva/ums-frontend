"use client";

import dynamic from "next/dynamic";
import { Box, FormHelperText, Typography } from "@mui/material";
import "react-quill-new/dist/quill.snow.css";
import { UMS_COLORS } from "@/lib/theme";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    [{ font: [] }, { size: [] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ script: "sub" }, { script: "super" }],
    [{ align: [] }],
    [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
    ["blockquote", "code-block"],
    ["link", "image"],
    ["clean"],
  ],
};

interface RichTextEditorProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  minHeight?: number;
}

export function RichTextEditor({
  label,
  required = false,
  value,
  onChange,
  placeholder,
  error = false,
  helperText,
  minHeight = 140,
}: RichTextEditorProps) {
  return (
    <Box>
      {label && (
        <Typography variant="body2" fontWeight={500} sx={{ mb: 0.75 }}>
          {label}
          {required ? " *" : ""}
        </Typography>
      )}
      <Box
        sx={{
          "& .ql-toolbar.ql-snow": {
            borderColor: error ? "error.main" : UMS_COLORS.border,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
            bgcolor: UMS_COLORS.background,
          },
          "& .ql-container.ql-snow": {
            borderColor: error ? "error.main" : UMS_COLORS.border,
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            minHeight,
            fontSize: "0.875rem",
          },
        }}
      >
        <ReactQuill
          theme="snow"
          value={value}
          onChange={onChange}
          modules={QUILL_MODULES}
          placeholder={placeholder}
        />
      </Box>
      {helperText && (
        <FormHelperText error={error} sx={{ mt: 0.5 }}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
}
