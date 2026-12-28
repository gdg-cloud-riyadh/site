import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../build.mjs";
import { createSiteServer } from "../server.mjs";

let server;
let base;

before(async () => {
  const dir = await mkdtemp(join(tmpdir(), "gdg-serve-"));
  await build(dir);
  server = createSiteServer(dir);
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test("serves the home page as HTML", async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
});

test("serves the stylesheet as CSS", async () => {
  const res = await fetch(`${base}/styles.css`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/css/);
});

test("health check for Cloud Run", async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(await res.text(), "ok");
});

test("unknown paths return 404", async () => {
  const res = await fetch(`${base}/no-such-page/`);
  assert.equal(res.status, 404);
});

test("refuses path traversal", async () => {
  const res = await fetch(`${base}/..%2f..%2fpackage.json`);
  assert.notEqual(res.status, 200);
});
