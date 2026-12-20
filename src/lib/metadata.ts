import { type Dataset, datasets } from "@/content/datasets";
import { publications, researchDescription } from "@/content/publications";
import { revisions } from "@/content/revisions";
import { sources } from "@/content/sources";
import { captions, type ShareArt, sharingImage } from "./art";
import {
  type Bilingual,
  basePath,
  language,
  localeOf,
  locales,
  localize,
  term,
} from "./locale";
import { pageUrl } from "./paths";
import { articles, author, mainQuestion, mission, project, social } from "./site";

export type PageInfo = {
  path: string;
  name: Bilingual;
  description: Bilingual;
  image: ShareArt;
  dataset?: Dataset;
  type: "WebSite" | "CollectionPage" | "WebPage" | "AboutPage" | "Article" | "Dataset";
  version?: string;
};
export const pages: PageInfo[] = [
  { path: "/", name: mainQuestion, description: mission, type: "WebSite", image: "cover" },
  {
    path: "/research",
    image: "shop",
    name: articles,
    description: researchDescription,
    type: "CollectionPage",
  },
  {
    path: "/data",
    image: "history",
    name: term("Data", "Dados"),
    description: term(
      "Explore and download the data behind our research on labor, computing, discovery, and human attention.",
      "Veja os gráficos, confira as fontes e baixe os dados sobre trabalho, compras, relações pessoais e o futuro da IA.",
    ),
    type: "CollectionPage",
  },
  {
    path: "/questions",
    image: "orbit",
    name: term("Our first answers", "Nossas primeiras respostas"),
    description: term(
      "Five questions about work, attention and buying with AI. Our first answers, predictions and the numbers we’ll check for 2027.",
      "O que a IA muda no trabalho, na nossa atenção e nas compras? Nossas primeiras respostas e as previsões para 2027.",
    ),
    type: "CollectionPage",
  },
  {
    path: "/contribute",
    image: "choice",
    name: term("Contribute", "Contribuir"),
    description: term(
      "Share evidence, contribute public data, help design a study or challenge a hypothesis in English or Portuguese.",
      "Conte o que você viu, compartilhe dados públicos, proponha um teste ou mostre onde podemos estar errados. Pode escrever em português ou inglês.",
    ),
    type: "WebPage",
  },
  {
    path: "/contributors",
    image: "ambition",
    name: term("Contributors", "Colaboradores"),
    description: term(
      "Who’s working on this question and what they’ve written so far.",
      "Quem faz a pesquisa e o que já publicou.",
    ),
    type: "CollectionPage",
  },
  {
    path: "/about",
    image: "ambition",
    name: term("About", "Sobre"),
    description: term(
      "How a question Pedro Del Valle faced at Conty led to this project.",
      "Como uma pergunta que Pedro Del Valle se fez na Conty deu origem a este projeto.",
    ),
    type: "AboutPage",
  },
  ...Object.values(publications).map(
    (paper): PageInfo => ({
      path: paper.path,
      image: paper.image,
      name: paper.name,
      description: paper.description,
      type: paper === publications.study ? "WebPage" : "Article",
      version: "version" in paper ? paper.version : undefined,
    }),
  ),
  ...revisions.map(
    (note): PageInfo => ({
      path: `/data/${note.slug}`,
      name: note.name,
      description: note.description,
      image: note.image,
      type: "WebPage",
    }),
  ),
  ...datasets.map(
    (dataset): PageInfo => ({
      path: `/data/${dataset.slug}`,
      name: dataset.name,
      description: dataset.description,
      image: dataset.image,
      dataset,
      type: "Dataset",
    }),
  ),
];

export const publicPaths = pages.flatMap(({ path }) =>
  locales.map((lang) => localize(path, lang)),
);
export function htmlFile(path: string, directories = false) {
  if (path === "/") return "index.html";
  if (directories && basePath(path) !== "/404") return `${path.slice(1)}/index.html`;
  return `${path.slice(1)}.html`;
}

type Tag = {
  name: "title" | "meta" | "link" | "script";
  attributes: Record<string, string>;
  text?: string;
};
export function headTags(pathname: string, origin: string): Tag[] {
  const lang = localeOf(pathname);
  const base = basePath(pathname);
  const page = pages.find((p) => p.path === base);
  const l = language[lang];
  const feed = `${origin}${localize("/feed.xml", lang)}`;
  if (!page)
    return [
      { name: "title", attributes: {}, text: `404 | ${project}` },
      { name: "meta", attributes: { name: "robots", content: "noindex" } },
    ];
  const name = page.name[lang];
  const title =
    base === "/"
      ? `${project} · ${term("AI and scarcity", "IA e escassez")[lang]}`
      : base === publications.manuscript.path
        ? `${name} · ${publications.manuscript.type[lang]} v${page.version}`
        : `${name} | ${project}`;
  const desc = page.description[lang];
  // Link previews already use the question as their title.
  const searchDescription = base === "/" ? `${name} ${desc}` : desc;
  const url = pageUrl(origin, localize(base, lang));
  const ogImage = origin + sharingImage(page.image);
  const article = page.type === "Article";
  const teamNote = base === publications.agency.path;
  const structured = {
    "@context": "https://schema.org",
    "@type": page.type,
    url,
    name: base === "/" ? project : name,
    description: desc,
    inLanguage: l,
    image: ogImage,
    ...(base !== "/" && {
      isPartOf: { "@type": "WebSite", name: project, url: `${origin}/` },
    }),
    ...(article && {
      author: teamNote
        ? { "@type": "Organization", name: project, url: `${origin}/` }
        : { "@type": "Person", name: author, url: social.website },
      headline: name,
      version: page.version,
      datePublished: "2026-12",
    }),
    ...(page.dataset && {
      creator: { "@type": "Organization", name: project, url: `${origin}/` },
      variableMeasured: page.dataset.series.map((item) => item[lang]),
      measurementTechnique: page.dataset.method[lang],
      isBasedOn: page.dataset.sources.map((key) => sources[key].url),
      distribution: {
        "@type": "DataDownload",
        encodingFormat: "text/csv",
        contentUrl: `${origin}${localize(base, lang)}.csv`,
      },
    }),
  };
  return [
    { name: "title", attributes: {}, text: title },
    { name: "meta", attributes: { name: "description", content: searchDescription } },
    { name: "link", attributes: { rel: "canonical", href: url } },
    ...locales.map((locale) => ({
      name: "link" as const,
      attributes: {
        rel: "alternate",
        hreflang: language[locale],
        href: pageUrl(origin, localize(base, locale)),
      },
    })),
    {
      name: "link",
      attributes: { rel: "alternate", hreflang: "x-default", href: pageUrl(origin, base) },
    },
    {
      name: "link",
      attributes: {
        rel: "alternate",
        type: "application/rss+xml",
        title: project,
        href: feed,
      },
    },
    ...Object.entries({
      "og:locale": l.replace("-", "_"),
      "og:site_name": project,
      "og:title": base === "/" ? mainQuestion[lang] : name,
      "og:description": desc,
      "og:type": article ? "article" : "website",
      "og:url": url,
      "og:image": ogImage,
      "og:image:alt": captions[page.image][lang],
      "og:image:type": "image/jpeg",
      "og:image:width": "1200",
      "og:image:height": "630",
    }).map(([property, content]) => ({
      name: "meta" as const,
      attributes: { property, content },
    })),
    { name: "meta", attributes: { name: "twitter:card", content: "summary_large_image" } },
    ...(article
      ? Object.entries({
          citation_author: teamNote ? project : author,
          citation_title: name,
          citation_publication_date: "2026/12",
          citation_language: l,
          citation_public_url: url,
        }).map(([field, content]) => ({
          name: "meta" as const,
          attributes: { name: field, content },
        }))
      : []),
    {
      name: "script",
      attributes: { type: "application/ld+json" },
      text: JSON.stringify(structured).replaceAll("<", "\\u003c"),
    },
  ];
}

export function syncMetadata(pathname: string) {
  const origin = import.meta.env.VITE_SITE_URL;
  document.documentElement.lang = language[localeOf(pathname)];
  const tags = headTags(pathname, origin);
  const head = document.head;
  const previous = head.querySelectorAll("[data-page-head]");
  const fragment = document.createDocumentFragment();
  for (const { name, attributes, text } of tags) {
    const element = document.createElement(name);
    for (const [k, v] of Object.entries(attributes)) element.setAttribute(k, v);
    if (text) element.textContent = text;
    element.setAttribute("data-page-head", "");
    fragment.appendChild(element);
  }
  for (const element of previous) element.remove();
  head.appendChild(fragment);
}
