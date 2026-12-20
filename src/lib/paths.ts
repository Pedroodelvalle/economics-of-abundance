// Vite serves the project at / locally and at /<repository>/ on GitHub Pages.
export const mount = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");

export function publicFile(path: string) {
  return mount + path;
}

export function directoryPath(path: string) {
  return path.endsWith("/") ? path : `${path}/`;
}

// Directory indexes avoid a dependency on a host's clean-URL rewrites.
export function pageUrl(origin: string, path: string) {
  const directory = new URL(origin).pathname !== "/";
  return origin.replace(/\/$/, "") + (directory ? directoryPath(path) : path);
}
