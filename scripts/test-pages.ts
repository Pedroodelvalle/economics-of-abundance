import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import axe from "axe-core";
import { chromium, type Page } from "playwright-core";
import { datasets } from "../src/content/datasets";
import { publications } from "../src/content/publications";
import { questions } from "../src/content/questions";
import { calculationCSV, csvFor } from "../src/lib/data";
import { language, localeOf, locales, localize, term } from "../src/lib/locale";
import { publicPaths } from "../src/lib/metadata";
import { pageUrl } from "../src/lib/paths";
import { repo } from "../src/lib/site";

// Exercise the actual release files at their project subpath without a dev server.
// Every HTTP request is intercepted. No interaction with external sites is necessary.
const origin = process.env.VITE_SITE_URL;
assert(origin);
const { origin: host, pathname: prefix } = new URL(origin);
assert(prefix.length > 1 && !prefix.endsWith("/"));
const directory = resolve("dist");
const output = resolve("pages-check");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = new Set<string>();
const desktop = { width: 1440, height: 960 };
const mobile = { width: 375, height: 812 };
const address = (path: string) => pageUrl(origin, path);

async function openPage(width: typeof desktop, scripting = true) {
  const page = await browser.newPage({
    viewport: width,
    serviceWorkers: "block",
    javaScriptEnabled: scripting,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => errors.add(`${page.url()} · ${error.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.add(`${page.url()} · ${m.text()}`);
  });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    const relative = decodeURIComponent(url.pathname.slice(prefix.length + 1));
    const file = resolve(
      directory,
      relative,
      url.pathname.endsWith("/") ? "index.html" : "",
    );
    if (
      url.origin !== host ||
      !url.pathname.startsWith(`${prefix}/`) ||
      !file.startsWith(directory + sep)
    ) {
      errors.add(`Request outside project: ${url.href}`);
      await route.abort();
      return;
    }
    try {
      await route.fulfill({ path: file });
    } catch {
      if (!page.isClosed()) errors.add(`Missing release file: ${url.href}`);
      await route.abort().catch(() => {});
    }
  });
  return page;
}

async function layout(page: Page, path: string) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const state = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    headings: document.querySelectorAll("h1").length,
    lang: document.documentElement.lang,
    canonical: document.querySelector("link[rel=canonical]")?.getAttribute("href"),
    github: Array.from(document.querySelectorAll('a[href^="https://github.com/"]'))
      .filter(
        (el) =>
          el.textContent?.trim() ||
          !el.getAttribute("aria-label") ||
          !el.querySelector("svg"),
      )
      .map((el) => el.outerHTML.slice(0, 130)),
  }));
  assert.equal(state.lang, language[localeOf(path)], path);
  assert.equal(state.headings, 1, path);
  assert.equal(state.canonical, address(path), path);
  assert(
    state.width <= state.viewport,
    `${path} overflows by ${state.width - state.viewport}px`,
  );
  assert.deepEqual(state.github, [], path);
  assert.doesNotMatch(
    await page.locator("main").innerText(),
    /\b(?:essays?|ensaios?|undefined|NaN)\b/i,
    path,
  );
}

async function visit(page: Page, path: string) {
  const response = await page.goto(address(path));
  assert.equal(response?.status(), 200, path);
  await page.locator("main h1").waitFor();
  await layout(page, path);
}

async function accessibility(page: Page) {
  await page.evaluate(axe.source);
  const issues = await page.evaluate(async () => {
    const report = await (window as unknown as { axe: typeof axe }).axe.run(document);
    return report.violations.map((issue) => ({
      id: issue.id,
      nodes: issue.nodes.slice(0, 2).map((node) => [node.target, node.failureSummary]),
    }));
  });
  for (const issue of issues) errors.add(`${page.url()} · ${JSON.stringify(issue)}`);
}

async function snap(page: Page, file: string) {
  await page.screenshot({ path: resolve(output, `${file}.png`), animations: "disabled" });
}

async function check() {
  const js = await openPage(desktop);
  await js.addInitScript(() => {
    window.print = () => {
      document.body.dataset.printed = "yes";
    };
  });
  await visit(js, "/");
  await js.locator(".cover img").evaluate((img: HTMLImageElement) => img.decode());
  await snap(js, "home");
  await accessibility(js);
  await js.locator(".cover").click();
  await js.locator("dialog[open]").waitFor();
  await js.keyboard.press("Escape");
  await js.locator(".featured a").click();
  await js.waitForURL(address(publications.essay.path));
  await js.locator(".article .reading").waitFor();
  await layout(js, publications.essay.path);
  assert.equal(await js.locator(".article-chart").count(), 3);
  await js.getByRole("button", { name: "Print", exact: true }).click();
  assert.equal(await js.locator("body").getAttribute("data-printed"), "yes");
  await visit(js, "/questions");
  await snap(js, "questions");
  for (const q of questions) {
    for (const slug of q.datasets) {
      assert.equal(
        await js.locator(`#${q.id} a[href="${prefix}/data/${slug}/"]`).count(),
        1,
      );
    }
  }
  await js.locator("#work a[href*='/data/developer-time/']").click();
  await js.waitForURL(address("/data/developer-time"));
  await js.locator(".interval-chart").waitFor();
  await layout(js, "/data/developer-time");
  await js.locator(".languages summary").click();
  await js.locator('.languages a[lang="pt-BR"]').click();
  await js.waitForURL(address("/pt/data/developer-time"));
  await js.locator(".interval-chart").waitFor();
  await layout(js, "/pt/data/developer-time");
  await snap(js, "interval");
  await js.close();

  for (const lang of locales) {
    const small = lang === "pt";
    const page = await openPage(small ? mobile : desktop);
    const path = localize("/data", lang);
    await visit(page, path);
    const chart = page.locator(".chart-wrap .chart");
    await chart.locator(".hit-target").last().focus();
    await page.keyboard.press("Home");
    await page.getByText("1991", { exact: true }).first().waitFor();
    await page.keyboard.press("ArrowRight");
    assert.match(await chart.locator(".chart-readout").innerText(), /1992/);
    await snap(page, `explorer-${lang}`);
    for (const d of datasets) {
      if (small)
        await page
          .locator(".indicator-picker select")
          .selectOption({ label: d.topic[lang] });
      else await page.getByRole("button", { name: d.topic[lang], exact: true }).click();
      await chart.getByText(d.name[lang], { exact: true }).waitFor();
      await layout(page, path);
      const href = prefix + localize(`/data/${d.slug}`, lang);
      assert.equal(await chart.locator("a[download]").getAttribute("href"), `${href}.csv`);
      assert.equal(
        await chart.locator("a:not([download])").getAttribute("href"),
        `${href}/`,
      );
      if (
        [
          "netflix-attention",
          "shopping-support",
          "o3-prices",
          "advertising-frequency",
        ].includes(d.slug)
      ) {
        await snap(page, `${d.slug}-${lang}`);
        await accessibility(page);
      }
      await chart
        .getByRole("button", { name: term("Table", "Tabela")[lang], exact: true })
        .click();
      assert.equal(await chart.locator("table tbody tr").count(), d.rows.length);
      await layout(page, path);
      assert.equal(
        await readFile(`dist${href.slice(prefix.length)}.csv`, "utf8"),
        csvFor(d, lang),
      );
      if (d.slug === "netflix-attention") {
        const [download] = await Promise.all([
          page.waitForEvent("download"),
          chart.locator("a[download]").click(),
        ]);
        assert.equal(await download.failure(), null);
        assert.equal(await readFile(await download.path(), "utf8"), csvFor(d, lang));
      }
      if (d.calculation) {
        assert.equal(
          await readFile(`dist${href.slice(prefix.length)}-inputs.csv`, "utf8"),
          calculationCSV(d.calculation, lang),
        );
      }
      await chart
        .getByRole("button", { name: term("Chart", "Gráfico")[lang], exact: true })
        .click();
    }
    for (const p of publicPaths.filter((s) => localeOf(s) === lang && s !== path)) {
      await visit(page, p);
      await accessibility(page);
      if (p.endsWith("/questions") && small) await snap(page, "questions-pt");
      if (p.endsWith(publications.essay.path)) {
        assert.equal(await page.locator(".article-chart").count(), 3);
        assert.equal(await page.locator(".reading-note").count(), 4);
      }
      if (p.includes("/data/")) {
        const source = page.locator(".chart .icon-action");
        if (await source.count()) {
          assert(
            (await source.getAttribute("href"))?.startsWith(`${repo}/blob/main/research/`),
          );
          const calc = page.locator(".calculation summary");
          if (await calc.count()) {
            await calc.click();
            await layout(page, p);
            const scroller = page.locator(".calculation .table-scroll");
            if (await scroller.evaluate((el) => el.scrollWidth > el.clientWidth + 1)) {
              await page.keyboard.press("Tab");
              assert(await scroller.evaluate((el) => el === document.activeElement), p);
              await page.keyboard.press("ArrowRight");
              await page.waitForFunction(
                () =>
                  (document.querySelector(".calculation .table-scroll")?.scrollLeft ?? 0) >
                  0,
              );
              await scroller.evaluate((el) => {
                el.scrollLeft = 0;
              });
            }
            await accessibility(page);
            if (p.endsWith("/data/netflix-attention")) {
              await page.locator(".calculation").scrollIntoViewIfNeeded();
              await snap(page, `sources-${lang}`);
            }
          }
        }
      }
      if (p === "/pt" || p === "/") {
        if (small) await snap(page, "home-pt");
        await page.locator(".data-feature").scrollIntoViewIfNeeded();
        await snap(page, `data-feature-${lang}`);
      }
    }
    await page.close();
  }
  const reader = await openPage(mobile, false);
  await visit(reader, "/pt/data");
  assert.equal(await reader.locator(".data-index a").count(), datasets.length);
  await reader.close();
  assert.deepEqual([...errors], []);
  console.log(
    `Browser checked ${publicPaths.length} localized pages, ${datasets.length} indicators and CSVs under ${prefix}.`,
  );
}

try {
  await check();
} finally {
  if (errors.size) console.error([...errors].slice(0, 12));
  await browser.close();
}
