import type { Dataset } from "@/content/datasets";
import type { Locale } from "./locale";

function csv(rows: string[][]) {
  const quote = (cell: string) =>
    /[",\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
  return `${rows.map((row) => row.map(quote).join(",")).join("\r\n")}\r\n`;
}

export function calculationCSV(
  calculation: NonNullable<Dataset["calculation"]>,
  lang: Locale,
) {
  const { rows, periods } = calculation;
  return csv([
    [calculation.index[lang], ...rows.map((r) => r.label[lang])],
    ...periods.map((year, i) => [year, ...rows.map((r) => String(r.values[i]))]),
  ]);
}

export function csvFor(data: Dataset, lang: Locale) {
  const header = [
    data.x[lang],
    ...data.series.map((series) => series[lang] + (data.suffix ? ` (${data.suffix})` : "")),
  ];
  const rows = data.rows.map(({ key, label, values }) => [
    data.type === "columns" || data.type === "line" ? key : label[lang],
    ...values.map(String),
  ]);
  return csv([header, ...rows]);
}
