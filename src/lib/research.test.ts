import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { staticFiles } from "@/build/files";
import { datasetBySlug, datasets } from "@/content/datasets";
import { publications } from "@/content/publications";
import { questions } from "@/content/questions";
import { referenceGroups, sources } from "@/content/sources";
import { citation } from "./citation";
import { csvFor } from "./data";
import { acquisitionShare } from "./economics";
import { basePath, language, localeOf, locales, localize, term } from "./locale";
import { headTags, pages, publicPaths } from "./metadata";
import {
  draftRevision,
  issue,
  mainQuestion,
  mission,
  newIssue,
  original,
  project,
  repo,
} from "./site";

const origin = "https://example.org";
const files = staticFiles(origin);

test("Each public page has two distinct, reciprocal, localized URLs", () => {
  assert.equal(new Set(publicPaths).size, pages.length * locales.length);
  for (const path of publicPaths) {
    const locale = localeOf(path);
    const base = basePath(path);
    assert.equal(localize(base, locale), path);
    const head = headTags(path, origin);
    assert.equal(
      head.find((t) => t.attributes.rel === "canonical")?.attributes.href,
      origin + path,
    );
    for (const lang of locales) {
      const url = localize(base, lang);
      assert(publicPaths.includes(url));
      assert.equal(
        head.find((t) => t.attributes.hreflang === language[lang])?.attributes.href,
        origin + url,
      );
    }
    const metadata = JSON.parse(head.find((t) => t.name === "script")?.text ?? "{}");
    assert.equal(metadata.inLanguage, language[locale]);
    assert.equal(metadata.url, origin + path);
    assert.equal(
      head.find((tag) => tag.attributes.property === "og:image")?.attributes.content,
      metadata.image,
    );
    if (metadata["@type"] === "Dataset") {
      const data = datasetBySlug(base.split("/").at(-1) ?? "");
      assert(data);
      assert(files.has(new URL(metadata.distribution.contentUrl).pathname));
      assert.equal(metadata.measurementTechnique, data.method[locale]);
      assert.deepEqual(
        metadata.isBasedOn,
        data.sources.map((id) => sources[id].url),
      );
    }
  }
  assert.equal(localeOf("/ptolemy"), "en");
  assert.equal(localize("https://example.org", "pt"), "https://example.org");
  assert.equal(basePath("/pt/"), "/");
  assert(
    headTags("/pt/missing", origin).some((tag) => tag.attributes.content === "noindex"),
  );
});

test("The home page leads with the question once per search or sharing preview", () => {
  for (const lang of locales) {
    const tags = headTags(localize("/", lang), origin);
    const title = tags.find((t) => t.name === "title")?.text;
    const summary = tags.find((t) => t.attributes.name === "description");
    const social = (property: string) =>
      tags.find((t) => t.attributes.property === property)?.attributes.content;
    assert(title?.startsWith(project));
    assert(title?.includes(lang === "en" ? "AI" : "IA"));
    assert.equal(summary?.attributes.content, `${mainQuestion[lang]} ${mission[lang]}`);
    assert.equal(social("og:site_name"), project);
    assert.equal(social("og:title"), mainQuestion[lang]);
    assert.equal(social("og:description"), mission[lang]);
  }
});

test("Feeds include every publication and data page, with local URLs and no duplicates", () => {
  for (const locale of locales) {
    const feed = files.get(localize("/feed.xml", locale));
    assert.ok(feed);
    assert(feed.includes(`<language>${language[locale]}</language>`));
    const links = Array.from(feed.matchAll(/<guid>([^<]+)<\/guid>/g), (m) => m[1]);
    const expected = [
      ...Object.values(publications).map((p) => p.path),
      ...datasets.map((d) => `/data/${d.slug}`),
    ].map((path) => origin + localize(path, locale));
    assert.deepEqual(links.sort(), expected.sort());
    assert.equal(links.length, new Set(links).size);
    assert(!/&(?!#?[a-z0-9]+;)/i.test(feed));
  }
});

test("Every published indicator has a matching original figure, references and complete rows", () => {
  assert.equal(new Set(datasets.map((d) => d.slug)).size, datasets.length);
  for (const d of datasets) {
    assert(existsSync(`figures/${d.original}.png`), d.slug);
    assert(d.rows.length >= 2 && d.series.length > 0 && d.sources.length > 0);
    assert(Number.isInteger(d.max / d.step) && d.step > 0);
    for (const key of d.sources) assert.equal(new URL(sources[key].url).protocol, "https:");
    assert.equal(new Set(d.rows.map((r) => r.key)).size, d.rows.length);
    for (const row of d.rows) {
      assert.equal(row.values.length, d.series.length);
      assert.equal(!!row.comparison, !!d.rows[0]?.comparison);
      assert(row.values.every((n) => Number.isFinite(n) && n >= 0 && n <= d.max));
      if (d.type === "stacked" || d.type === "line") {
        const total = row.values.reduce((a, b) => a + b, 0);
        assert(Math.abs(total - 100) < 0.000001, `${d.slug} ${row.key}`);
      }
      if (row.comparison)
        assert.equal(row.values[0], row.comparison.end / row.comparison.start);
    }
    for (const lang of locales) {
      const csv = files.get(localize(`/data/${d.slug}.csv`, lang));
      assert.ok(csv?.startsWith(`${d.x[lang]},`));
      assert.equal(csv?.trim().split("\r\n").length, d.rows.length + 1);
      assert.ok(d.method[lang] && d.limitations[lang]);
    }
  }
  assert.equal(datasetBySlug("does-not-exist"), undefined);
});

test("Dated observations keep source precision, percentages, dates and language in CSV", () => {
  const employment = datasetBySlug("us-employment");
  const spotify = datasetBySlug("spotify-supply");
  const astra = datasetBySlug("astra-mathematics");
  assert(employment && spotify && astra);
  assert.match(
    csvFor(employment, "pt"),
    /^Ano,Serviços \(%\),Indústria \(%\),Agricultura \(%\)\r\n1820,15,15,70/,
  );
  assert.match(csvFor(employment, "en"), /1998,74,23.4,2.6\r\n$/);
  assert.match(
    csvFor(spotify, "en"),
    /2019,25.1,2025,24.8,hours per user,"Estimated, including podcasts"/,
  );
  assert(csvFor(astra, "en").includes('"Persistent mode, up to 24 hours",78.5'));
  const quoted = { ...astra, x: term('Setting, "sample"', "Configuração") };
  assert(csvFor(quoted, "en").startsWith('"Setting, ""sample""",'));
});

test("Streaming hours follow the quarter-end denominator in both downloads", () => {
  for (const lang of locales) {
    const csv = files.get(localize("/data/spotify-supply-inputs.csv", lang));
    assert(csv);
    const rows = csv.trim().split("\r\n").slice(1);
    assert.deepEqual(rows, [
      "2019,73,217,232,248,271,242,25.1",
      "2025,211,678,696,713,751,709.5,24.8",
    ]);
    for (const row of rows) {
      const values = row.split(",").map(Number);
      const average = values.slice(2, 6).reduce((a, b) => a + b, 0) / 4;
      assert.equal(average, values[6]);
      assert.equal(
        Number((((values[1] ?? 0) * 1000) / average / 12).toFixed(1)),
        values[7],
      );
    }
  }
});

test("Citations identify the archived essay, current manuscript and study separately", () => {
  for (const locale of locales) {
    const file = locale === "en" ? "essay.md" : "essay.pt-BR.md";
    const essay = citation("essay", locale, "bib");
    assert(essay.includes(`${original}/${file}`));
    assert(essay.includes("v0.1"));
    const draft = citation("manuscript", locale, "text");
    assert(draft.includes(`${draftRevision}/${file}`));
    assert(draft.includes("v0.2"));
    assert(draft.includes(publications.manuscript.name[locale]));
    assert(citation("study", locale, "bib").includes("hypotheses.md#distribution"));
  }
});

test("Site references include all links in the research bibliography", () => {
  const bibliography = readFileSync("references.md", "utf8");
  const urls = new Set(Object.values(sources).map((s) => s.url));
  for (const match of bibliography.matchAll(/\]\((https:\/\/[^)]+)\)/g)) {
    assert(match[1] && urls.has(match[1]), match[1]);
  }
  assert.deepEqual(
    new Set(referenceGroups.flatMap((group) => group.ids)),
    new Set(Object.keys(sources)),
  );
});

test("Open questions match GitHub discussions and research design in the repository", () => {
  const readme = readFileSync("README.md", "utf8");
  questions.forEach((q, index) => {
    const line = readme.split("\n").find((row) => row.includes(`hypotheses.md#${q.id})`));
    assert(line?.includes(`(${issue(index + 1)})`), q.id);
    if ("dataset" in q) assert(datasetBySlug(q.dataset));
  });
  const body = "Test & reproduce\nA + B = 10%";
  const link = new URL(newIssue("Uma contribuição", body));
  assert.equal(link.origin + link.pathname, `${repo}/issues/new`);
  assert.equal(link.searchParams.get("title"), "Uma contribuição");
  assert.equal(link.searchParams.get("body"), body);
});

test("A declining acquisition cost can still account for a larger cost share", () => {
  assert.equal(acquisitionShare(80, 20), 20);
  assert.equal(acquisitionShare(20, 20), 50);
  assert(Math.abs(acquisitionShare(20, 10) - 100 / 3) < 1e-9);
  assert.equal(acquisitionShare(10, 0), 0);
  assert.equal(acquisitionShare(0, 10), 100);
  assert.throws(() => acquisitionShare(0, 0), RangeError);
  assert.throws(() => acquisitionShare(-1, 10), RangeError);
  assert.throws(() => acquisitionShare(Number.NaN, 10), RangeError);
});
