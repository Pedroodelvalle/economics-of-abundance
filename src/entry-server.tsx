import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { renderToString } from "react-dom/server";
import { escapeHtml } from "./build/files";
import { headTags } from "./lib/metadata";
import { directoryPath, mount, publicFile } from "./lib/paths";
import { createSiteRouter } from "./router";

export { staticFiles } from "./build/files";
export { publicPaths } from "./lib/metadata";
export { mount };

export async function render(path: string) {
  const initial = publicFile(mount ? directoryPath(path) : path);
  const router = createSiteRouter(createMemoryHistory({ initialEntries: [initial] }));
  await router.load();
  if (!router.state.matches.length) throw new Error(`No rendered route for ${initial}`);
  const body = renderToString(<RouterProvider router={router} />);
  const head = headTags(path, import.meta.env.VITE_SITE_URL)
    .map(({ name, attributes, text }) => {
      const attrs = Object.entries(attributes)
        .map(([key, value]) => ` ${key}="${escapeHtml(value)}"`)
        .join("");
      const open = `<${name} data-page-head=""${attrs}>`;
      return text === undefined
        ? open
        : `${open}${name === "script" ? text : escapeHtml(text)}</${name}>`;
    })
    .join("\n    ");
  return { body, head, routeIds: router.state.matches.map((m) => m.routeId) };
}
