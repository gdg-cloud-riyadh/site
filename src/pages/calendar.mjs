import { esc, formatDate } from "../html.mjs";

const TENTATIVE_LABELS = {
  draft: "Draft — date may move",
  planned: "Planned — date may move",
};

function renderEvent(event) {
  const badgeText = TENTATIVE_LABELS[event.status];
  const badgeHtml = badgeText
    ? `<span class="badge badge-${esc(event.status)}">${esc(badgeText)}</span>`
    : "";
  const formatPart = event.format ? ` · ${esc(event.format)}` : "";
  const registerHtml = event.url
    ? `\n  <p><a href="${esc(event.url)}">Register</a></p>`
    : "";

  return `<li class="card event-card">
  <div class="event-header">
    <p class="date"><time datetime="${esc(event.date)}">${esc(formatDate(event.date))}</time>, ${esc(event.time)}${formatPart}</p>
    ${badgeHtml}
  </div>
  <h2>${esc(event.title)}</h2>
  <p>${esc(event.summary)}</p>${registerHtml}
</li>`;
}

export default {
  path: "/calendar/",
  title: "2027 Calendar",
  navLabel: "Calendar",
  description: "All upcoming 2027 GDG Cloud Riyadh events in date order.",
  render({ events2027 }) {
    const sorted = [...events2027].sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length === 0) {
      return `<p class="lead">No 2027 events are scheduled yet.</p>`;
    }
    const items = sorted.map(renderEvent).join("\n");
    return `<p class="lead">The 2027 GDG Cloud Riyadh series in date order. Dates marked draft or planned may still move.</p>
<ol class="event-list">
${items}
</ol>`;
  },
};
