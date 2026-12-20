import { ArrowRight, ArrowUp, Printer, TableOfContents } from "lucide-react";
import type { Token, Tokens } from "marked";
import { Fragment, type ReactNode } from "react";
import { decisionStudies } from "@/content/agency";
import essayEN from "@/content/archive/essay.md?article";
import essayPT from "@/content/article.pt-BR.md?article";
import { datasetBySlug, datasets } from "@/content/datasets";
import { type Publication, publicationHeading, publications } from "@/content/publications";
import { type Art, art, captions } from "@/lib/art";
import { documentLink } from "@/lib/citation";
import { type Locale, term } from "@/lib/locale";
import { bindMenus } from "@/lib/menus";
import { revealReading } from "@/lib/reveal";
import { author, date, project } from "@/lib/site";
import draftEN from "../../essay.md?article";
import draftPT from "../../essay.pt-BR.md?article";
import agencyEN from "../../research/agency/choice.md?article";
import agencyPT from "../../research/agency/choice.pt-BR.md?article";
import { Chart } from "./chart";
import { Cite } from "./cite";
import {
  AgencyNotes,
  disclosure,
  Endnotes,
  limitations,
  methodology,
  references,
} from "./endnotes";
import { IconAction } from "./icon-action";
import { Study } from "./study";
import { ArticleArt, SectionLabel, SiteLink, useLocale } from "./ui";

const content = {
  agency: { en: agencyEN, pt: agencyPT },
  essay: { en: essayEN, pt: essayPT },
  manuscript: { en: draftEN, pt: draftPT },
};
const sectionIds = {
  agency: [
    "permission",
    "agreement",
    "relationships",
    "demand",
    "control",
    "forecasts",
    "test",
  ],
  essay: ["work", "computing", "discovery", "choice", "abundance", "investment"],
  manuscript: [
    "abstract",
    "problem",
    "work",
    "value",
    "computing",
    "discovery",
    "choice",
    "gains",
    "challenge",
    "conclusion",
  ],
};

function decisionSource(href: string) {
  return decisionStudies.find((d) => href === `../${d.audit}`);
}

function internalHref(href: string) {
  const data = decisionSource(href);
  if (data) return `/data/${data.slug}`;
  if (href === "research/forecasts/README.md") return "/questions#forecasts";
  if (/^research\/agency\/choice(?:\.pt-BR)?\.md$/.test(href))
    return publications.agency.path;
  const series = datasets.find((d) => href === `research/${d.audit}`);
  if (series) return `/data/${series.slug}`;
  if (href.startsWith("https://") && !href.startsWith("https://github.com/")) return href;
  if (href.startsWith("references.md#")) return `#ref-${href.split("#")[1]}`;
  if (href === "references.md") return "#references";
  if (href === "hypotheses.md") return "/questions";
  if (href === "README.md#author-disclosure") return "#disclosure";
  throw new Error(`Unexpected manuscript link ${href}`);
}

function inline(tokens: Token[]): ReactNode {
  return tokens.map((token) => {
    switch (token.type) {
      case "strong":
        return <strong key={token.raw}>{inline(token.tokens ?? [])}</strong>;
      case "em":
        return <em key={token.raw}>{inline(token.tokens ?? [])}</em>;
      case "text":
        return token.text;
      case "link":
        return (
          <SiteLink key={token.raw} href={internalHref(token.href)}>
            {inline(token.tokens ?? [])}
          </SiteLink>
        );
      default:
        throw new Error(`Unsupported inline token ${token.type}`);
    }
  });
}

function ArticleChart({ slug }: { slug: string }) {
  const data = datasetBySlug(slug);
  if (!data) throw new Error(`Unknown dataset ${slug}`);
  return (
    <div className="article-chart">
      <Chart data={data} context="article" />
    </div>
  );
}

function ReadingNote({ text, slug, lang }: { text: string; slug: string; lang: Locale }) {
  return (
    <p className="reading-note">
      <strong>{term("Source note", "Nota sobre a fonte")[lang]}.</strong> {text}{" "}
      <SiteLink href={`/data/${slug}`} arrow>
        {term("Details", "Detalhes")[lang]}
      </SiteLink>
    </p>
  );
}

function viewingNote(lang: Locale) {
  return (
    <ReadingNote
      lang={lang}
      slug="youtube-attention"
      text={
        term(
          "December dates the catalogue count. We couldn’t verify the period for the viewing share.",
          "Dezembro é a data da contagem de vídeos. Não conseguimos confirmar o período da audiência.",
        )[lang]
      }
    />
  );
}

// Place notes by the relevant paragraph in each language. The original citation stays fixed.
function essayInsert(text: string, lang: Locale) {
  if (/^(As an entrepreneur, I started|Como empreendedor, fiquei)/.test(text))
    return <ArticleArt name="cover" alt={captions.cover[lang]} />;
  if (text.startsWith("Passei um bom tempo olhando"))
    return <ArticleChart slug="us-employment" />;
  if (/^(Four years later|A receita foi 28)/.test(text))
    return <ArticleChart slug="nvidia-data-centers" />;
  if (/^(By June 2026|Em 18 deles)/.test(text))
    return (
      <ReadingNote
        lang={lang}
        slug="erdos-problems"
        text={
          term(
            "We couldn’t confirm the number of solutions attributable to AI.",
            "Não conseguimos confirmar quantas soluções podem ser atribuídas à IA.",
          )[lang]
        }
      />
    );
  if (/^(In December 2026|Ao dar ao mesmo)/.test(text))
    return (
      <ReadingNote
        lang={lang}
        slug="astra-mathematics"
        text={
          term(
            "These scores come from an internal test. The individual results are unavailable.",
            "As notas vêm de um teste interno. Os resultados individuais não estão disponíveis.",
          )[lang]
        }
      />
    );
  if (/^(According to Thiel|Segundo Thiel)/.test(text))
    return (
      <ArticleArt
        name="conversation"
        alt={
          term(
            "An imagined conversation between Elon Musk and Demis Hassabis.",
            "Uma conversa imaginada entre Elon Musk e Demis Hassabis.",
          )[lang]
        }
      >
        {
          term(
            "An imagined scene. The dialogue is paraphrased and the date remains unverified.",
            "Ilustração inspirada no relato. A fala foi recontada com outras palavras e a data ainda precisa ser confirmada.",
          )[lang]
        }
      </ArticleArt>
    );
  if (/^(Total consumption nearly|Quase todo esse crescimento)/.test(text))
    return (
      <>
        <p className="reading-note">
          {
            term(
              "The two catalogue counts use different definitions. We could verify playback per active account for seven years.",
              "As duas contagens de catálogo usam definições diferentes. Conseguimos conferir o tempo de reprodução por conta ativa em sete anos.",
            )[lang]
          }
        </p>
        <ArticleChart slug="spotify-supply" />
      </>
    );
  if (/^(I also looked at YouTube|Segundo a Omdia)/.test(text)) return viewingNote(lang);
  return null;
}

function renderParagraph(token: Tokens.Paragraph, essay: boolean, lang: Locale) {
  const image = token.tokens[0];
  if (image?.type === "link" && token.tokens.length === 1) {
    const data = decisionSource(image.href);
    if (data) return <ArticleChart slug={data.slug} />;
  }
  if (image?.type === "image") {
    if (image.href === "../../src/assets/records.webp")
      return <ArticleArt name="records" alt={image.text} />;
    const name = image.href.slice("figures/".length, -4);
    if (name === "cover") return null;
    if (essay && name === "history")
      return (
        <ArticleArt name="history" alt={image.text}>
          <a href="#limitations">
            {
              term(
                "We’re still checking a few historical details.",
                "Ainda estamos conferindo alguns detalhes históricos.",
              )[lang]
            }
          </a>
        </ArticleArt>
      );
    if (name === "02-us-employment") return <ArticleChart slug="us-employment" />;
    if (!Object.hasOwn(art, name)) throw new Error(`Unknown illustration ${image.href}`);
    return <ArticleArt name={name as Art} alt={image.text} />;
  }
  if (token.text === "S = D / (P + D)")
    return (
      <p className="formula">
        <i>S</i> ={" "}
        <span>
          <i>D</i>
          <i>P + D</i>
        </span>
      </p>
    );
  if (token.text === "Peter Thiel, Elon Musk e Demis Hassabis")
    return <h3>{token.text}</h3>;
  const extra = essay
    ? essayInsert(token.text, lang)
    : /^(Omdia estimates|A Omdia estima)/.test(token.text) && viewingNote(lang);
  const before = token.text.startsWith("Passei um bom tempo olhando");
  return (
    <>
      {before && extra}
      <p>{inline(token.tokens ?? [])}</p>
      {!before && extra}
    </>
  );
}

function renderTable(token: Tokens.Table) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: Allow keyboard users to scroll wide tables on small screens.
    <section className="table-scroll" aria-label={token.header[0]?.text} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {token.header.map((cell) => (
              <th scope="col" key={cell.text}>
                {cell.text}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {token.rows.map((row) => (
            <tr key={row[0]?.text}>
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={token.header[i]?.text} scope="row">
                    {cell.text}
                  </th>
                ) : (
                  <td key={token.header[i]?.text}>{cell.text}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function manuscript(paper: keyof typeof content, lang: Locale) {
  const blocks = content[paper][lang];
  const sections: { id: string; title: string }[] = [];
  let heading = 0;
  const body = blocks.map((block) => {
    if (block.type === "space") return null;
    const key = block.raw;
    switch (block.type) {
      case "heading": {
        const title = String(block.text);
        if (block.depth === 3 && paper === "essay") return <h3 key={title}>{title}</h3>;
        const id = sectionIds[paper][heading++];
        if (!id) throw new Error(`Missing section identifier for ${title}`);
        if (block.depth === 2) sections.push({ id, title });
        const Heading = block.depth === 2 ? "h2" : "h3";
        return (
          <Heading key={id} id={id}>
            {title}
          </Heading>
        );
      }
      case "paragraph":
        return (
          <Fragment key={key}>
            {renderParagraph(block as Tokens.Paragraph, paper === "essay", lang)}
          </Fragment>
        );
      case "table":
        return <Fragment key={key}>{renderTable(block as Tokens.Table)}</Fragment>;
      case "hr":
        return <hr key={key} />;
      default:
        throw new Error(`Unsupported manuscript block ${block.type}`);
    }
  });
  if (heading !== sectionIds[paper].length) throw new Error(`Missing sections in ${paper}`);
  if (paper === "agency") {
    sections.push(
      { id: "methodology", title: methodology[lang] },
      { id: "references", title: references[lang] },
      { id: "disclosure", title: disclosure[lang] },
    );
    return { sections, body };
  }
  sections.push(
    { id: "methodology", title: methodology[lang] },
    { id: "limitations", title: limitations[lang] },
    { id: "references", title: references[lang] },
    { id: "disclosure", title: disclosure[lang] },
  );
  return { sections, body };
}

function ArticleHeader({ paper, contents }: { paper: Publication; contents?: ReactNode }) {
  const lang = useLocale();
  const doc = publications[paper];
  return (
    <header className="article-heading wrap" id="top">
      <div className="article-title">
        <p className="eyebrow pub-type">
          <span>{doc.type[lang]}</span>
          {paper === "essay" && lang === "pt" && " · Texto revisto"}
          {"version" in doc ? (
            <> · v{doc.version}</>
          ) : (
            <> · {term("Open for contributions", "Aberto a contribuições")[lang]}</>
          )}
        </p>
        <h1>{publicationHeading(doc.name[lang])}</h1>
        {paper !== "essay" && <p className="lead">{doc.description[lang]}</p>}
      </div>
      <div className="article-meta">
        <div className="article-credit">
          {paper === "agency" ? (
            <SiteLink href="/about">{project}</SiteLink>
          ) : (
            <SiteLink href="/contributors">{author}</SiteLink>
          )}{" "}
          · {date[lang]}
        </div>
        <div className="article-tools" ref={bindMenus}>
          {contents && (
            <details className="article-contents">
              <summary
                className="icon-action"
                aria-label={term("Contents", "Sumário")[lang]}
              >
                <TableOfContents aria-hidden="true" />
              </summary>
              <nav
                className="dropdown-panel"
                aria-label={term("Contents", "Sumário")[lang]}
              >
                {contents}
              </nav>
            </details>
          )}
          <Cite paper={paper} />
          <IconAction
            label={term("Print", "Imprimir")[lang]}
            onClick={() => window.print()}
          >
            <Printer aria-hidden="true" />
          </IconAction>
          <IconAction
            href={documentLink(paper, lang)}
            label={term("View on GitHub", "Ver no GitHub")[lang]}
          />
        </div>
      </div>
    </header>
  );
}
export function Article({ paper }: { paper: Publication }) {
  const lang = useLocale();
  const content = paper === "study" ? null : manuscript(paper, lang);
  const contents = content?.sections.map(({ id, title }) => (
    <a key={id} href={`#${id}`}>
      {title}
    </a>
  ));
  const related = paper === "essay" ? publications.manuscript : publications.essay;
  return (
    <article className="article" ref={revealReading}>
      <ArticleHeader paper={paper} contents={contents} />
      {content ? (
        <div className="reading wrap">
          <div className="prose">{content.body}</div>
          {paper === "agency" ? <AgencyNotes /> : <Endnotes essay={paper === "essay"} />}
        </div>
      ) : (
        <Study />
      )}
      <section className="next-reading wrap section">
        <IconAction
          href="#top"
          className="back-top"
          label={term("Back to top", "Voltar ao topo")[lang]}
        >
          <ArrowUp aria-hidden="true" />
        </IconAction>
        <SectionLabel>{term("Further reading", "Continue lendo")[lang]}</SectionLabel>
        <h2>
          <SiteLink href={related.path}>
            {publicationHeading(related.name[lang])}
            <ArrowRight size={28} strokeWidth={1.5} aria-hidden="true" />
          </SiteLink>
        </h2>
      </section>
    </article>
  );
}
