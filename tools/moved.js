"use strict";
// Old addresses that now hand over to the page that replaced them (December 2026: every job, consultancy, fellowship,
// grant, call and tender lives in one place, /opportunities/, so no listing appears twice).
// Each keeps a small index.html so old links, bookmarks and shared messages still land: it sends the reader to the new
// view at once, sends an old "#record-id" anchor to that record's own page, and shows a plain link for browsers that
// run no script. The page walkers (menu, search index, sitemap and so Markdown twins, share, weight, site check) skip
// these, since a hand-over is not a page of its own.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = require("./site-origin.js").SITE;

// rel folder (no leading slash, trailing slash) -> [where it goes, what the old page was called, what replaced it]
const MOVED = {
  "heat-economy/money/opportunities/": ["/opportunities/?view=funding", "Open calls and tenders", "Funding and RFPs in Heat Opportunities"],
  "heat-economy/money/careers/": ["/opportunities/?view=jobs", "Careers in heat resilience", "Jobs and consultancies in Heat Opportunities"]
};
// Whole folders that moved to a new address (the Heat Finance Lab, December 2026). Every page under the old folder
// becomes a hand-over to the same page under the new one, keeping the query (?case=market) and the #fragment;
// download files are copied byte for byte, so an old link to a workbook still gets the workbook, never an HTML page.
// rel old folder -> rel new folder (both without a leading slash, with a trailing slash)
const TREES = { "fund/climate-to-capital/": "fund/heat-finance-lab/" };
// accepts "heat-economy/money/careers/", "/heat-economy/money/careers/" or ".../careers/index.html"
const norm = p => String(p).split(path.sep).join("/").replace(/^\/+/, "").replace(/index\.html$/, "").replace(/([^/])$/, "$1/");
const isMoved = p => Object.prototype.hasOwnProperty.call(MOVED, norm(p)) || Object.keys(TREES).some(t => norm(p).startsWith(t));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ids: the records that have their own page under /opportunities/<id>/, so an old anchor can follow its record
function write(rel, ids) {
  const [to, was, now] = MOVED[norm(rel)];
  const list = JSON.stringify([...ids].sort()).replace(/</g, "\\u003c");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(was)} has moved · Common Shade</title>
<meta name="description" content="${esc(was)} now lives in Heat Opportunities, with every job, consultancy, fellowship, grant, call and tender in one search.">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${SITE}/opportunities/">
<script>(function(){"use strict";var ids=${list},h=(location.hash||"").slice(1);location.replace(ids.indexOf(h)>-1?"/opportunities/"+h+"/":${JSON.stringify(to)});})();</script>
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<style>body{margin:0;background:#fff;color:#16202B;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main{max-width:40rem;margin:0 auto;padding:48px 16px}h1{font-size:22px;line-height:1.15;margin:0 0 12px}a{color:inherit;text-decoration:underline;text-decoration-color:#F26430;text-underline-offset:3px;display:inline-block;padding:10px 0}</style>
</head>
<body>
<main>
<h1>${esc(was)} has moved</h1>
<p>Every job, consultancy, fellowship, grant, call and tender on Common Shade is now in one place, so nothing is listed twice.</p>
<p><a href="${esc(to)}">Go to ${esc(now)}</a></p>
<p><a href="/heat-economy/money/">The funding landscape</a></p>
</main>
</body>
</html>
`;
  const f = path.join(ROOT, norm(rel), "index.html");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

// One hand-over page for a moved folder's page: a fixed same-origin destination, query and fragment kept, no chain.
function stub(to) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>This page has moved · Common Shade</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${SITE}${esc(to)}">
<script>(function(){"use strict";location.replace(${JSON.stringify(to)}+location.search+location.hash);})();</script>
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<style>body{margin:0;background:#fff;color:#16202B;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main{max-width:40rem;margin:0 auto;padding:48px 16px}h1{font-size:22px;line-height:1.15;margin:0 0 12px}a{color:inherit;text-decoration:underline;text-decoration-color:#F26430;text-underline-offset:3px;display:inline-block;padding:10px 0}</style>
</head>
<body>
<main>
<h1>This page has moved</h1>
<p><a href="${esc(to)}">Go to the page at its new address</a></p>
</main>
</body>
</html>
`;
}
// Writes the old folder from the new one: a hand-over for every index.html, a byte copy of every download file.
// Returns the manifest [{ from, to, kind }] so a check can verify every entry.
function writeTree(oldRel) {
  const newRel = TREES[oldRel], out = [], src = path.join(ROOT, newRel), dst = path.join(ROOT, oldRel);
  fs.rmSync(dst, { recursive: true, force: true });
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name), r = path.relative(src, p).split(path.sep).join("/");
      if (e.isDirectory()) { walk(p); continue; }
      if (e.name === "index.html") {
        const to = "/" + newRel + r.replace(/index\.html$/, "");
        fs.mkdirSync(path.dirname(path.join(dst, r)), { recursive: true });
        fs.writeFileSync(path.join(dst, r), stub(to));
        out.push({ from: "/" + oldRel + r.replace(/index\.html$/, ""), to, kind: "page" });
      } else if (/^downloads\//.test(r) && !/\.md$/.test(r)) {
        fs.mkdirSync(path.dirname(path.join(dst, r)), { recursive: true });
        fs.copyFileSync(p, path.join(dst, r));
        out.push({ from: "/" + oldRel + r, to: "/" + newRel + r, kind: "file" });
      }
    }
  })(src);
  return out.sort((a, b) => a.from < b.from ? -1 : 1);
}

module.exports = { MOVED, TREES, isMoved, write, writeTree, stub };
