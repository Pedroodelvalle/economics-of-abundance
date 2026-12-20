import { ArrowLeft, ArrowRight, ChevronDown, Download, Plus } from "lucide-react";
import { useState } from "react";
import { type Dataset, datasetBySlug, datasets, indicatorGroups } from "@/content/datasets";
import { publications } from "@/content/publications";
import { type Source, sources } from "@/content/sources";
import { formatNumber, localize, term } from "@/lib/locale";
import { publicFile } from "@/lib/paths";
import { revealReading, revealSection } from "@/lib/reveal";
import { newIssue } from "@/lib/site";
import { Chart, Horizontal } from "./chart";
import { IconAction } from "./icon-action";
import { PageHeading, SectionLabel, SiteLink, TextLink, useLocale } from "./ui";
import { ViewingComparison } from "./viewing-comparison";

const name = term("Data", "Dados");
export function ObservatoryFeature() {
  const lang = useLocale();
  const data = datasetBySlug("shopping-permission");
  if (!data) throw new Error("Missing featured indicator");
  return (
    <section className="section wrap data-feature" ref={revealSection}>
      <div>
        <SectionLabel>{name[lang]}</SectionLabel>
        <h2>{data.name[lang]}</h2>
        <p className="pub-lead">
          {
            term(
              "In September 2026, Morning Consult asked 2,252 US adults which parts of shopping they’d feel comfortable handing over to AI.",
              "Em setembro de 2026, a Morning Consult perguntou a 2.252 adultos nos EUA quais etapas de uma compra eles se sentiriam à vontade pra deixar por conta da IA.",
            )[lang]
          }
        </p>
      </div>
      <figure className="chart">
        <figcaption>
          <SiteLink href={`/data/${data.slug}`} arrow>
            {data.legend[lang]}
          </SiteLink>
        </figcaption>
        <Horizontal data={data} />
      </figure>
      <TextLink href={publications.agency.path}>
        {term("Read the note", "Quem decide o que a gente compra?")[lang]}
      </TextLink>
    </section>
  );
}

export function SuggestIndicator() {
  const lang = useLocale();
  const url = newIssue(
    term("Indicator proposal", "Proposta de indicador")[lang],
    term(
      "What should we measure and why?\n\nPublic data source, period, geography and units\n\nProposed calculation and limitations\n\nRelevant interests and preferred credit",
      "O que vale a pena medir? Por quê?\n\nLink público, período, lugar e unidade de medida\n\nComo fazer a conta e o que ela deixa de fora\n\nSe houver algum interesse no assunto, conte aqui. Como você quer receber o crédito?",
    )[lang],
  );
  return (
    <IconAction
      href={url}
      label={term("Suggest an indicator", "Sugerir um indicador")[lang]}
    >
      <Plus aria-hidden="true" />
    </IconAction>
  );
}

export function SourceList({ ids }: { ids: readonly Source[] }) {
  const lang = useLocale();
  return (
    <ul className="sources-list">
      {ids.map((key) => (
        <li key={key}>
          {sources[key].url.startsWith("https://github.com/") ? (
            <div className="source-record">
              <span>{sources[key].title[lang]}</span>
              <IconAction href={sources[key].url} label={sources[key].title[lang]} />
            </div>
          ) : (
            <SiteLink href={sources[key].url} arrow>
              {sources[key].title[lang]}
            </SiteLink>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Observatory() {
  const locale = useLocale();
  const [slug, setSlug] = useState("world-employment");
  const current = datasetBySlug(slug);
  if (!current) return null;
  return (
    <>
      <PageHeading
        title={name[locale]}
        subtitle={
          term(
            "Follow a number back to its source. Check our math. Tell us what we missed.",
            "De onde veio cada número, como fizemos a conta e o que ela deixa de fora.",
          )[locale]
        }
      />
      <section className="section wrap observatory">
        <div className="data-explorer">
          <div className="indicator-picker">
            <SectionLabel>{term("Indicators", "Indicadores")[locale]}</SectionLabel>
            <SuggestIndicator />
            <div className="indicator-list">
              {indicatorGroups.map(({ name, items }) => (
                <details
                  key={name.en}
                  name="indicators"
                  open={items.some((item) => item.slug === slug)}
                >
                  <summary>
                    {name[locale]}
                    <ChevronDown aria-hidden="true" size={16} strokeWidth={1.5} />
                  </summary>
                  {items.map((item) => (
                    <button
                      type="button"
                      key={item.slug}
                      data-indicator={item.slug}
                      aria-pressed={slug === item.slug}
                      onClick={() => setSlug(item.slug)}
                    >
                      <span>{item.topic[locale]}</span>
                      {slug === item.slug && (
                        <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </details>
              ))}
            </div>
            <select
              aria-label={term("Select an indicator", "Escolha o que quer ver")[locale]}
              value={slug}
              onChange={(e) => setSlug(e.currentTarget.value)}
            >
              {indicatorGroups.map(({ name, items }) => (
                <optgroup key={name.en} label={name[locale]}>
                  {items.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.topic[locale]}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="chart-wrap">
            <Chart key={current.slug} data={current} context="explorer" />
            <p>{current.description[locale]}</p>
          </div>
        </div>
      </section>
      <noscript>
        <section className="wrap section data-index">
          <h2>{term("All indicators", "Todos os indicadores")[locale]}</h2>
          {datasets.map((item) => (
            <SiteLink key={item.slug} href={`/data/${item.slug}`}>
              <h3>{item.name[locale]}</h3>
              <span>{item.question[locale]}</span>
              <small>{item.period[locale]}</small>
              <ArrowRight strokeWidth={1.5} size={22} aria-hidden="true" />
            </SiteLink>
          ))}
        </section>
      </noscript>
    </>
  );
}

function Calculation({ data }: { data: Dataset }) {
  const lang = useLocale();
  const calc = data.calculation;
  if (!calc) return null;
  return (
    <details className="calculation">
      <summary>{calc.title[lang]}</summary>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: Allow keyboard scrolling inside wide calculations. */}
      <section className="table-scroll" aria-label={calc.title[lang]} tabIndex={0}>
        <table>
          <caption className="sr-only">{calc.title[lang]}</caption>
          <thead>
            <tr>
              <th scope="col">{term("Measure", "Medida")[lang]}</th>
              {calc.periods.map((year) => (
                <th key={year} scope="col">
                  {year}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {calc.rows.map((row) => (
              <tr key={row.label.en}>
                <th scope="row">{row.label[lang]}</th>
                {row.values.map((v, i) => (
                  <td key={calc.periods[i]}>{formatNumber(v, lang, 4)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p>{calc.note[lang]}</p>
      <a
        className="text-link with-arrow"
        download={`${data.slug}-inputs.${lang}.csv`}
        href={publicFile(localize(`/data/${data.slug}-inputs.csv`, lang))}
      >
        <Download size={15} aria-hidden="true" />
        {term("Download calculation inputs", "Baixar os dados usados na conta")[lang]} (CSV)
      </a>
    </details>
  );
}

export function Indicator({ data }: { data: Dataset }) {
  const locale = useLocale();
  return (
    <article className="indicator wrap">
      <header>
        <SiteLink className="eyebrow back-link" href="/data">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          {name[locale]}
        </SiteLink>
        <h1>{data.name[locale]}</h1>
        <p className="lead">{data.description[locale]}</p>
      </header>
      <Chart data={data} key={`chart-${data.slug}`} context="indicator" />
      <div className="notes" key={`notes-${data.slug}`} ref={revealReading}>
        {data.slug === "netflix-attention" && <ViewingComparison />}
        <section>
          <h2>{term("Methodology", "Como chegamos ao resultado")[locale]}</h2>
          <div>
            <p>{data.method[locale]}</p>
            <Calculation data={data} />
          </div>
        </section>
        <section>
          <h2>{term("Limitations", "O que os dados não mostram")[locale]}</h2>
          <p>{data.limitations[locale]}</p>
        </section>
        <section>
          <h2>{term("Sources", "Fontes")[locale]}</h2>
          <SourceList ids={data.sources} />
        </section>
      </div>
    </article>
  );
}
