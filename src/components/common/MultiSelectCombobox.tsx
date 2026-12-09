"use client";

import { useState, type ReactNode } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
  type PaperProps,
} from "@mui/material";
import type { ComboboxOption } from "@/components/common/AsyncCombobox";

interface MultiSelectComboboxProps {
  label: string;
  placeholder?: string;
  options: ComboboxOption[];
  value: Array<number | string>;
  onChange: (values: Array<number | string>) => void;
  loading?: boolean;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}

export function MultiSelectCombobox({
  label,
  placeholder,
  options,
  value,
  onChange,
  loading = false,
  required = false,
  disabled = false,
  error = false,
  helperText,
}: MultiSelectComboboxProps) {
  const [open, setOpen] = useState(false);

  const selectedOptions = options.filter((opt) => value.includes(opt.id));

  const CustomPaper = ({ children, ...paperProps }: PaperProps & { children?: ReactNode }) => (
    <Paper {...paperProps}>
      {children}
      <Divider />
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ px: 1.5, py: 0.75 }}
        onMouseDown={(e) => e.preventDefault()}
      >
        <Typography variant="caption" color="text.secondary">
          {value.length} of {options.length} selected
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            onClick={() => onChange(options.map((o) => o.id))}
            disabled={options.length === 0}
          >
            Select all
          </Button>
          <Button size="small" onClick={() => onChange([])} disabled={value.length === 0}>
            Clear
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );

  return (
    <Autocomplete
      multiple
      disableCloseOnSelect
      size="small"
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      value={selectedOptions}
      loading={loading}
      disabled={disabled}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      onChange={(_, next) => onChange(next.map((item) => item.id))}
      slots={{ paper: CustomPaper }}
      renderOption={(props, option, { selected }) => {
        const { key, ...rest } = props;
        return (
          <Box component="li" key={key} {...rest}>
            <Checkbox size="small" checked={selected} sx={{ mr: 1, p: 0.25 }} />
            <Typography variant="body2">{option.label}</Typography>
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={required ? `${label} *` : label}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
        />
      )}
    />
  );
}
