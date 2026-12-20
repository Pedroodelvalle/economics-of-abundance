import { createRouter, type RouterHistory } from "@tanstack/react-router";
import { directoryPath, mount } from "./lib/paths";
import { routeTree } from "./routeTree.gen";

export function createSiteRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    basepath: mount || "/",
    rewrite: mount
      ? {
          input: ({ url }) => {
            url.pathname = url.pathname.replace(/\/$/, "") || "/";
            return url;
          },
          output: ({ url }) => {
            url.pathname = directoryPath(url.pathname);
            return url;
          },
        }
      : undefined,
    // Static HTML cannot run the router’s inline restoration script under our CSP.
    scrollRestoration: !import.meta.env.SSR,
    defaultPreload: "intent",
    trailingSlash: "never",
  });
}
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createSiteRouter>;
  }
}
