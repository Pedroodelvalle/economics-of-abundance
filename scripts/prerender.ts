import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "vite";
import { language, localeOf } from "../src/lib/locale";
import { htmlFile } from "../src/lib/metadata";

const entry: typeof import("../src/entry-server") = await import(
  pathToFileURL(resolve("dist-ssr/entry-server.js")).href
);
const template = await readFile("dist/index.html", "utf8");
const manifest: Manifest = JSON.parse(await readFile("dist/.vite/manifest.json", "utf8"));

async function write(file: string, content: string) {
  const target = resolve("dist", file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
}
function routePreloads(ids: string[]) {
  const result = new Set<string>();
  const seen = new Set<string>();
  const visit = (key: string) => {
    const chunk = manifest[key];
    if (!chunk || seen.has(key)) return;
    seen.add(key);
    if (!template.includes(`"${entry.mount}/${chunk.file}"`))
      result.add(`<link rel="modulepreload" crossorigin href="${entry.mount}/${chunk.file}">`);
    for (const dep of chunk.imports ?? []) visit(dep);
  };
  for (const routeId of ids) {
    const file = `src/routes${routeId}${routeId.endsWith("/") ? "index" : ""}.tsx`;
    for (const key of Object.keys(manifest))
      if (key.startsWith(`${file}?tsr-split=`)) visit(key);
  }
  return Array.from(result).join("\n    ");
}

for (const path of [...entry.publicPaths, "/404", "/pt/404"]) {
  const { head, body, routeIds } = await entry.render(path);
  const preloads = body.match(/^(?:<link [^>]*\/>)+/)?.[0] ?? "";
  const html = template
    .replace('lang="en"', `lang="${language[localeOf(path)]}"`)
    .replace("<!--site-head-->", () =>
      [head, preloads, routePreloads(routeIds)].join("\n    "),
    )
    .replace("<!--site-body-->", () => body.slice(preloads.length));
  await write(htmlFile(path, !!entry.mount), html);
}
const staticFiles = entry.staticFiles();
await Promise.all([...staticFiles].map(([path, text]) => write(path.slice(1), text)));
console.log(
  `Rendered ${entry.publicPaths.length} public pages, both 404s and ${staticFiles.size} supporting files.`,
);
