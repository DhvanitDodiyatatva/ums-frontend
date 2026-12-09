"use client";

import { Autocomplete, CircularProgress, TextField } from "@mui/material";

export interface ComboboxOption {
  id: number | string;
  label: string;
}

interface AsyncComboboxProps {
  label: string;
  placeholder?: string;
  options: ComboboxOption[];
  value: number | string | null;
  onChange: (value: number | string | null) => void;
  loading?: boolean;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}

export function AsyncCombobox({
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
}: AsyncComboboxProps) {
  const selectedOption = options.find((opt) => opt.id === value) ?? null;

  return (
    <Autocomplete
      size="small"
      options={options}
      value={selectedOption}
      loading={loading}
      disabled={disabled}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      onChange={(_, next) => onChange(next ? next.id : null)}
      renderInput={(params) => (
        <TextField
          {...params}
          label={required ? `${label} *` : label}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
          slotProps={{
            input: {
              ...params.InputProps,
              endAdornment: (
                <>
                  {loading ? <CircularProgress color="inherit" size={16} /> : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
}
