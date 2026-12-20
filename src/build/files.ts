import { datasets } from "@/content/datasets";
import { publications } from "@/content/publications";
import { calculationCSV, csvFor } from "@/lib/data";
import { type Locale, language, locales, localize } from "@/lib/locale";
import { pages } from "@/lib/metadata";
import { pageUrl } from "@/lib/paths";
import { mission, project } from "@/lib/site";

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
function sitemap(origin: string) {
  const nodes = pages.flatMap(({ path }) => {
    const alternates = [
      ...locales.map(
        (lang) =>
          `<xhtml:link rel="alternate" hreflang="${language[lang]}" href="${pageUrl(origin, localize(path, lang))}"/>`,
      ),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(origin, path)}"/>`,
    ].join("");
    return locales.map(
      (lang) =>
        `<url><loc>${pageUrl(origin, localize(path, lang))}</loc>${alternates}</url>`,
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${nodes.join("\n")}
</urlset>`;
}

export function feed(origin: string, lang: Locale) {
  const link = (path: string) => pageUrl(origin, localize(path, lang));
  const entries = [
    publications.agency,
    publications.study,
    publications.manuscript,
    publications.essay,
    ...datasets.map(({ name, description, slug }) => ({
      name,
      description,
      path: `/data/${slug}`,
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${project}</title>
<link>${link("/")}</link>
<language>${language[lang]}</language>
<description>${escapeHtml(mission[lang])}</description>
<atom:link href="${origin}${localize("/feed.xml", lang)}" rel="self" type="application/rss+xml"/>
${entries.map(({ name, path, description }) => `<item><title>${escapeHtml(name[lang])}</title><link>${link(path)}</link><guid>${link(path)}</guid><description>${escapeHtml(description[lang])}</description></item>`).join("\n")}
</channel></rss>`;
}

export function staticFiles(origin = import.meta.env.VITE_SITE_URL) {
  const files = new Map<string, string>([
    ["/sitemap.xml", sitemap(origin)],
    ["/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`],
  ]);
  for (const lang of locales) {
    files.set(localize("/feed.xml", lang), feed(origin, lang));
    for (const data of datasets) {
      files.set(localize(`/data/${data.slug}.csv`, lang), csvFor(data, lang));
      if (data.calculation)
        files.set(
          localize(`/data/${data.slug}-inputs.csv`, lang),
          calculationCSV(data.calculation, lang),
        );
    }
    const index = pages
      .map(
        (p) =>
          `- [${p.name[lang]}](${pageUrl(origin, localize(p.path, lang))}): ${p.description[lang]}`,
      )
      .join("\n");
    files.set(
      localize("/llms.txt", lang),
      `# ${project}\n\n> ${mission[lang]}\n\n${index}\n`,
    );
  }
  return files;
}
