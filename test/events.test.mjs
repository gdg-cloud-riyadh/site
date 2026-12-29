import { test, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, loadData, outputFile } from "../build.mjs";
import { pages } from "../src/pages/index.mjs";
import eventsPage from "../src/pages/events.mjs";

let homeHtml;
let eventsHtml;
let data;

before(async () => {
  const outDir = await mkdtemp(join(tmpdir(), "gdg-events-"));
  await build(outDir);
  homeHtml = await readFile(join(outDir, outputFile("/")), "utf8");
  eventsHtml = await readFile(join(outDir, outputFile("/events/")), "utf8");
  data = await loadData();
});

test("/events/ is registered in the page index and linked from the home page nav", () => {
  const registered = pages.find((p) => p.path === "/events/");
  assert.ok(registered, "/events/ should be registered in src/pages/index.mjs");
  assert.equal(registered.navLabel, "Past events");
  assert.match(homeHtml, /<nav[^>]*>[\s\S]*href="\/events\/"[^>]*>Past events<\/a>/);
});

test("sorts past events newest first without mutating input", () => {
  const input = [
    {
      date: "2025-03-10",
      title: "Older session",
      format: "Online",
      url: "https://example.com/older",
      slides: "",
      recording: "",
    },
    {
      date: "2026-11-05",
      title: "Newest session",
      format: "In person",
      url: "https://example.com/newest",
      slides: "",
      recording: "",
    },
    {
      date: "2026-01-15",
      title: "Middle session",
      format: "Online",
      url: "https://example.com/middle",
      slides: "",
      recording: "",
    },
  ];
  const originalOrder = input.map((e) => e.date);

  const html = eventsPage.render({ pastEvents: input });

  assert.deepEqual(input.map((e) => e.date), originalOrder, "input array should not be mutated");
  const newestIdx = html.indexOf("Newest session");
  const middleIdx = html.indexOf("Middle session");
  const olderIdx = html.indexOf("Older session");
  assert.ok(newestIdx !== -1 && middleIdx !== -1 && olderIdx !== -1);
  assert.ok(newestIdx < middleIdx && middleIdx < olderIdx, "events must render newest first");
});

test("built /events/ page lists data/past-events.json newest first with date and format", () => {
  const expected = [...data.pastEvents].sort((a, b) => b.date.localeCompare(a.date));
  let lastIdx = -1;
  for (const event of expected) {
    const idx = eventsHtml.indexOf(event.title);
    assert.ok(idx > lastIdx, `expected "${event.title}" to appear after previous event`);
    lastIdx = idx;
    assert.ok(eventsHtml.includes(`datetime="${event.date}"`), `missing datetime for ${event.title}`);
    assert.ok(eventsHtml.includes(event.format), `missing format for ${event.title}`);
  }
});

test("omits slides link when slides is empty, and renders no empty links", () => {
  const html = eventsPage.render({
    pastEvents: [
      {
        date: "2026-08-01",
        title: "No slides event",
        format: "Online",
        url: "https://example.com/event",
        slides: "",
        recording: "",
      },
    ],
  });

  assert.match(html, /<a href="https:\/\/example\.com\/event">Event page<\/a>/);
  assert.doesNotMatch(html, />Slides</);
  assert.doesNotMatch(html, />Recording</);
  assert.doesNotMatch(html, /href=""/);
});

test("renders event page, slides, and recording links when all are provided", () => {
  const html = eventsPage.render({
    pastEvents: [
      {
        date: "2026-08-01",
        title: "Complete event",
        format: "In person",
        url: "https://example.com/event",
        slides: "https://example.com/slides",
        recording: "https://example.com/recording",
      },
    ],
  });

  assert.match(html, /<a href="https:\/\/example\.com\/event">Event page<\/a>/);
  assert.match(html, /<a href="https:\/\/example\.com\/slides">Slides<\/a>/);
  assert.match(html, /<a href="https:\/\/example\.com\/recording">Recording<\/a>/);
});

test("omits link list when all links are empty and escapes HTML in fields", () => {
  const html = eventsPage.render({
    pastEvents: [
      {
        date: "2026-08-01",
        title: `Cloud & <script>alert("xss")</script>`,
        format: "Online",
        url: "",
        slides: "",
        recording: "",
      },
    ],
  });

  assert.doesNotMatch(html, /<ul class="event-links">/);
  assert.doesNotMatch(html, /<script>/);
  assert.ok(html.includes("Cloud &amp; &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"));
});
