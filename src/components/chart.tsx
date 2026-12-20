import {
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Download,
  Table2,
} from "lucide-react";
import { useId, useRef, useState } from "react";
import type { Dataset, Observation } from "@/content/datasets";
import { chartNames } from "@/lib/data";
import { publicFile } from "@/lib/paths";
import { formatNumber, type Locale, language, localize, term } from "@/lib/locale";
import { repo } from "@/lib/site";
import { IconAction } from "./icon-action";
import { SiteLink, useLocale } from "./ui";

const colors = ["var(--data-green)", "var(--ochre)", "var(--red)"];
function value(n: number, d: Dataset, lang: Locale) {
  return formatNumber(n, lang) + d.suffix;
}
function detailsFor(row: Observation, data: Dataset, lang: Locale) {
  return [
    row.label[lang],
    ...data.series.map((s, i) => `${s[lang]} ${value(row.values[i] ?? 0, data, lang)}`),
  ].join(", ");
}

function DataTable({ data }: { data: Dataset }) {
  const lang = useLocale();
  const comparison = !!data.rows[0]?.comparison;
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: Allow keyboard users to scroll wide tables on small screens.
    <section className="table-scroll" aria-label={data.name[lang]} tabIndex={0}>
      <table>
        <caption className="sr-only">{data.name[lang]}</caption>
        <thead>
          <tr>
            <th scope="col">{data.x[lang]}</th>
            {comparison && (
              <>
                <th scope="col">{term("From", "De")[lang]}</th>
                <th scope="col">{term("To", "Para")[lang]}</th>
              </>
            )}
            {data.series.map((item) => (
              <th scope="col" key={item.en}>
                {item[lang]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => {
            const c = row.comparison;
            return (
              <tr key={row.key}>
                <th scope="row">
                  {row.label[lang]}
                  {c && (
                    <small>
                      {c.unit[lang]} · {c.note[lang]}
                    </small>
                  )}
                </th>
                {c && (
                  <>
                    <td>
                      {formatNumber(c.start, lang)}
                      <small>{c.from}</small>
                    </td>
                    <td>
                      {formatNumber(c.end, lang)}
                      <small>{c.to}</small>
                    </td>
                  </>
                )}
                {row.values.map((n, j) => (
                  <td key={data.series[j]?.en}>
                    {row.key === "catalogue" && "≈ "}
                    {value(n, data, lang)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function periodLabel(date: string, lang: Locale) {
  if (!date.includes("-")) return date;
  return new Intl.DateTimeFormat(language[lang], {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}-01T00:00:00Z`));
}

function comparisonLabel(row: Observation, lang: Locale) {
  if (!row.comparison) return null;
  const { start, end, from, to } = row.comparison;
  const unit = row.key === "consumption" ? " h" : term("m", " mi")[lang];
  const approximate = row.key === "catalogue";
  const before = `${formatNumber(start, lang)}${unit}${approximate ? "+" : ""}`;
  const after = `${approximate ? "≈ " : ""}${formatNumber(end, lang)}${unit}`;
  return `${before} (${periodLabel(from, lang)}) → ${after} (${periodLabel(to, lang)})`;
}

export function Horizontal({ data }: { data: Dataset }) {
  const lang = useLocale();
  const stacked = data.type === "stacked";
  const color = (key: string, index: number) =>
    (stacked && index === 0) || key === "consumption" || key === "persistent"
      ? colors[2]
      : colors[0];
  return (
    <div className="horizontal-chart">
      {stacked && (
        <div className="bar-legend">
          {data.series.map((name, i) => (
            <span key={name.en}>
              <i style={{ backgroundColor: i === 0 ? colors[2] : colors[0] }} />
              {name[lang]}
            </span>
          ))}
        </div>
      )}
      {data.rows.map((row) => (
        <div className="measure" key={row.key}>
          <div className="row-caption">
            <span>{row.label[lang]}</span>
            <span>
              {row.values.map((n, j) => (
                <strong key={data.series[j]?.en} style={{ color: color(row.key, j) }}>
                  {row.key === "catalogue" && "≈ "}
                  {value(n, data, lang)}
                </strong>
              ))}
            </span>
          </div>
          <div className="measure-track" aria-hidden="true">
            {row.values.map((n, i) => (
              <span
                key={data.series[i]?.en}
                style={{
                  width: `${(n / data.max) * 100}%`,
                  backgroundColor: color(row.key, i),
                }}
              />
            ))}
            {data.suffix === "×" && <i />}
          </div>
          {row.comparison && <p>{comparisonLabel(row, lang)}</p>}
        </div>
      ))}
      <div className="axis-horizontal" aria-hidden="true">
        {Array.from({ length: data.max / data.step + 1 }, (_, n) => n * data.step).map(
          (n) => (
            <span key={n}>{value(n, data, lang)}</span>
          ),
        )}
      </div>
    </div>
  );
}

function Vertical({ data }: { data: Dataset }) {
  const lang = useLocale();
  const [selection, setSelection] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const line = data.type === "line";
  const last = data.rows.length - 1;
  const active = selection ?? last;
  const row = data.rows[active];
  const firstDate = Number(data.rows[0]?.key);
  const range = Number(data.rows[last]?.key) - firstDate;
  const x = (i: number) =>
    line
      ? ((Number(data.rows[i]?.key) - firstDate) / range) * 100
      : ((i + 0.5) / data.rows.length) * 100;
  const y = (n: number) => (n / data.max) * 100;
  const ticks = Array.from({ length: data.max / data.step + 1 }, (_, i) => data.step * i);
  return (
    <div className="vertical-chart">
      {row && (
        <div className="chart-readout" aria-live="polite" aria-atomic="true">
          {line ? (
            <div className="date-control">
              <button
                type="button"
                aria-label={
                  term("Previous year in the series", "Ano anterior da série")[lang]
                }
                disabled={active === 0}
                onClick={() => setSelection(active - 1)}
              >
                <ChevronLeft size={18} strokeWidth={1.6} />
              </button>
              <b>{row.label[lang]}</b>
              <button
                type="button"
                aria-label={term("Next year in the series", "Próximo ano da série")[lang]}
                disabled={active === last}
                onClick={() => setSelection(active + 1)}
              >
                <ChevronRight size={18} strokeWidth={1.6} />
              </button>
            </div>
          ) : (
            <b>{row.label[lang]}</b>
          )}
          {data.series.map((s, j) => (
            <span key={s.en}>
              <i style={{ backgroundColor: colors[j] }} />
              {s[lang]} <strong>{value(row.values[j] ?? 0, data, lang)}</strong>
            </span>
          ))}
        </div>
      )}
      <div className="plot">
        {ticks.map((tick) => (
          <div
            aria-hidden="true"
            key={tick}
            className="grid-rule"
            style={{ bottom: `${y(tick)}%` }}
          >
            <span>{value(tick, data, lang)}</span>
          </div>
        ))}
        {line && (
          <svg
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="series-lines"
          >
            {data.series.map((s, j) => (
              <polyline
                key={s.en}
                fill="none"
                stroke={colors[j]}
                strokeWidth="2.6"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={data.rows
                  .map((item, i) => `${x(i) * 10},${300 - y(item.values[j] ?? 0) * 3}`)
                  .join(" ")}
              />
            ))}
          </svg>
        )}
        {data.rows.map((item, i) => {
          const center = x(i);
          const start = i === 0 ? 0 : (center + x(i - 1)) / 2;
          const end = i === last ? 100 : (center + x(i + 1)) / 2;
          const pointLabel =
            data.slug === "erdos-problems"
              ? item.label[lang].replace(/,? (20\d\d)$/, "\n$1")
              : item.label[lang];
          return (
            <div key={item.key}>
              <button
                type="button"
                className="hit-target"
                ref={(node) => {
                  buttons.current[i] = node;
                }}
                aria-label={detailsFor(item, data, lang)}
                aria-pressed={active === i}
                style={{ left: `${start}%`, width: `${end - start}%` }}
                onKeyDown={(e) => {
                  const target = {
                    ArrowLeft: i - 1,
                    ArrowRight: i + 1,
                    Home: 0,
                    End: last,
                  }[e.key];
                  if (typeof target !== "number") return;
                  e.preventDefault();
                  buttons.current[target]?.focus({ preventScroll: true });
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setSelection(i);
                }}
                onFocus={() => setSelection(i)}
                onClick={() => setSelection(i)}
              />
              {line && (
                <span
                  aria-hidden="true"
                  className={active === i ? "plot-guide selected" : "plot-guide"}
                  style={{ left: `${center}%` }}
                >
                  {item.values.map((n, j) => (
                    <i
                      key={data.series[j]?.en}
                      style={{ bottom: `${y(n)}%`, backgroundColor: colors[j] }}
                    />
                  ))}
                </span>
              )}
              {!line && (
                <div
                  aria-hidden="true"
                  className={active === i ? "column selected" : "column"}
                  style={{
                    left: `${center}%`,
                    width: `${61 / data.rows.length}%`,
                    height: `${y(item.values[0] ?? 0)}%`,
                  }}
                >
                  <strong>{value(item.values[0] ?? 0, data, lang)}</strong>
                </div>
              )}
              {(!line || [0, 1, 3, 6, last].includes(i)) && (
                <span
                  className="axis-label"
                  style={{ left: `${center}%` }}
                  aria-hidden="true"
                >
                  {pointLabel}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Chart({
  data,
  context,
}: {
  data: Dataset;
  context: "article" | "explorer" | "indicator";
}) {
  const lang = useLocale();
  const [table, setTable] = useState(false);
  const id = useId();
  const legend =
    data.type === "line" || data.type === "stacked"
      ? chartNames[data.type][lang]
      : data.series[0]?.[lang];
  const embedded = context === "article";
  const Heading = embedded ? "h3" : "h2";
  const title = context === "indicator" ? legend : data.name[lang];
  return (
    <figure aria-labelledby={id} className="chart">
      <div className="chart-heading">
        <div>
          <Heading id={id}>{title}</Heading>
          <p>
            {context !== "indicator" && <>{legend} · </>}
            {data.period[lang]}
          </p>
        </div>
        {!embedded && (
          <div className="toggle-group">
            <button type="button" onClick={() => setTable(false)} aria-pressed={!table}>
              <ChartNoAxesCombined aria-hidden="true" size={15} />
              {term("Chart", "Gráfico")[lang]}
            </button>
            <button type="button" onClick={() => setTable(true)} aria-pressed={table}>
              <Table2 aria-hidden="true" size={15} />
              {term("Table", "Tabela")[lang]}
            </button>
          </div>
        )}
      </div>
      {table ? (
        <DataTable data={data} />
      ) : data.type === "bars" || data.type === "stacked" ? (
        <Horizontal data={data} />
      ) : (
        <Vertical data={data} />
      )}
      <figcaption>
        {context === "indicator" ? (
          <IconAction
            href={`${repo}/blob/main/figures/${data.original}.png`}
            label={term("Original chart on GitHub", "Gráfico original no GitHub")[lang]}
          />
        ) : (
          <SiteLink href={`/data/${data.slug}`} arrow>
            {embedded
              ? term("Data and sources", "Dados e fontes")[lang]
              : term("Sources and methods", "Fontes e métodos")[lang]}
          </SiteLink>
        )}
        {!embedded && (
          <a
            download={`${data.slug}.${lang}.csv`}
            href={publicFile(localize(`/data/${data.slug}.csv`, lang))}
          >
            <Download size={16} aria-hidden="true" />
            {term("Download CSV", "Baixar CSV")[lang]}
          </a>
        )}
      </figcaption>
    </figure>
  );
}
