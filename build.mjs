// Build the site into dist/ (or the directory given as the first argument).
import { mkdir, readFile, readdir, rm, writeFile, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { layout } from "./src/layout.mjs";
import { pages } from "./src/pages/index.mjs";

const root = dirname(fileURLToPath(import.meta.url));

export async function loadData() {
  const read = async (name) => JSON.parse(await readFile(join(root, "data", name), "utf8"));
  return {
    site: await read("site.json"),
    events2027: await read("events-2027.json"),
    pastEvents: await read("past-events.json"),
    talkBank: await read("talk-bank.json"),
    chapters: (await read("chapters.json")).chapters,
  };
}

/** Map a page path ("/", "/calendar/") to its output file. */
export function outputFile(path) {
  if (!path.startsWith("/") || !path.endsWith("/")) {
    throw new Error(`Page paths must start and end with "/": ${path}`);
  }
  return join(path.slice(1), "index.html");
}

/** Prefix site-root links with a base path, for hosts that serve the site from a subfolder. */
export function withBasePath(html, base) {
  if (!base) return html;
  const prefix = base.replace(/\/$/, "");
  return html.replace(/(href|src|action)="\/(?!\/)/g, `$1="${prefix}/`);
}

export async function build(outDir = join(root, "dist"), { dev = false } = {}) {
  const data = await loadData();
  const nav = pages.map((p) => ({ path: p.path, label: p.navLabel ?? p.title }));
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  for (const page of pages) {
    const html = layout({
      title: page.title,
      path: page.path,
      description: page.description,
      body: page.render(data),
      nav,
      site: data.site,
      dev,
    });
    const file = join(outDir, outputFile(page.path));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, withBasePath(html, process.env.BASE_PATH ?? ""));
  }

  for (const name of await readdir(join(root, "public"))) {
    await copyFile(join(root, "public", name), join(outDir, name));
  }
  return { outDir, pages: pages.map((p) => p.path) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith("--"));
  const { outDir, pages: built } = await build(dir, { dev: args.includes("--dev") });
  console.log(`Built ${built.length} page(s) into ${outDir}`);
}
