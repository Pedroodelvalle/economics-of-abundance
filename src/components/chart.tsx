import {
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Download,
  Table2,
} from "lucide-react";
import { useId, useRef, useState } from "react";
import type { Dataset, Observation } from "@/content/datasets";
import { formatNumber, type Locale, localize, term } from "@/lib/locale";
import { publicFile } from "@/lib/paths";
import { repo } from "@/lib/site";
import { IconAction } from "./icon-action";
import { SiteLink, useLocale } from "./ui";

const colors = ["var(--data-green)", "var(--ochre)", "var(--red)"];
function value(n: number, d: Dataset, lang: Locale) {
  return formatNumber(n, lang, d.decimals) + d.suffix;
}
function detailsFor(row: Observation, data: Dataset, lang: Locale) {
  return [
    row.label[lang],
    ...data.series.map((s, i) => `${s[lang]} ${value(row.values[i] ?? 0, data, lang)}`),
  ].join(", ");
}

function DataTable({ data }: { data: Dataset }) {
  const lang = useLocale();
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: Allow keyboard users to scroll wide tables.
    <section className="table-scroll" aria-label={data.name[lang]} tabIndex={0}>
      <table>
        <caption className="sr-only">{data.legend[lang]}</caption>
        <thead>
          <tr>
            <th scope="col">{data.x[lang]}</th>
            {data.series.map((item) => (
              <th scope="col" key={item.en}>
                {item[lang]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.label[lang]}</th>
              {row.values.map((n, j) => (
                <td key={data.series[j]?.en}>{value(n, data, lang)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Horizontal({ data }: { data: Dataset }) {
  const lang = useLocale();
  const paired = data.series.length > 1;
  const color = (row: Observation, i: number) =>
    row.key === "base" ? "var(--muted)" : colors[i];
  return (
    <div className="horizontal-chart">
      {paired && (
        <div className="bar-legend">
          {data.series.map((name, i) => (
            <span key={name.en}>
              <i style={{ backgroundColor: colors[i] }} />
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
                <strong key={data.series[j]?.en} style={{ color: color(row, j) }}>
                  {paired && <span className="sr-only">{data.series[j]?.[lang]} </span>}
                  {value(n, data, lang)}
                </strong>
              ))}
            </span>
          </div>
          {row.values.map((n, i) => (
            <div className="measure-track" key={data.series[i]?.en} aria-hidden="true">
              <span
                style={{
                  width: `${(n / data.max) * 100}%`,
                  backgroundColor: color(row, i),
                }}
              />
            </div>
          ))}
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

function Intervals({ data }: { data: Dataset }) {
  const lang = useLocale();
  const from = data.min ?? 0;
  const to = data.max;
  const place = (n: number) => ((n - from) * 100) / (to - from);
  const ticks = Array.from(
    { length: (to - from) / data.step + 1 },
    (_, i) => from + i * data.step,
  );
  return (
    <div className="interval-chart">
      <p>
        {data.type === "distribution"
          ? term(
              "Median and middle 50% of responses",
              "Mediana e 50% centrais das respostas",
            )[lang]
          : term("Estimate and 95% interval", "Estimativa e intervalo de 95%")[lang]}
      </p>
      {data.rows.map((row) => {
        const [estimate, low, high] = row.values;
        if (estimate === undefined || low === undefined || high === undefined) {
          throw new Error(`Missing interval for ${row.key}`);
        }
        return (
          <div key={row.key} className="measure">
            <div className="row-caption">
              <span>{row.label[lang]}</span>
              <span>
                <strong>{value(estimate, data, lang)}</strong>
                <small>
                  {value(low, data, lang)} {term("to", "a")[lang]} {value(high, data, lang)}
                </small>
              </span>
            </div>
            <div className="interval-scale" aria-hidden="true">
              <i className="origin" style={{ left: `${place(0)}%` }} />
              <i
                className="range"
                style={{ left: `${place(low)}%`, width: `${place(high) - place(low)}%` }}
              />
              <i className="estimate" style={{ left: `${place(estimate)}%` }} />
            </div>
          </div>
        );
      })}
      <div className="interval-axis" aria-hidden="true">
        {ticks.map((n) => (
          <span key={n} style={{ left: `${place(n)}%` }}>
            {value(n, data, lang)}
          </span>
        ))}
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
  const years = Number.isFinite(range) && range > 0;
  const x = (i: number) => {
    if (!line) return ((i + 0.5) / data.rows.length) * 100;
    if (!years) return (i / last) * 100;
    return ((Number(data.rows[i]?.key) - firstDate) / range) * 100;
  };
  // Label sparse historical dates at actual distances. Other time series are regular.
  const labelled =
    data.slug === "us-employment"
      ? [0, 1, 3, 6, last]
      : Array.from({ length: Math.min(5, last + 1) }, (_, j) =>
          Math.round((last * j) / Math.min(4, last)),
        );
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
                  years
                    ? term("Previous year in the series", "Ano anterior da série")[lang]
                    : term("Previous period", "Período anterior")[lang]
                }
                disabled={active === 0}
                onClick={() => setSelection(active - 1)}
              >
                <ChevronLeft size={18} strokeWidth={1.6} />
              </button>
              <b>{row.label[lang]}</b>
              <button
                type="button"
                aria-label={
                  years
                    ? term("Next year in the series", "Próximo ano da série")[lang]
                    : term("Next period", "Próximo período")[lang]
                }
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
          const pointLabel = item.label[lang].replace(/ (20\d\d)$/, "\n$1");
          return (
            <div key={item.key}>
              <button
                type="button"
                className="hit-target"
                tabIndex={active === i ? 0 : -1}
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
              {(!line || labelled.includes(i)) && (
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
  const legend = data.legend[lang];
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
      ) : data.type === "interval" || data.type === "distribution" ? (
        <Intervals data={data} />
      ) : data.type === "bars" ? (
        <Horizontal data={data} />
      ) : (
        <Vertical data={data} />
      )}
      <figcaption>
        {context === "indicator" ? (
          <IconAction
            href={`${repo}/blob/main/research/${data.audit}`}
            label={term("Sources and tests on GitHub", "Fontes e testes no GitHub")[lang]}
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
