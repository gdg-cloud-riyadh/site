// Checks every page in the registry. New pages are covered automatically.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, outputFile } from "../build.mjs";
import { pages } from "../src/pages/index.mjs";

let outDir;
const html = {};

before(async () => {
  outDir = await mkdtemp(join(tmpdir(), "gdg-site-"));
  await build(outDir);
  for (const p of pages) html[p.path] = await readFile(join(outDir, outputFile(p.path)), "utf8");
});

test("page paths are unique and well formed", () => {
  const paths = pages.map((p) => p.path);
  assert.equal(new Set(paths).size, paths.length, "duplicate page path");
  for (const p of paths) assert.match(p, /^\/([a-z0-9-]+\/)*$/, `bad path ${p}`);
});

for (const page of pages) {
  test(`${page.path} has a title, one h1 and the full nav`, () => {
    const doc = html[page.path];
    assert.match(doc, /<title>[^<]+<\/title>/);
    assert.equal((doc.match(/<h1[\s>]/g) ?? []).length, 1, "expected exactly one <h1>");
    for (const other of pages) {
      assert.ok(doc.includes(`href="${other.path}"`), `nav is missing a link to ${other.path}`);
    }
    assert.ok(doc.includes('aria-current="page"'), "the current page is not marked in the nav");
  });

  test(`${page.path} has no broken internal links`, async () => {
    const hrefs = [...html[page.path].matchAll(/(?:href|src|action)="(\/[^"#?]*)/g)].map((m) => m[1]);
    for (const href of hrefs) {
      const file = href.endsWith("/") ? join(outDir, href, "index.html") : join(outDir, href);
      await access(file).catch(() => assert.fail(`${page.path} links to ${href}, which was not built`));
    }
  });

  test(`${page.path} escapes data (no raw template leftovers)`, () => {
    assert.doesNotMatch(html[page.path], /\$\{|undefined|\[object Object\]/);
  });
}

test("home page shows the next upcoming event when there is one", async () => {
  const { loadData } = await import("../build.mjs");
  const { events2027 } = await loadData();
  const today = new Date().toISOString().slice(0, 10);
  if (events2027.some((e) => e.date >= today)) assert.match(html["/"], /Next event/);
});
