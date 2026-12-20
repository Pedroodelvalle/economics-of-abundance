import type { Plugin } from "vite";

export function serveStaticFiles(): Plugin {
  return {
    name: "research-static-files",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0] || "/";
        if (!/\.(xml|csv|txt)$/.test(path)) return next();
        try {
          const { staticFiles } = await server.ssrLoadModule("/src/build/files.ts");
          const body = staticFiles().get(path);
          if (body === undefined) return next();
          const mime = path.endsWith(".xml")
            ? "application/xml"
            : path.endsWith(".csv")
              ? "text/csv"
              : "text/plain";
          res.setHeader("Content-Type", `${mime}; charset=utf-8`);
          res.end(body);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
