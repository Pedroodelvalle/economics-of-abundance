import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse, type DefaultTreeAdapterTypes as Tree } from "parse5";
import sharp from "sharp";
import { basePath, language, localeOf, locales, localize } from "../src/lib/locale";
import { htmlFile, publicPaths } from "../src/lib/metadata";
import { pageUrl } from "../src/lib/paths";

function elements(node: Tree.Node, all: Tree.Element[] = []) {
  if ("tagName" in node) all.push(node);
  if ("childNodes" in node) for (const child of node.childNodes) elements(child, all);
  return all;
}
const attr = (node: Tree.Element, key: string) =>
  node.attrs.find((a) => a.name === key)?.value;
const pages = new Map<string, Set<string>>();
const edges: Array<[string, string]> = [];
const previews = new Set<string>();
const read = (name: string) => readFileSync(join("dist", name), "utf8");
const XML = read("sitemap.xml");
const urls = Array.from(XML.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
const root = new URL(urls[0] ?? "");
const mount = root.pathname.replace(/\/$/, "");
const origin = root.origin + mount;
const address = (path: string) => pageUrl(origin, path);
assert.deepEqual(new Set(urls), new Set(publicPaths.map(address)));
for (const path of [...publicPaths, "/404", "/pt/404"]) {
  const html = read(htmlFile(path, !!mount));
  const nodes = elements(parse(html));
  const tags = (tag: string) => nodes.filter((n) => n.tagName === tag);
  assert.equal(tags("h1").length, 1, `${path} needs one h1`);
  assert.equal(tags("title").length, 1, `${path} needs one title`);
  assert(
    !html.includes("<!--$!-->") && !html.includes("<!--site-"),
    `Incomplete HTML for ${path}`,
  );
  assert.equal(
    tags("html")
      .at(0)
      ?.attrs.find((a) => a.name === "lang")?.value,
    language[localeOf(path)],
  );
  if (basePath(path) === "/404") {
    assert(tags("meta").some((n) => attr(n, "content") === "noindex"));
    continue;
  }
  assert.deepEqual(
    tags("link")
      .filter((n) => attr(n, "rel") === "canonical")
      .map((n) => attr(n, "href")),
    [address(path)],
  );
  const openGraph = (property: string) =>
    tags("meta").find((node) => attr(node, "property") === property);
  const artwork = openGraph("og:image");
  const caption = openGraph("og:image:alt");
  assert(
    artwork && caption && attr(caption, "content"),
    `Missing preview metadata on ${path}`,
  );
  const url = attr(artwork, "content");
  assert(url && url.startsWith(`${origin}/media/`), `Invalid preview URL on ${path}`);
  previews.add(new URL(url).pathname.slice(mount.length));
  edges.push([path, url]);
  for (const locale of [...locales, "x-default"] as const) {
    const alt = locale === "x-default" ? locale : language[locale];
    const target = tags("link").find((n) => attr(n, "hreflang") === alt);
    assert(target, `Missing ${alt} link for ${path}`);
    assert.equal(
      attr(target, "href"),
      address(localize(basePath(path), locale === "x-default" ? "en" : locale)),
    );
  }
  const ids = new Set<string>();
  for (const n of nodes) {
    const id = attr(n, "id");
    if (id) {
      assert(!ids.has(id), `Duplicate #${id} on ${path}`);
      ids.add(id);
    }
    if (n.tagName === "img")
      for (const a of ["alt", "width", "height"])
        assert.notEqual(attr(n, a), undefined, `Missing ${a} on ${path}`);
    if (attr(n, "target") === "_blank") assert(attr(n, "rel")?.includes("noopener"));
    const link = attr(n, "href") || attr(n, "src");
    if (link) edges.push([path, link]);
    for (const img of attr(n, "srcset")?.split(",") ?? []) {
      const src = img.trim().split(" ")[0];
      if (src) edges.push([path, src]);
    }
  }
  pages.set(path, ids);
}
let refs = 0;
const linked = new Set<string>();
for (const [source, href] of edges) {
  const url = new URL(href, address(source));
  if (url.origin !== root.origin) continue;
  assert(url.pathname.startsWith(`${mount}/`), `Link outside project: ${source} → ${href}`);
  const file = url.pathname.slice(mount.length);
  const target = file.replace(/\/$/, "") || "/";
  const ids = pages.get(target);
  if (ids) {
    linked.add(target);
    if (url.hash)
      assert(
        ids.has(decodeURIComponent(url.hash.slice(1))),
        `Broken anchor ${source} → ${href}`,
      );
  } else {
    assert(
      statSync(join("dist", file), { throwIfNoEntry: false })?.isFile(),
      `Broken link ${source} → ${href}`,
    );
  }
  refs++;
}
assert.deepEqual(linked, new Set(publicPaths));
for (const image of previews) {
  const { width, height, format } = await sharp(join("dist", image)).metadata();
  assert.deepEqual([width, height, format], [1200, 630, "jpeg"], image);
}
console.log(
  `Checked ${refs} internal links and assets across ${pages.size} pages, ${previews.size} sharing images, route languages, canonical URLs and sitemap.`,
);
