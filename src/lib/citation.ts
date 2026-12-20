import { type Publication, publications } from "@/content/publications";
import { type Locale, term } from "./locale";
import { draftRevision, project } from "./site";

export function documentLink(key: Publication, locale: Locale) {
  const paper = publications[key];
  if (key === "study") return paper.github;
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
      `@misc{delvalle2026${key},`,
      "  author = {Del Valle, Pedro},",
      `  title = {{${title}}},`,
      "  year = {2026},",
      "  month = dec,",
      `  howpublished = {${project}},`,
      `  note = {${key === "study" ? note : `${paper.type[lang]}, ${version}`}},`,
      `  url = {${target}}`,
      "}",
    ].join("\n");
  return `Del Valle, P. (2026). ${title} (${version}). ${project}. ${target}`;
}
