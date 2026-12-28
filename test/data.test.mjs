// Keeps the JSON data honest, so pages can trust it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadData } from "../build.mjs";

const data = await loadData();
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const httpsOrEmpty = (v) => v === "" || /^https:\/\/\S+$/.test(v);

test("2027 events have a date, title, summary and a known status", () => {
  for (const e of data.events2027) {
    assert.match(e.date, isoDate, e.title);
    assert.ok(e.date.startsWith("2027-"), `${e.title} is not in 2027`);
    assert.ok(e.title && e.summary && e.time, `missing fields on ${e.date}`);
    assert.ok(["published", "draft", "planned"].includes(e.status), `bad status on ${e.title}`);
    assert.ok(httpsOrEmpty(e.url), `bad url on ${e.title}`);
    if (e.status === "published") assert.ok(e.url, `${e.title} is published but has no url`);
  }
});

test("past events have a date, title and valid links", () => {
  for (const e of data.pastEvents) {
    assert.match(e.date, isoDate, e.title);
    assert.ok(e.title, `missing title on ${e.date}`);
    for (const key of ["url", "slides", "recording"]) assert.ok(httpsOrEmpty(e[key]), `bad ${key} on ${e.title}`);
  }
});

test("talk bank entries have a title, description and https links", () => {
  for (const t of data.talkBank) {
    assert.ok(t.title && t.description && t.level && t.length, `incomplete talk: ${t.title}`);
    assert.ok(Array.isArray(t.links) && t.links.length > 0, `${t.title} has no links`);
    for (const l of t.links) assert.ok(l.label && /^https:\/\//.test(l.url), `bad link on ${t.title}`);
  }
});

test("chapters sit inside Saudi Arabia", () => {
  assert.ok(data.chapters.length > 0);
  for (const c of data.chapters) {
    assert.ok(c.name && c.city, "chapter needs a name and city");
    assert.ok(c.lat > 16 && c.lat < 33 && c.lng > 34 && c.lng < 56, `${c.name} is outside Saudi Arabia`);
    assert.ok(["city", "campus"].includes(c.type), `bad type on ${c.name}`);
  }
});
