import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, loadData, outputFile } from "../build.mjs";
import { esc, formatDate } from "../src/html.mjs";
import { pages } from "../src/pages/index.mjs";
import calendar from "../src/pages/calendar.mjs";

test("calendar page is registered in pages with nav label Calendar", () => {
  const entry = pages.find((p) => p.path === "/calendar/");
  assert.ok(entry, "/calendar/ is not registered in src/pages/index.mjs");
  assert.equal(entry.navLabel, "Calendar");
});

test("calendar renders events sorted by date without mutating input", () => {
  const unsorted = [
    {
      date: "2027-04-27",
      time: "8:00 PM Riyadh time",
      title: "Later event",
      summary: "Happens in April.",
      format: "Online",
      status: "draft",
      url: "",
    },
    {
      date: "2027-01-26",
      time: "8:00 PM Riyadh time",
      title: "Earliest event",
      summary: "Happens in January.",
      format: "Online",
      status: "published",
      url: "https://gdg.community.dev/gdg-cloud-riyadh/",
    },
    {
      date: "2027-02-09",
      time: "10:00 PM Riyadh time",
      title: "Middle event",
      summary: "Happens in February.",
      format: "Online",
      status: "planned",
      url: "",
    },
  ];
  const originalOrder = unsorted.map((e) => e.date);

  const html = calendar.render({ events2027: unsorted });

  assert.deepEqual(
    unsorted.map((e) => e.date),
    originalOrder,
    "render should not mutate the input array",
  );
  const firstIdx = html.indexOf("Earliest event");
  const secondIdx = html.indexOf("Middle event");
  const thirdIdx = html.indexOf("Later event");
  assert.ok(firstIdx !== -1 && secondIdx !== -1 && thirdIdx !== -1);
  assert.ok(firstIdx < secondIdx && secondIdx < thirdIdx, "events are not sorted by date");
  assert.ok(html.includes(formatDate("2027-01-26")));
  assert.ok(html.includes(formatDate("2027-02-09")));
  assert.ok(html.includes(formatDate("2027-04-27")));
});

test("draft and planned events show their tentative label, published events show Register link", () => {
  const html = calendar.render({
    events2027: [
      {
        date: "2027-01-26",
        time: "8:00 PM Riyadh time",
        title: "Published talk",
        summary: "Confirmed session.",
        format: "Online",
        status: "published",
        url: "https://gdg.community.dev/events/published/",
      },
      {
        date: "2027-02-02",
        time: "8:00 PM Riyadh time",
        title: "Draft talk",
        summary: "Still being finalized.",
        format: "Online",
        status: "draft",
        url: "",
      },
      {
        date: "2027-02-09",
        time: "10:00 PM Riyadh time",
        title: "Planned talk",
        summary: "On the roadmap.",
        format: "Online",
        status: "planned",
        url: "",
      },
    ],
  });

  const items = html.match(/<li class="card event-card">[\s\S]*?<\/li>/g) ?? [];
  assert.equal(items.length, 3);

  const [publishedItem, draftItem, plannedItem] = items;

  assert.match(publishedItem, /href="https:\/\/gdg\.community\.dev\/events\/published\/"[^>]*>Register<\/a>/);
  assert.doesNotMatch(publishedItem, /class="badge/);

  assert.match(draftItem, /class="badge badge-draft"[^>]*>[^<]*Draft[^<]*<\/span>/i);
  assert.doesNotMatch(draftItem, />Register<\/a>/);

  assert.match(plannedItem, /class="badge badge-planned"[^>]*>[^<]*Planned[^<]*<\/span>/i);
  assert.doesNotMatch(plannedItem, />Register<\/a>/);
});

test("calendar escapes HTML in event fields", () => {
  const html = calendar.render({
    events2027: [
      {
        date: "2027-05-01",
        time: "8:00 PM <script>",
        title: 'Talk & "Demo" <img src=x>',
        summary: "Uses <tags> & quotes",
        format: "Online",
        status: "published",
        url: "https://example.com/?a=1&b=2",
      },
    ],
  });

  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /<img src=x>/);
  assert.ok(html.includes("Talk &amp; &quot;Demo&quot; &lt;img src=x&gt;"));
  assert.ok(html.includes("Uses &lt;tags&gt; &amp; quotes"));
  assert.ok(html.includes('href="https://example.com/?a=1&amp;b=2"'));
});

test("built site renders /calendar/ with all 2027 events and links from home page", async () => {
  const outDir = await mkdtemp(join(tmpdir(), "gdg-cal-"));
  await build(outDir);
  const { events2027 } = await loadData();
  const homeHtml = await readFile(join(outDir, outputFile("/")), "utf8");
  const calendarHtml = await readFile(join(outDir, outputFile("/calendar/")), "utf8");

  assert.ok(homeHtml.includes('href="/calendar/"'), "home page should link to /calendar/");

  const sorted = [...events2027].sort((a, b) => a.date.localeCompare(b.date));
  let lastIndex = -1;
  for (const event of sorted) {
    assert.ok(calendarHtml.includes(esc(formatDate(event.date))), `missing formatted date for ${event.title}`);
    assert.ok(calendarHtml.includes(esc(event.time)), `missing time for ${event.title}`);
    assert.ok(calendarHtml.includes(esc(event.summary)), `missing summary for ${event.title}`);
    const idx = calendarHtml.indexOf(esc(event.title));
    assert.ok(idx > lastIndex, `${event.title} is out of date order`);
    lastIndex = idx;
  }
});
