import dayjs from "dayjs";
import * as XLSX from "xlsx";

export function formatDisplayDate(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("DD MMM YYYY") : value;
}

export function formatDisplayDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("DD MMM YYYY, hh:mm A") : value;
}

export interface ExportColumn<T> {
  header: string;
  accessor: (row: T) => string | number | boolean | null | undefined;
}

export function exportToExcel<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  filename: string
): void {
  const sheetRows = rows.map((row) => {
    const record: Record<string, string | number | boolean> = {};
    columns.forEach((col) => {
      const val = col.accessor(row);
      record[col.header] = val === null || val === undefined ? "" : val;
    });
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(sheetRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  XLSX.writeFile(workbook, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}
