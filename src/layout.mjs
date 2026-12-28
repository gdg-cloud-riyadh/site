import { esc } from "./html.mjs";

/**
 * Wrap page content in the shared layout.
 * @param {object} opts
 * @param {string} opts.title   page title, shown in <title> and as the <h1>
 * @param {string} opts.path    the page's own path, e.g. "/" or "/calendar/"
 * @param {string} opts.body    HTML for the page content (already escaped)
 * @param {Array<{path:string,label:string}>} opts.nav  links for the site nav
 * @param {object} opts.site    data/site.json
 */
export function layout({ title, path, body, nav, site, description, dev = false }) {
  const links = nav
    .map((item) => {
      const current = item.path === path ? ' aria-current="page"' : "";
      return `<li><a href="${esc(item.path)}"${current}>${esc(item.label)}</a></li>`;
    })
    .join("");
  const fullTitle = path === "/" ? site.name : `${title} | ${site.name}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description ?? site.tagline)}">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<header class="site-header">
  <a class="brand" href="/">${esc(site.name)}</a>
  <nav aria-label="Main"><ul>${links}</ul></nav>
</header>
<main>
<h1>${esc(title)}</h1>
${body}
</main>
<footer class="site-footer">
  <p>${esc(site.name)} is an independent, volunteer-run Google Developer Group.
  Events are listed on <a href="${esc(site.chapterUrl)}">gdg.community.dev</a>.</p>
</footer>
${dev ? '<script>new EventSource("/__reload").onmessage = () => location.reload();</script>' : ""}
</body>
</html>
`;
}
