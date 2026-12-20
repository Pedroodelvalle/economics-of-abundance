import { type Publication, publications } from "@/content/publications";
import { type Locale, term } from "./locale";
import { draftRevision, project } from "./site";

export function documentLink(key: Publication, locale: Locale) {
  const paper = publications[key];
  if (key === "study") return paper.github;
  if (key === "agency")
    return `${paper.github}/${locale === "pt" ? "choice.pt-BR.md" : "choice.md"}`;
  return `${paper.github}/${locale === "pt" ? "essay.pt-BR.md" : "essay.md"}`;
}
export function citation(key: Publication, lang: Locale, format: "text" | "bib") {
  const paper = publications[key];
  const title = paper.name[lang];
  const version = "version" in paper ? `v${paper.version}` : paper.type[lang];
  // A citation must keep pointing at the version the reader actually saw.
  const target = documentLink(key, lang).replace("/blob/main/", `/blob/${draftRevision}/`);
  const note = term("Research proposal", "Proposta de pesquisa")[lang];
  if (format === "bib")
    return [
      `@misc{${key === "agency" ? "abundance" : "delvalle"}2026${key},`,
      key === "agency" ? `  author = {{${project}}},` : "  author = {Del Valle, Pedro},",
      `  title = {{${title}}},`,
      "  year = {2026},",
      "  month = dec,",
      `  howpublished = {${project}},`,
      `  note = {${key === "study" ? note : `${paper.type[lang]}, ${version}`}},`,
      `  url = {${target}}`,
      "}",
    ].join("\n");
  if (key === "agency") return `${project} (2026). ${title} (${version}). ${target}`;
  return `Del Valle, P. (2026). ${title} (${version}). ${project}. ${target}`;
}
