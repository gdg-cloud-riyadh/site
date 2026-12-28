// Serve dist/ over HTTP. Cloud Run sets PORT.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

export function createSiteServer(distDir, routes = {}) {
  const base = normalize(distDir) + sep;
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      if (routes[url.pathname]) return routes[url.pathname](req, res);
      if (url.pathname === "/healthz") {
        res.writeHead(200, { "content-type": "text/plain" }).end("ok");
        return;
      }
      let file = normalize(join(distDir, decodeURIComponent(url.pathname)));
      if (!(file + sep).startsWith(base) && file !== normalize(distDir)) {
        res.writeHead(400).end("Bad request");
        return;
      }
      const info = await stat(file).catch(() => null);
      if (info?.isDirectory()) {
        if (!url.pathname.endsWith("/")) {
          res.writeHead(301, { location: `${url.pathname}/` }).end();
          return;
        }
        file = join(file, "index.html");
      }
      const body = await readFile(file);
      res.writeHead(200, {
        "content-type": TYPES[extname(file)] ?? "application/octet-stream",
        "cache-control": "public, max-age=300",
      });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = join(dirname(fileURLToPath(import.meta.url)), "dist");
  const port = Number(process.env.PORT ?? 8080);
  createSiteServer(dist).listen(port, () => console.log(`Listening on :${port}`));
}
