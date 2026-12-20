import type { Dataset } from "@/content/datasets";
import { type Locale, term } from "./locale";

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
    [term("Year", "Ano")[lang], ...rows.map((r) => r.label[lang])],
    ...periods.map((year, i) => [year, ...rows.map((r) => String(r.values[i]))]),
  ]);
}

export function csvFor(data: Dataset, lang: Locale) {
  const isComparison = !!data.rows[0]?.comparison;
  const header = [
    data.x[lang],
    ...data.series.map((series) => series[lang] + (data.suffix ? ` (${data.suffix})` : "")),
  ];
  if (isComparison)
    header.push(
      ...(lang === "en"
        ? ["From", "Start", "To", "End", "Unit", "Note"]
        : ["De", "Início", "Até", "Fim", "Unidade", "Nota"]),
    );
  const rows = data.rows.map(({ key, label, values, comparison }) => {
    const item = [
      data.type === "columns" || data.type === "line" ? key : label[lang],
      ...values.map((n) => String(Number(n.toFixed(6)))),
    ];
    if (comparison)
      item.push(
        comparison.from,
        String(comparison.start),
        comparison.to,
        String(comparison.end),
        comparison.unit[lang],
        comparison.note[lang],
      );
    return item;
  });
  return csv([header, ...rows]);
}

export const chartNames = {
  line: term(
    "Share of US employment by sector",
    "Participação de cada setor no emprego dos EUA",
  ),
  stacked: term(
    "Videos and watch time on YouTube",
    "Vídeos e tempo de exibição no YouTube",
  ),
};
