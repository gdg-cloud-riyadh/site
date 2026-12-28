// Local dev server: builds the site, serves it, and rebuilds and reloads the
// browser whenever a file in src/, data/ or public/ changes.
//   npm run dev               -> http://localhost:8080
//   PORT=8081 npm run dev     -> run one per worktree on different ports
import { watch } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createSiteServer } from "./server.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
const port = Number(process.env.PORT ?? 8080);
const clients = new Set();

// Build in a fresh process each time, so edited page modules are picked up.
function rebuild(reason) {
  const run = spawnSync(process.execPath, [join(root, "build.mjs"), dist, "--dev"], { encoding: "utf8" });
  if (run.status !== 0) {
    console.error(`Build failed:\n${run.stderr}`);
    return;
  }
  if (reason) console.log(`Rebuilt (${reason})`);
  for (const res of clients) res.write("data: reload\n\n");
}

rebuild();
const server = createSiteServer(dist, {
  "/__reload": (req, res) => {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
    res.write(": connected\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
  },
});
server.listen(port, () => console.log(`Dev server on http://localhost:${port} (watching src, data, public)`));

let timer;
for (const dir of ["src", "data", "public"]) {
  watch(join(root, dir), { recursive: true }, (_event, file) => {
    clearTimeout(timer);
    timer = setTimeout(() => rebuild(`${dir}/${file}`), 100);
  });
}
