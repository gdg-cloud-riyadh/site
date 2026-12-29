import { esc, formatDate } from "../html.mjs";

function renderEvent(event) {
  const links = [
    { href: event.url, label: "Event page" },
    { href: event.slides, label: "Slides" },
    { href: event.recording, label: "Recording" },
  ]
    .map((link) => ({ href: String(link.href ?? "").trim(), label: link.label }))
    .filter((link) => link.href !== "");

  const linksHtml =
    links.length > 0
      ? `\n      <ul class="event-links">${links
          .map((link) => `<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`)
          .join("")}</ul>`
      : "";

  const formatHtml = event.format
    ? `<span class="badge">${esc(event.format)}</span>`
    : "";

  return `  <li>
    <article class="card event-card">
      <div class="event-meta">
        <time class="date" datetime="${esc(event.date)}">${esc(formatDate(event.date))}</time>
        ${formatHtml}
      </div>
      <h2>${esc(event.title)}</h2>${linksHtml}
    </article>
  </li>`;
}

export default {
  path: "/events/",
  title: "Past events",
  navLabel: "Past events",
  description: "Past sessions hosted by GDG Cloud Riyadh.",
  render({ pastEvents }) {
    const sorted = [...pastEvents].sort((a, b) => b.date.localeCompare(a.date));
    if (sorted.length === 0) {
      return `<p class="lead">No past events listed yet.</p>`;
    }
    return `<p class="lead">Sessions hosted by GDG Cloud Riyadh, newest first.</p>
<ol class="event-list">
${sorted.map(renderEvent).join("\n")}
</ol>`;
  },
};
