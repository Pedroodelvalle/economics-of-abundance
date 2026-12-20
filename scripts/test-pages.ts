import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import axe from "axe-core";
import { chromium, type Page } from "playwright-core";
import ledger from "../research/forecasts/ledger.json";
import { datasets } from "../src/content/datasets";
import { publications } from "../src/content/publications";
import { questions } from "../src/content/questions";
import { calculationCSV, csvFor } from "../src/lib/data";
import { language, localeOf, locales, localize, term } from "../src/lib/locale";
import { publicPaths } from "../src/lib/metadata";
import { pageUrl } from "../src/lib/paths";
import { repo } from "../src/lib/site";

// Serve only the compiled directory for this test on the Actions runner.
// Chrome downloads use the browser's network stack outside Playwright's route interception.
const origin = process.env.VITE_SITE_URL ?? "";
assert(origin);
const { pathname: prefix } = new URL(origin);
assert(prefix.length > 1 && !prefix.endsWith("/"));
const directory = resolve("dist");
const output = resolve("pages-check");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = new Set<string>();
const desktop = { width: 1440, height: 960 };
const mobile = { width: 375, height: 812 };
const media: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".csv": "text/csv; charset=utf-8",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url ?? "/", "http://127.0.0.1").pathname);
    assert(path.startsWith(`${prefix}/`));
    const target = resolve(
      directory,
      path.slice(prefix.length + 1),
      path.endsWith("/") ? "index.html" : "",
    );
    assert(target.startsWith(directory + sep));
    const body = await readFile(target);
    res.writeHead(200, {
      "Content-Type": media[extname(target)] ?? "application/octet-stream",
      "Content-Length": body.length,
    });
    res.end(body);
  } catch {
    errors.add(`Missing release file: ${req.url}`);
    res.writeHead(404).end();
  }
});
await new Promise<void>((ok, reject) => {
  server.once("error", reject).listen(0, "127.0.0.1", ok);
});
const bound = server.address();
assert(bound && typeof bound !== "string");
const host = `http://127.0.0.1:${bound.port}`;
const address = (path: string) => pageUrl(host + prefix, path);

async function openPage(width: typeof desktop, scripting = true) {
  const page = await browser.newPage({
    viewport: width,
    serviceWorkers: "block",
    acceptDownloads: true,
    javaScriptEnabled: scripting,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => errors.add(`${page.url()} · ${error.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.add(`${page.url()} · ${m.text()}`);
  });
  page.on("request", (request) => {
    if (request.url().startsWith("http") && !request.url().startsWith(`${host}${prefix}/`))
      errors.add(`Request outside project: ${request.url()}`);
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
  assert.equal(state.canonical, pageUrl(origin, path), path);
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
      else {
        const group = page
          .locator(".indicator-list details")
          .filter({ has: page.locator(`[data-indicator="${d.slug}"]`) });
        if (!(await group.evaluate((el) => el.hasAttribute("open"))))
          await group.locator("summary").click();
        await page.getByRole("button", { name: d.topic[lang], exact: true }).click();
      }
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
          "names-in-ads",
          "lower-prices",
          "workday",
          "shopping-support",
          "o3-prices",
          "advertising-frequency",
          "shopping-permission",
          "shopping-influence",
          "matching-choices",
          "feeling-heard",
          "relationships-brazil",
          "last-item",
          "extinction-beliefs",
          "promoted-books",
          "choosing-gifts",
          "ai-risk-forecasts",
          "researcher-risk-estimates",
          "world-consumption",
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
      if (
        [
          "netflix-attention",
          "names-in-ads",
          "lower-prices",
          "workday",
          "matching-choices",
          "feeling-heard",
          "relationships-brazil",
          "last-item",
          "extinction-beliefs",
        ].includes(d.slug)
      ) {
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
      if (p.endsWith("/questions")) {
        if (small) await snap(page, "questions-pt");
        assert.equal(await page.locator("article .prediction").count(), 5);
        assert.equal(await page.locator("[data-forecast]").count(), 5);
        for (const row of ledger) {
          const cells = await page
            .locator(`[data-forecast="${row.id}"] td`)
            .allTextContents();
          const expected = [row.baseline, row.estimate].map((v) => {
            const value = lang === "pt" ? v.replace(".", ",") : v;
            if (row.unit === "percent") return `${value}%`;
            if (row.unit === "hours") return `${value} h`;
            return `${lang === "pt" ? "US$ " : "$"}${value}`;
          });
          assert.deepEqual(
            cells.map((c) => c.replaceAll("\u00a0", " ")),
            expected,
          );
        }
        for (const q of questions) {
          const details = page.locator(`#${q.id} details`);
          await details.locator("summary").press("Enter");
          assert.equal(await details.locator("p").innerText(), q.test[lang]);
        }
        await page.locator(".question-nav a[href='#forecasts']").click();
        await page.waitForURL(/#forecasts$/);
        await page.locator("#forecasts").scrollIntoViewIfNeeded();
        await snap(page, `forecasts-${lang}`);
        await page.locator("#forecasts summary").press("Enter");
        assert(
          (await page.locator("#forecasts details").innerText()).includes(
            lang === "pt" ? "0,50" : "0.50",
          ),
        );
        await layout(page, p);
        await accessibility(page);
      }
      if (p.endsWith(publications.study.path)) {
        const slider = page.locator("#club-sales");
        const fee = page.locator(".channel-result strong");
        assert.match(await fee.innerText(), /40$/);
        await page.locator("#alternative").scrollIntoViewIfNeeded();
        await snap(page, `alternative-${lang}`);
        await slider.press("End");
        assert.match(await fee.innerText(), /\$\s*0$/);
        await slider.press("Home");
        assert.match(await fee.innerText(), /160$/);
        await layout(page, p);
      }
      if (p.endsWith(publications.essay.path)) {
        assert.equal(await page.locator(".article-chart").count(), 3);
        assert.equal(await page.locator(".reading-note").count(), 4);
      }
      if (p.endsWith(publications.manuscript.path)) {
        assert.equal(await page.locator(".reading .formula").count(), 1);
        assert.equal(await page.locator(".reading .table-scroll tbody tr").count(), 3);
        for (const slug of [
          "workday",
          "world-employment",
          "shopping-permission",
          "netflix-attention",
        ]) {
          const dst = `${prefix}${localize(`/data/${slug}`, lang)}/`;
          assert(
            await page.locator(`.prose a[href="${dst}"]`).count(),
            `Missing draft evidence: ${slug}`,
          );
        }
        assert.equal(
          await page.locator('.prose a[href$="/questions/#forecasts"]').count(),
          1,
        );
        await snap(page, `draft-${lang}`);
      }
      if (p.endsWith(publications.agency.path)) {
        assert.equal(await page.locator(".article-chart").count(), 5);
        assert.equal(await page.locator(".article-contents a").count(), 10);
        assert.equal(await page.locator(".article-art img").count(), 1);
        assert.equal(await page.locator(".article-chart .interval-chart").count(), 2);
        assert.equal(await page.locator(".article-chart .horizontal-chart").count(), 3);
        for (const slug of [
          "shopping-permission",
          "shopping-influence",
          "matching-choices",
          "feeling-heard",
          "relationships-brazil",
          "last-item",
          "extinction-beliefs",
          "promoted-books",
          "choosing-gifts",
          "ai-risk-forecasts",
          "researcher-risk-estimates",
          "meaning-and-relationships",
          "status-and-cards",
          "peers-and-ai",
          "world-consumption",
        ]) {
          const dst = `${prefix}${localize(`/data/${slug}`, lang)}/`;
          assert(
            (await page.locator(`.prose a[href="${dst}"]`).count()) > 0,
            `Missing evidence: ${p}, ${slug}`,
          );
        }
        await snap(page, `note-${lang}`);
        await page.locator(".article-contents summary").click();
        await page.locator(".article-contents a[href='#forecasts']").click();
        await page.waitForURL(/#forecasts$/);
        await page.locator("#forecasts").scrollIntoViewIfNeeded();
        await snap(page, `risk-${lang}`);
        await page
          .getByRole("button", { name: term("Cite", "Citar")[lang], exact: true })
          .click();
        const citation = await page.getByRole("dialog").innerText();
        assert(citation.includes(publications.agency.name[lang]));
        assert(citation.includes(lang === "pt" ? "choice.pt-BR.md" : "choice.md"));
        await page.keyboard.press("Escape");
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
              const comparison = page.locator("#same-size");
              await comparison.scrollIntoViewIfNeeded();
              const percentages = [
                "19.00%",
                "19.07%",
                "24.50%",
                "24.35%",
                "25.45%",
                "25.23%",
                "24.50%",
                "25.23%",
              ];
              assert.deepEqual(
                await comparison.locator("td").allTextContents(),
                percentages.map((n) => (lang === "pt" ? n.replace(".", ",") : n)),
              );
              assert(
                await comparison
                  .locator(".viewing-table")
                  .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
              );
              await snap(page, `same-size-${lang}`);
              await page.locator(".calculation").scrollIntoViewIfNeeded();
              await snap(page, `sources-${lang}`);
            }
          }
        }
      }
      if (p === "/pt" || p === "/") {
        assert.equal(await page.locator(".data-feature .measure").count(), 4);
        assert.equal(
          await page.locator(".data-feature > a").getAttribute("href"),
          `${prefix}${localize(publications.agency.path, lang)}/`,
        );
        if (small) await snap(page, "home-pt");
        await page.locator(".data-feature").scrollIntoViewIfNeeded();
        await snap(page, `data-feature-${lang}`);
      }
    }
    // Also check the new reading and charts with the other viewport in each language.
    await page.setViewportSize(small ? desktop : mobile);
    const more = [
      "matching-choices",
      "feeling-heard",
      "extinction-beliefs",
      "relationships-brazil",
      "last-item",
      "lower-prices",
      "names-in-ads",
      "workday",
    ];
    await visit(page, localize("/questions", lang));
    await page.locator("#forecasts").scrollIntoViewIfNeeded();
    await snap(page, `forecasts-alt-${lang}`);
    await layout(page, localize("/questions", lang));
    for (const slug of more) {
      const target = localize(`/data/${slug}`, lang);
      await visit(page, target);
      await page.locator(".chart").scrollIntoViewIfNeeded();
      await snap(page, `${slug}-detail-${lang}`);
      await accessibility(page);
    }
    const note = localize(publications.agency.path, lang);
    await visit(page, note);
    await page.locator("#agreement").scrollIntoViewIfNeeded();
    await snap(page, `agreement-${lang}`);
    await layout(page, note);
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
  server.close();
  server.closeAllConnections();
  await browser.close();
}
