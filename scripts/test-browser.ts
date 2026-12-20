import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import axe from "axe-core";
import { chromium, type Locator, type Page } from "playwright-core";
import { modes } from "../src/content/community";
import { datasets } from "../src/content/datasets";
import { publications } from "../src/content/publications";
import { questions } from "../src/content/questions";
import { citation, documentLink } from "../src/lib/citation";
import { calculationCSV, csvFor } from "../src/lib/data";
import { basePath, language, localeOf, locales, localize } from "../src/lib/locale";
import { publicPaths } from "../src/lib/metadata";
import { issue, repo } from "../src/lib/site";

// Test the pre-rendered build with Pages redirects and response headers applied.
const origin = new URL(process.env.PREVIEW_URL || "http://localhost:3001").origin;
assert(
  ["127.0.0.1", "localhost", "[::1]"].includes(new URL(origin).hostname),
  "Use a local preview.",
);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const failures: string[] = [];
const desktop = { width: 1440, height: 900 };
const mobile = { width: 375, height: 812 };

async function openPage(viewport = desktop, javaScriptEnabled = true) {
  const page = await browser.newPage({
    baseURL: origin,
    viewport,
    javaScriptEnabled,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(30_000);
  page.on("pageerror", (err) => failures.push(`${page.url()} ${err.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("status of 404"))
      failures.push(`${page.url()} ${message.text()}`);
  });
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.protocol.startsWith("http") && url.origin !== origin)
      failures.push(`Unexpected remote request to ${url.origin}`);
  });
  return page;
}

async function audit(page: Page) {
  await page.evaluate(axe.source);
  const violations = await page.evaluate(async () => {
    const report = await (window as unknown as { axe: typeof axe }).axe.run(document);
    return report.violations.map(
      (v) =>
        v.id +
        " " +
        v.nodes
          .slice(0, 3)
          .map((n) => `${n.target} ${n.failureSummary}`)
          .join(", "),
    );
  });
  for (const violation of violations)
    failures.push(`${page.url()} at ${page.viewportSize()?.width}px: ${violation}`);
}

const embeddedIndicators = ["us-employment", "nvidia-data-centers", "spotify-supply"];

async function checkPages(viewport: typeof desktop) {
  const page = await openPage(viewport);
  for (const path of publicPaths) {
    const response = await page.goto(path);
    assert.equal(response?.status(), 200, path);
    await page.locator("main h1").waitFor();
    const info = await page.evaluate(async () => {
      await document.fonts.ready;
      const images = Array.from(document.images).filter((img) => !img.closest("dialog"));
      await Promise.all(
        images.map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
      return {
        lang: document.documentElement.lang,
        headings: document.querySelectorAll("h1").length,
        width: document.documentElement.scrollWidth,
        charts: document.querySelectorAll(".article-chart").length,
        opening: document.querySelector(".article .prose > p")?.getBoundingClientRect().top,
        uncentered: Array.from(
          document.querySelectorAll(
            ".reading, .prose, .article-art, .article-chart, .notes, .detailed",
          ),
        )
          .filter((el) => {
            const bounds = el.getBoundingClientRect();
            return (
              Math.abs(bounds.left + bounds.right - document.documentElement.clientWidth) >
              2
            );
          })
          .map((el) => el.className),
        hero: document.querySelector(".cover")?.getBoundingClientRect().top,
        text: document.querySelector("main")?.textContent ?? "",
        textActions: Array.from(
          document.querySelectorAll(
            'a[href^="https://github.com/"], .article-tools > button',
          ),
        )
          .filter(
            (el) =>
              el.textContent?.trim() ||
              !el.getAttribute("aria-label") ||
              !el.querySelector('svg[aria-hidden="true"]'),
          )
          .map((el) => el.outerHTML.slice(0, 180)),
      };
    });
    assert.equal(info.lang, language[localeOf(path)], path);
    assert.equal(info.headings, 1, path);
    assert.deepEqual(info.uncentered, [], path);
    assert.deepEqual(info.textActions, [], path);
    assert.doesNotMatch(info.text, /\bensaios?\b|\bessays?\b(?!\.(?:pt-BR\.)?md)/i, path);
    for (const paper of Object.keys(publications) as (keyof typeof publications)[]) {
      if (basePath(path) !== publications[paper].path) continue;
      assert(
        info.opening !== undefined && info.opening < viewport.height - 48,
        `${path} should open with readable text above the fold`,
      );
      const print = page.getByRole("button", {
        name: localeOf(path) === "pt" ? "Imprimir" : "Print",
        exact: true,
      });
      assert(await print.isVisible(), path);
      assert.equal(
        await page.locator(".article-tools > a").getAttribute("href"),
        documentLink(paper, localeOf(path)),
      );
    }
    const header = page.locator(".main-nav");
    assert.equal(
      await header.getByRole("link", { name: "GitHub" }).getAttribute("href"),
      repo,
    );
    for (const lang of locales) {
      const item = header.locator(`.languages [lang="${language[lang]}"]`);
      if (lang === localeOf(path)) {
        assert.equal(await item.getAttribute("aria-current"), "true");
      } else {
        assert.equal(await item.getAttribute("href"), localize(basePath(path), lang));
      }
    }
    if (info.width > viewport.width)
      failures.push(`${path} horizontal overflow at ${viewport.width}px`);
    if (info.hero !== undefined)
      assert(info.hero < viewport.height, `${path} cover starts below fold`);
    if (path.endsWith(publications.essay.path)) {
      assert.equal(info.charts, embeddedIndicators.length, path);
      assert.equal(await page.locator('main img[src^="/media/cover-"]').count(), 1, path);
      const scene = page.locator('.prose > p + .article-art img[src^="/media/cover-"]');
      assert.equal(await scene.count(), 1, path);
      assert.equal(await page.locator('.article-art a[href="#limitations"]').count(), 1);
    }
    await audit(page);
  }
  await page.close();
  console.log(`Checked ${publicPaths.length} routes at ${viewport.width}px.`);
}

async function download(page: Page, link: Locator, expected: string) {
  const [file] = await Promise.all([page.waitForEvent("download"), link.click()]);
  assert.equal(await file.failure(), null);
  assert.equal(await readFile(await file.path(), "utf8"), expected);
}

async function headerMenus(page: Page) {
  const nav = page.locator(".main-nav");
  const research = nav.locator("summary").filter({ hasText: "Research" });
  const about = nav.locator("summary").filter({ hasText: "About" });
  const languages = nav.locator(".languages summary");
  const expanded = nav.locator("details[open]");
  const focused = nav.locator(":focus");
  const cover = page.locator(".cover");
  const initial = await cover.boundingBox();
  await research.press("Enter");
  await audit(page);
  assert.deepEqual(await cover.boundingBox(), initial);
  await page.keyboard.press("ArrowDown");
  assert.equal(await focused.getAttribute("href"), "/research");
  await page.keyboard.press("ArrowUp");
  assert.equal(await focused.getAttribute("href"), "/questions");
  await page.keyboard.press("Escape");
  assert.equal(await expanded.count(), 0);
  assert.equal(await focused.innerText(), "Research");
  await about.click();
  assert.equal(await expanded.getByRole("link").count(), 3);
  await languages.click();
  assert.equal(await expanded.count(), 1);
  await expanded.getByRole("link", { name: "Português" }).waitFor();
  await audit(page);
  await page.locator("h1").click();
  assert.equal(await expanded.count(), 0);
  await research.press("ArrowUp");
  assert.equal(await focused.getAttribute("href"), "/questions");
  await page.keyboard.press("Tab");
  assert.equal(await expanded.count(), 0);
  assert.equal(await focused.innerText(), "About");
}

async function interactions() {
  const page = await openPage();
  // Test the text passed to the clipboard without modifying the developer's clipboard.
  await page.addInitScript(`
    Object.defineProperty(navigator, "clipboard", {
      value: { async writeText(value) { document.body.dataset.clipboard = value } }
    })
    window.print = () => { document.body.dataset.printed = "true" }
  `);
  await page.goto("/");
  await headerMenus(page);
  await page.getByRole("link", { name: "View full illustration" }).click();
  await page.locator("dialog[open] img").evaluate((img: HTMLImageElement) => img.decode());
  await audit(page);
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  // A single keyboard stop covers both the title and artwork on the front page.
  assert.equal(await page.locator(".featured a").count(), 1);
  const art = page.locator(".featured img");
  await art.scrollIntoViewIfNeeded();
  const bounds = await art.boundingBox();
  assert(bounds);
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.waitForURL(origin + publications.essay.path);
  await page.goBack();
  await page.locator(".data-feature > a").click();
  await page.waitForURL(`${origin}${publications.agency.path}`);
  assert.equal(await page.locator(".article-chart").count(), 4);
  await page.goBack();
  for (const [index, q] of questions.entries()) {
    await page.locator(`a[href="/questions#${q.id}"]`).click();
    await page.waitForURL(`${origin}/questions#${q.id}`);
    const target = page.locator(`#${q.id}`);
    await page.waitForFunction((id) => {
      const box = document.getElementById(id)?.getBoundingClientRect();
      return box && box.top >= 0 && box.top < innerHeight;
    }, q.id);
    const link = target.getByRole("link", { name: "Join discussion" });
    assert.equal(await link.getAttribute("href"), issue(index + 1));
    await page.goBack();
  }
  const nav = page.locator(".main-nav");
  await nav.locator("summary").filter({ hasText: "About" }).click();
  await nav.getByRole("link", { name: "Contribute", exact: true }).click();
  await page.waitForURL(`${origin}/contribute`);
  assert.equal(await nav.locator("details[open]").count(), 0);
  for (const mode of modes) {
    const action = page.locator(".modes").getByRole("link", { name: mode.action.en });
    const draft = new URL((await action.getAttribute("href")) ?? "");
    assert.equal(draft.origin + draft.pathname, `${repo}/issues/new`);
    assert.equal(draft.searchParams.get("title"), mode.title.en);
    assert(draft.searchParams.get("body")?.startsWith(mode.prompt.en));
  }
  await nav.locator("summary").filter({ hasText: "Research" }).click();
  await nav.getByRole("link", { name: "Articles" }).click();
  await page.waitForURL(`${origin}/research`);
  // The history entry can be ready a frame before React commits the new page.
  await page.locator(".publications").waitFor();
  for (const publication of Object.values(publications)) {
    assert.equal(await page.locator(`main a[href="${publication.path}"]`).count(), 1);
  }
  await page.getByRole("link", { name: /Read article/ }).click();
  await page.waitForURL(origin + publications.essay.path);
  await page.locator(".article .reading").waitFor();
  for (const slug of embeddedIndicators) {
    const link = page.locator(`.article-chart a[href="/data/${slug}"]`);
    assert.equal(await link.count(), 1);
  }
  const print = page.getByRole("button", { name: "Print", exact: true });
  const hint = () => print.evaluate((el) => getComputedStyle(el, "::after").display);
  await page.mouse.move(0, 0);
  assert.equal(await hint(), "none");
  await print.hover();
  assert.notEqual(await hint(), "none");
  await page.keyboard.press("Escape");
  assert.equal(await hint(), "none");
  await print.click();
  assert.equal(await page.locator("body").getAttribute("data-printed"), "true");
  await page.mouse.move(0, 0);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  assert.notEqual(await hint(), "none");
  await page.getByRole("button", { name: "Cite", exact: true }).click();
  const dialog = page.getByRole("dialog");
  assert.equal(await dialog.locator("pre").textContent(), citation("essay", "en", "text"));
  await dialog.getByRole("button", { name: "BibTeX" }).click();
  await dialog.getByRole("button", { name: "Copy citation" }).click();
  await dialog.getByText("Copied", { exact: true }).waitFor();
  const bib = citation("essay", "en", "bib");
  assert.equal(await page.locator("body").getAttribute("data-clipboard"), bib);
  await download(page, dialog.locator("a[download]"), bib);
  await audit(page);
  await page.keyboard.press("Escape");
  const contents = page.locator(".article-contents");
  await contents.locator("summary").press("Enter");
  await audit(page);
  await page.keyboard.press("ArrowDown");
  assert.equal(await contents.locator(":focus").getAttribute("href"), "#work");
  await page.keyboard.press("Escape");
  assert.equal(await contents.getAttribute("open"), null);
  await contents.locator("summary").click();
  await contents.locator("a[href='#choice']").click();
  await page.waitForURL(`${origin + publications.essay.path}#choice`);
  assert.equal(await contents.getAttribute("open"), null);
  await page.waitForFunction(
    () =>
      Math.abs(document.getElementById("choice")?.getBoundingClientRect().top ?? -999) <
      100,
  );
  await nav.locator(".languages summary").click();
  await nav.getByRole("link", { name: "Português" }).click();
  await page.waitForURL(`${origin}/pt${publications.essay.path}#choice`);
  await page.waitForFunction(
    () =>
      Math.abs(document.getElementById("choice")?.getBoundingClientRect().top ?? -999) <
      100,
  );
  await page.goto(publications.study.path);
  assert.equal(await page.locator("output").innerText(), "50%");
  const total = page.locator(".calculator-foot > span");
  assert.equal(await total.innerText(), "Total per pair · $40");
  await page.locator("#acquisition").press("Home");
  assert.equal(await page.locator("output").innerText(), "0%");
  for (let i = 0; i < 10; i++) await page.locator("#acquisition").press("ArrowRight");
  assert.equal(await page.locator("output").innerText(), "33.3%");
  assert.equal(await total.innerText(), "Total per pair · $30");
  await page.getByRole("button", { name: "Reset to baseline" }).click();
  assert.match(await page.locator("output").innerText(), /20%$/);
  await page.locator("#production").press("ArrowRight");
  assert.match(await page.locator("output").innerText(), /19.8%$/);
  await page.goto("/data");
  await page.getByRole("button", { name: "US employment", exact: true }).click();
  await page.getByRole("button", { name: "Previous year in the series" }).click();
  assert.match(await page.locator(".chart-readout").innerText(), /1990/);
  await page.locator(".hit-target").first().focus();
  assert.match(await page.locator(".chart-readout").innerText(), /1820/);
  await page.keyboard.press("ArrowRight");
  assert.match(await page.locator(".chart-readout").innerText(), /1870/);
  await page.keyboard.press("End");
  assert.match(await page.locator(".chart-readout").innerText(), /1998/);
  for (const d of datasets) {
    const group = page
      .locator(".indicator-list details")
      .filter({ has: page.locator(`[data-indicator="${d.slug}"]`) });
    if (!(await group.evaluate((el) => el.hasAttribute("open"))))
      await group.locator("summary").click();
    await page.getByRole("button", { name: d.topic.en, exact: true }).click();
    await page.getByRole("button", { name: "Table", exact: true }).click();
    assert.equal(await page.locator("table tbody tr").count(), d.rows.length);
    await download(page, page.locator(".chart a[download]"), csvFor(d, "en"));
    await page.getByRole("button", { name: "Chart", exact: true }).click();
  }
  await page.setViewportSize(mobile);
  await page.goto("/pt/questions?source=nav#attention");
  await nav.locator(".languages summary").click();
  await audit(page);
  await nav.getByRole("link", { name: "English" }).click();
  await page.waitForURL(`${origin}/questions?source=nav#attention`);
  await page.goto("/pt");
  await nav.locator(".mobile-nav summary").click();
  await audit(page);
  assert.equal(await nav.locator(".mobile-nav a:visible").count(), 6);
  await nav.getByRole("link", { name: "Dados" }).click();
  await page.waitForURL(`${origin}/pt/data`);
  assert.equal(await nav.locator("details[open]").count(), 0);
  const picker = page.getByRole("combobox", { name: "Escolher indicador" });
  for (const d of datasets) {
    await picker.selectOption({ label: d.topic.pt });
    await page.getByRole("button", { name: "Tabela", exact: true }).click();
    await download(page, page.locator(".chart a[download]"), csvFor(d, "pt"));
    assert(
      (await page.evaluate(() => document.documentElement.scrollWidth)) <= mobile.width,
      d.slug,
    );
    await page.getByRole("button", { name: "Gráfico", exact: true }).click();
  }
  await page.getByRole("link", { name: "Fontes e métodos" }).click();
  await page.waitForURL(`${origin}/pt/data/${datasets.at(-1)?.slug}`);
  for (const data of datasets) {
    if (!data.calculation) continue;
    for (const lang of ["en", "pt"] as const) {
      await page.goto(`${lang === "pt" ? "/pt" : ""}/data/${data.slug}`);
      await page.locator(".calculation summary").click();
      await download(
        page,
        page.locator(".calculation a[download]"),
        calculationCSV(data.calculation, lang),
      );
      await audit(page);
    }
  }
  await page.close();
  console.log(
    "Checked navigation, keyboard, illustration, questions, citations, calculator, chart controls and all CSV downloads.",
  );
}

async function readingMotion() {
  // Use a fresh tab each time so the browser cannot restore a previous reading position.
  for (const entry of ["home", "direct", "reduced"]) {
    const page = await openPage(entry === "direct" ? mobile : desktop);
    const paragraph = page.locator(".reading > .prose > p").nth(7);
    const scrollToParagraph = async (inset: number) => {
      await paragraph.evaluate(async (el, inset) => {
        window.scrollTo(0, (el as HTMLElement).offsetTop - innerHeight + inset);
        // Allow for the observer and the next sample of the scroll timeline.
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
      }, inset);
      return paragraph.evaluate((el) => Number(getComputedStyle(el).opacity));
    };
    await page.emulateMedia({
      reducedMotion: entry === "reduced" ? "reduce" : "no-preference",
    });
    if (entry === "home") {
      await page.goto("/");
      const initial = await page.evaluate(() => performance.timeOrigin);
      await page.locator(".featured a").click();
      await page.waitForURL(origin + publications.essay.path);
      assert.equal(
        await page.evaluate(() => performance.timeOrigin),
        initial,
        "Expected client navigation",
      );
    } else {
      await page.goto(publications.essay.path);
    }
    await paragraph.waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    });
    const entering = await scrollToParagraph(32);
    const middle = await scrollToParagraph(90);
    if (entry !== "reduced") {
      assert(
        entering > 0.5 && entering < middle && middle < 1,
        `Reading contrast via ${entry}: ${entering}, ${middle}`,
      );
    } else {
      assert.equal(entering, 1);
      assert.equal(middle, 1);
    }
    assert.equal(await scrollToParagraph(300), 1);
    assert.equal(await scrollToParagraph(32), 1, "Rereading must not replay the entrance");
    await page.close();
  }
  console.log("Checked scroll-linked reading, rereading and reduced motion.");
}

async function fallbackPages() {
  for (const js of [true, false]) {
    const page = await openPage(mobile, js);
    for (const path of [
      "/unknown",
      "/pt/unknown",
      "/data/unknown",
      "/pt/research/unknown",
    ]) {
      const response = await page.goto(path);
      assert.equal(
        response?.status(),
        404,
        "Start the production preview with npm run preview",
      );
      assert.equal(
        await page.locator("h1").innerText(),
        localeOf(path) === "pt" ? "Página não encontrada" : "Page not found",
      );
    }
    if (!js) {
      await page.goto("/");
      const nav = page.locator(".main-nav");
      await nav.locator(".languages summary").click();
      await nav.getByRole("link", { name: "Português" }).click();
      await page.waitForURL(`${origin}/pt`);
      await nav.locator(".mobile-nav summary").click();
      assert(await nav.getByRole("link", { name: "Contribuir" }).isVisible());
      await nav.getByRole("link", { name: "Textos" }).click();
      await page.locator(`main a[href="/pt${publications.manuscript.path}"]`).click();
      assert.equal(await page.locator(".prose .formula").count(), 1);
      assert.equal(await page.locator("#references").count(), 1);
      await nav.locator(".mobile-nav summary").click();
      await nav.getByRole("link", { name: "Dados" }).click();
      const indicators = page.locator(".data-index a");
      assert.equal(await indicators.count(), datasets.length);
      await indicators.last().click();
      await page.waitForURL(`${origin}/pt/data/${datasets.at(-1)?.slug}`);
    }
    await page.close();
  }
  console.log(
    "Checked static reading and localized error pages, including without JavaScript.",
  );
}

try {
  // Keep only one browser page active, especially during image decoding and axe scans.
  await checkPages(desktop);
  await checkPages(mobile);
  await interactions();
  await readingMotion();
  await fallbackPages();
  assert.deepEqual(failures, []);
  console.log("No runtime errors or automated accessibility violations.");
} finally {
  await browser.close();
}
