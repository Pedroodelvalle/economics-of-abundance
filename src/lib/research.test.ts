import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { staticFiles } from "@/build/files";
import { datasetBySlug, datasets, indicatorGroups } from "@/content/datasets";
import { publications } from "@/content/publications";
import { questions } from "@/content/questions";
import { revisions } from "@/content/revisions";
import { referenceGroups, sources } from "@/content/sources";
import facts from "../../research/series.json";
import { citation } from "./citation";
import { csvFor } from "./data";
import { acquisitionShare, channelValue } from "./economics";
import { basePath, language, localeOf, locales, localize, term } from "./locale";
import { headTags, pages, publicPaths } from "./metadata";
import {
  agencyRevision,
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
    if (base === publications.agency.path) {
      assert.equal(metadata["@type"], "Article");
      assert.equal(metadata.author["@type"], "Organization");
      assert.equal(metadata.author.name, project);
      assert.equal(metadata.version, publications.agency.version);
    }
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

test("Indicator groups cover the full collection exactly once", () => {
  const listed = indicatorGroups.flatMap((g) => g.items.map((d) => d.slug));
  assert.deepEqual(listed.sort(), datasets.map((d) => d.slug).sort());
  for (const lang of locales)
    assert.equal(new Set(datasets.map((d) => d.topic[lang])).size, datasets.length);
});

test("Agency data separate opinions, experiments, survey responses and spending", () => {
  const rows = (slug: string) => {
    const data = datasetBySlug(slug);
    assert(data);
    return data.rows.map((r) => r.values);
  };
  assert.deepEqual(rows("shopping-permission"), [[56], [48], [46], [39]]);
  const influence = rows("shopping-influence");
  assert.deepEqual(influence, [
    [28, 24],
    [25, 23],
    [19, 23],
    [12, 13],
    [8, 8],
    [8, 9],
  ]);
  assert.deepEqual(
    [0, 1].map((col) =>
      influence.slice(1, 4).reduce((sum, pair) => sum + Number(pair[col]), 0),
    ),
    [56, 59],
  );
  assert.deepEqual(rows("matching-choices"), [
    [57.88, 55.69],
    [58.68, 62.87],
    [54.89, 58.08],
  ]);
  assert.deepEqual(rows("feeling-heard"), [
    [5.51, 4.82],
    [6.12, 5.41],
  ]);
  assert.deepEqual(rows("extinction-beliefs"), [
    [5, 0.1, 30],
    [5, 1, 21],
  ]);
  assert.deepEqual(rows("promoted-books"), [
    [34.4, 25.4, 43.3],
    [7.4, -1.8, 16.5],
  ]);
  assert.deepEqual(rows("choosing-gifts").at(-1), [4.55, 5.26]);
  assert.deepEqual(rows("peers-and-ai"), [
    [17.9785, 26.0212],
    [19.6206, 25.5811],
  ]);
  assert.deepEqual(rows("status-and-cards"), [[13.653], [20.996], [22.968]]);
  assert.equal(rows("meaning-and-relationships").length, 17);
  assert.equal(rows("world-consumption").length, 55);
  assert.deepEqual(rows("relationships-brazil"), [
    [90.4, 57.2],
    [92.6, 57.7],
    [86.4, 37.1],
    [87.4, 33],
    [85.3, 38.7],
  ]);
  assert.deepEqual(rows("last-item"), [
    [57.1, 77.3],
    [6.6, 26.4],
  ]);
  assert.deepEqual(
    rows("workday").map((r) => r[0]),
    [-82.2, 88.8, -19.8, 6, 8.4, -15],
  );
  assert.deepEqual(rows("lower-prices"), [
    [22.4, 13.9, 30.9],
    [21.9, 11.4, 32.4],
    [22.8, 10.7, 34.9],
  ]);
  assert.deepEqual(
    rows("names-in-ads").map((r) => r[0]),
    [10.3, 10.5, 8, 8.9, 5.2, 10.3],
  );
  assert.deepEqual(rows("ai-risk-forecasts"), [
    [0.375, 0.01, 1.106475],
    [3, 0.24, 12],
  ]);
  assert.deepEqual(rows("researcher-risk-estimates"), [
    [5, 1, 20],
    [10, 1, 30],
    [5, 0.1, 20],
  ]);
  for (const slug of [
    "ai-risk-forecasts",
    "researcher-risk-estimates",
    "extinction-beliefs",
  ]) {
    const item = datasetBySlug(slug);
    assert(item && item.type === "distribution");
    for (const lang of locales) {
      const csv = csvFor(item, lang);
      assert(!csv.includes("95%"));
      assert(csv.includes("25") && csv.includes("75"));
    }
  }
});

test("Each indicator has a source trail, chart limits, localized labels and matching CSV files", () => {
  assert.equal(new Set(datasets.map((d) => d.slug)).size, datasets.length);
  for (const d of datasets) {
    assert(existsSync(`research/${d.audit}`), d.slug);
    assert(d.rows.length >= 2 && d.series.length > 0 && d.sources.length > 0);
    assert(Number.isInteger((d.max - (d.min ?? 0)) / d.step) && d.step > 0);
    for (const key of d.sources) assert.equal(new URL(sources[key].url).protocol, "https:");
    assert.equal(new Set(d.rows.map((r) => r.key)).size, d.rows.length);
    for (const row of d.rows) {
      assert.equal(row.values.length, d.series.length);
      assert(
        row.values.every((n) => Number.isFinite(n) && n >= (d.min ?? 0) && n <= d.max),
      );
      if (d.slug.endsWith("-employment")) {
        const total = row.values.reduce((a, b) => a + b, 0);
        assert(Math.abs(total - 100) <= 0.00001, `${d.slug} ${row.key}`);
      }
      if (d.type === "interval" || d.type === "distribution") {
        const [value, lower, upper] = row.values;
        assert(value !== undefined && lower !== undefined && upper !== undefined);
        assert(lower < value && value < upper);
      }
      for (const lang of locales)
        assert.ok(row.label[lang] && !row.label[lang].includes("undefined"));
    }
    for (const lang of locales) {
      const csv = files.get(localize(`/data/${d.slug}.csv`, lang));
      assert(csv);
      assert.equal(csv.trim().split("\r\n").length, d.rows.length + 1);
      assert.ok(d.method[lang] && d.limitations[lang] && d.legend[lang]);
      d.rows.forEach((r, index) => {
        assert(csv.split("\r\n")[index + 1]?.endsWith(`,${r.values.join(",")}`));
      });
      if (d.calculation) {
        const inputs = files.get(localize(`/data/${d.slug}-inputs.csv`, lang));
        assert(inputs);
        assert(inputs.startsWith(d.calculation.index[lang]));
        assert.equal(inputs.trim().split("\r\n").length, d.calculation.periods.length + 1);
        for (const field of d.calculation.rows) {
          assert.equal(field.values.length, d.calculation.periods.length);
          assert(field.values.every(Number.isFinite));
        }
      }
    }
  }
  assert.equal(datasetBySlug("does-not-exist"), undefined);
});

test("Historical revisions resolve to explanatory pages, outside the active series", () => {
  for (const note of revisions) {
    assert(!datasetBySlug(note.slug));
    assert(datasetBySlug(note.related));
    for (const lang of locales) {
      assert(publicPaths.includes(localize(`/data/${note.slug}`, lang)));
      assert(!files.has(localize(`/data/${note.slug}.csv`, lang)));
      assert(!files.get(localize("/feed.xml", lang))?.includes(`/data/${note.slug}<`));
    }
  }
});

test("Published CSVs preserve source units, dates, precision, bounds and quoted fields", () => {
  const employment = datasetBySlug("us-employment");
  const net = datasetBySlug("netflix-attention");
  const support = datasetBySlug("shopping-support");
  assert(employment && net && support);
  assert.match(
    csvFor(employment, "pt"),
    /^Ano,Serviços \(%\),Indústria \(%\),Agricultura \(%\)\r\n1820,15,15,70/,
  );
  assert.match(csvFor(employment, "en"), /1998,74,23.4,2.6\r\n$/);
  assert.match(csvFor(net, "en"), /2026H1,19\.07,25\.23\r\n$/);
  assert(csvFor(support, "en").includes("Bot vs. human,-0.0768,-0.5844,0.4308"));
  const quoted = { ...net, x: term('Setting, "sample"', "Configuração") };
  assert(csvFor(quoted, "en").startsWith('"Setting, ""sample""",'));
});

test("All seven annual streaming estimates use the four quarter-end counts", () => {
  for (const lang of locales) {
    const csv = files.get(localize("/data/spotify-supply-inputs.csv", lang));
    assert(csv);
    const rows = csv.trim().split("\r\n").slice(1);
    assert.equal(rows.length, 7);
    assert.equal(rows[0], "2019,73,217,232,248,271,242,25.1");
    assert.equal(rows.at(-1), "2025,211,678,696,713,751,709.5,24.8");
    for (const [index, row] of rows.entries()) {
      const values = row.split(",").map(Number);
      const average = values.slice(2, 6).reduce((a, b) => a + b, 0) / 4;
      assert.equal(average, values[6]);
      assert.equal(
        Number((((values[1] ?? 0) * 1000) / average / 12).toFixed(1)),
        values[7],
      );
      assert.equal(datasetBySlug("spotify-supply")?.rows[index]?.values[0], values[7]);
    }
  }
});

test("Two eBay ratios share one denominator and reconcile to the published take rate", () => {
  const data = datasetBySlug("ebay-distribution");
  assert(data?.calculation);
  const [gmv, revenue, income, take] = data.calculation.rows;
  assert(gmv && revenue && income && take);
  data.rows.forEach(({ values }, i) => {
    const volume = gmv.values[i] ?? 0;
    assert(volume > 0);
    assert.equal(values[0], take.values[i]);
    assert.deepEqual(
      values,
      [revenue, income].map((r) =>
        Number(((100 * (r.values[i] ?? 0)) / volume).toFixed(2)),
      ),
    );
  });
});

test("The two working drafts retain the same figures and evidence in each section", () => {
  // Word order changes in translation, but the measures and their sources must travel together.
  const sections = (file: string, pt: boolean) =>
    readFileSync(file, "utf8")
      .split(/^#{2,3} .+$/m)
      .slice(2)
      .map((body) => {
        const sources = Array.from(body.matchAll(/\]\(([^)]+)\)/g), ([, href]) =>
          href?.replace(".pt-BR.md", ".md"),
        ).sort();
        const prose = body.replace(/\]\([^)]+\)/g, "]");
        const figures = Array.from(prose.matchAll(/\d+(?:[.,]\d+)?%?/g), ([value]) =>
          pt ? value.replaceAll(".", "").replace(",", ".") : value.replaceAll(",", ""),
        ).sort();
        return { figures, sources };
      });
  const english = sections("essay.md", false);
  assert.equal(english.length, 10);
  assert.deepEqual(sections("essay.pt-BR.md", true), english);
});

test("Citations identify the archived essay, current manuscript and study separately", () => {
  for (const locale of locales) {
    const file = locale === "en" ? "essay.md" : "essay.pt-BR.md";
    const note = citation("agency", locale, "bib");
    const noteFile = locale === "pt" ? "choice.pt-BR.md" : "choice.md";
    assert(note.includes(`${agencyRevision}/research/agency/${noteFile}`));
    assert(note.includes(`author = {{${project}}}`));
    assert(!note.includes("Del Valle"));
    assert(existsSync(`research/agency/${noteFile}`));
    assert(existsSync("src/assets/records.webp"));
    const essay = citation("essay", locale, "bib");
    assert(essay.includes(`${original}/${file}`));
    assert(essay.includes("v0.1"));
    const draft = citation("manuscript", locale, "text");
    assert(draft.includes(`${draftRevision}/${file}`));
    assert(draft.includes("v0.3"));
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
    new Set([
      ...referenceGroups.flatMap((group) => group.ids),
      ...datasets.flatMap((d) => d.sources),
      ...revisions.map((note) => note.source),
    ]),
    new Set(Object.keys(sources)),
  );
});

test("Both editions of each answer quote the reviewed observations", () => {
  const office = facts.office;
  const outlook = office.find((r) => r.item === "outlook");
  const outside = office.find((r) => r.item === "three_apps_outside");
  const first = facts.netflix.find((r) => r.period === "2025H1");
  const next = facts.netflix.find((r) => r.period === "2026H1");
  const customers = facts.influence[0];
  const cost = facts.passthrough.find((r) => r.item === "overall");
  const click = facts.ads.find((r) => r.outcome === "1-2-click");
  assert(outlook && outside && first && next && customers && cost && click);
  const affected = facts.influence.slice(1, 4);
  const figures = {
    work: [String(Math.round(-outlook.estimate)), String(-outside.estimate)],
    attention: [
      ...[first, next].map((row) => `${row.top.toFixed(2)}%`),
      ...[first, next].map((row) => `${row.percentile.toFixed(2)}%`),
      String(first.percentileCount),
      String(next.percentileCount),
      `${next.share162.toFixed(2)}%`,
    ],
    agents: [
      customers.n.toLocaleString("en-US"),
      `${affected.reduce((sum, row) => sum + row.shop, 0)}%`,
      `${affected.reduce((sum, row) => sum + row.product, 0)}%`,
    ],
    distribution: [`${cost.estimate}%`],
    trust: [`${click.estimate}%`],
  };
  for (const { id, evidence } of questions) {
    for (const value of figures[id]) {
      assert(evidence.en.includes(value), `${id}: ${value}`);
      const pt = value.replace(/[.,]/g, (c) => (c === "." ? "," : "."));
      assert(evidence.pt.includes(pt), `${id}: ${pt}`);
    }
  }
});

test("Open questions match GitHub discussions and research design in the repository", () => {
  const readme = readFileSync("README.md", "utf8");
  questions.forEach((q, index) => {
    const line = readme.split("\n").find((row) => row.includes(`hypotheses.md#${q.id})`));
    assert(line?.includes(`(${issue(index + 1)})`), q.id);
    assert(q.datasets.length > 0);
    for (const slug of q.datasets) assert(datasetBySlug(slug));
  });
  const body = "Test & reproduce\nA + B = 10%";
  const link = new URL(newIssue("Uma contribuição", body));
  assert.equal(link.origin + link.pathname, `${repo}/issues/new`);
  assert.equal(link.searchParams.get("title"), "Uma contribuição");
  assert.equal(link.searchParams.get("body"), body);
});

test("A free alternative reduces the fee ceiling without changing the original increment", () => {
  for (const [pairs, ceiling] of [
    [0, 160],
    [6, 160],
    [7, 120],
    [8, 80],
    [9, 40],
    [10, 0],
    [11, 0],
  ] as const) {
    const v = channelValue(10, 6, pairs, 40);
    assert.equal(v.extra, 160);
    assert.equal(v.ceiling, ceiling);
    if (pairs <= 10) assert.equal(10 * 40 - ceiling, Math.max(6, pairs) * 40);
  }
  assert.equal(channelValue(5, 6, 2, 40).advantage, -40);
  for (const invalid of [-1, NaN, Infinity, 2.5, Number.MAX_SAFE_INTEGER])
    assert.throws(() => channelValue(10, 6, invalid, 40), RangeError);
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
