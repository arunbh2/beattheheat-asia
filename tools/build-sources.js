/* ==========================================================
   Builds /sources/: every paper, report, dataset, organisation and
   other link the site cites, gathered from data.js and from the links
   written into the pages, with where on the site each one is used.

       node tools/build-sources.js      (build-static.js runs it too)

   Generated: add sources in data.js, not on the page.
   ========================================================== */
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), SITE = require("./site-origin.js").SITE;
const src = fs.readFileSync(path.join(ROOT, "data.js"), "utf8");
const names = [...src.matchAll(/^const ([A-Z][A-Z0-9_]*)\s*=/gm)].map(m => m[1]);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src + `\n;Object.assign(this, { ${names.join(", ")} });`, ctx);
const ONLY = require("./data-blocks.js")(); Object.assign(ctx, ONLY); names.push(...Object.keys(ONLY));   // build-only blocks (not in data.js)

// where on the site each part of data.js appears
const WHERE = [
  [/^(SYSTEMS|CONSEQUENCES|LINKS)$/, "The web"], [/^(LOOP|STORIES)/, "Vicious cycles"], [/^(LEVERS|PLAYBOOKS|PACKAGES|EVIDENCE$)/, "Actions"],
  [/^INSTITUTIONS$/, "Who can act"], [/^ORG/, "The heat network"], [/^(GLOSS|NBS_BOOK)/, "Glossary"],
  [/^(PLAN_|WORKED_|WHO_ELEMENTS|MCR2030)/, "Plan a response"], [/^AT_RISK/, "Who heat hits hardest"], [/^STALLS$/, "Why action stalls"],
  [/^(COOL_|HOME_HEATS)/, "Cooling options"], [/^LIVE_/, "Heat right now"], [/^HEATWAVE_DAY$/, "A day in a heatwave"], [/^HEATWAVES/, "Heatwaves that shaped Asia"], [/^SOCIAL_PROTECTION$/, "Who could help a household through a hot season"], [/^HEAT_VISIBILITY$/, "How heat became visible"],
  [/^CITY_/, "Your city"], [/^(ACTION_|EVIDENCE_STATUS)/, "Find practical actions"], [/^FINANCE$/, "Paying for protection"],
  [/^STRAIN$/, "Weather, work and the person"], [/^HEAT_WEEK$/, "A week in the heat"], [/^PLACE_SIM$/, "Make it work together"],
  [/^SECTION_FILMS$/, "Films"], [/^GUIDE$/, "How to use this site"]
];
const whereOf = k => (WHERE.find(([re]) => re.test(k)) || [, k.toLowerCase().replace(/_/g, " ")])[1];
const KIND = k => /^ORG/.test(k) ? "org" : /^LIVE_/.test(k) ? "data" : "ref";

const items = new Map();   // normalised url -> { url, label, kinds:Set, where:Set }
const norm = u => u.replace(/^http:/, "https:").replace(/#.*$/, "").replace(/\/$/, "");
const domainOf = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
const SKIP = new RegExp(String.raw`creativecommons\.org|opensource\.org\/license|${ORIGIN.OWN_RE}(?!\/resources\/guidance\/)|commonshade\.|forms\.(office|cloud\.microsoft)|goatcounter|fonts\.(googleapis|gstatic)`);
function add(url, label, kind, where, order, extra) {
  if (typeof url !== "string" || !/^https?:\/\//.test(url) || SKIP.test(url)) return;
  const k = norm(url); let it = items.get(k);
  if (!it) items.set(k, it = { url, label: "", kinds: new Set(), where: new Set() });
  label = String(label || "").replace(/\s+/g, " ").trim();
  if (label && (!it.label || (it.label.length < 12 && label.length > it.label.length))) it.label = label;
  it.kinds.add(kind); if (where) it.where.add(where);
  if (order != null && (it.order == null || order < it.order)) it.order = order;
  if (extra) for (const k of Object.keys(extra)) if (extra[k] != null && it[k] == null) it[k] = extra[k];
}
// walk data.js: any object with a url is a citation; its label, name, title or source names it
function walk(v, top, seen = new Set()) {
  if (!v || typeof v !== "object" || seen.has(v)) return; seen.add(v);
  if (Array.isArray(v)) { v.forEach(x => walk(x, top, seen)); return; }
  if (typeof v.url === "string") add(v.url, v.label || v.title || v.name || v.source || v.org, KIND(top), whereOf(top));
  for (const [key, x] of Object.entries(v)) {
    if (typeof x === "string" && /^https?:\/\//.test(x) && key !== "url" && key !== "archive") add(x, "", KIND(top), whereOf(top));   // an archive is a copy of its url, not a source of its own
    else walk(x, top, seen);
  }
}
names.forEach(n => { const v = ctx[n]; if (typeof v === "string") add(v, n === "NBS_BOOK" ? "Nature-Based Solutions for Cities (Edward Elgar, 2023)" : "", KIND(n), whereOf(n)); else walk(v, n); });

// HTML read from the built pages is decoded once, here, at the boundary: an href's "&amp;" becomes "&" (so a link keeps
// "level", never "amp;level"), a label's "&nbsp;" a plain space, "&lt;" a literal "<". Tags are stripped before decoding,
// so text that reads "<b>" in the page stays text. Everything is escaped once again on output (esc). Percent-encoded
// values are left as they are, and data from the JSON records is never decoded.
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "\u2013", mdash: "\u2014", hellip: "\u2026", lsquo: "\u2018", rsquo: "\u2019", ldquo: "\u201c", rdquo: "\u201d", middot: "\u00b7", rarr: "\u2192" };
function decodeHtml(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") { const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m; }
    return Object.prototype.hasOwnProperty.call(ENT, e.toLowerCase()) ? ENT[e.toLowerCase()] : m;
  }).replace(/\u00a0/g, " ");
}
// links written straight into the interactive pages and scripts
const PAGES_HTML = { "index.html": "Home page", "news/index.html": "Heat in the news", "join/index.html": "Help build Common Shade", "plan/index.html": "Plan a response",
  "together/index.html": "Make it work together", "a-week-in-the-heat/index.html": "A week in the heat", "guide/index.html": "How to use this site",
  "solutions/index.html": "Solutions library", "countries/bangladesh/index.html": "Bangladesh snapshot", "countries/nepal/index.html": "Nepal snapshot",
  "countries/sri-lanka/index.html": "Sri Lanka snapshot", "countries/thailand/index.html": "Thailand snapshot", "countries/indonesia/index.html": "Indonesia snapshot",
  "countries/india/index.html": "India snapshot", "countries/philippines/index.html": "Philippines snapshot",
  "heat-economy/index.html": "The heat economy", "heat-economy/businesses/index.html": "The heat economy: businesses", "heat-economy/money/index.html": "The heat economy: money and support",
  "heat-economy/opportunities/index.html": "The heat economy: what could come up", "heat-economy/conditions/index.html": "The heat economy: what makes markets work",
  "lancet-countdown-2026/index.html": "Lancet Countdown 2026, in plain language", "how-heat-is-reported/index.html": "How heat is reported" };
// "What the evidence connects" reaches a page after this list is made, so its links are read from the block itself
const EC = require("./build-evidence-connects.js"), ecBy = EC.published(), ecOn = EC.plan(EC.manifest(), ecBy);
for (const [f, where] of Object.entries(PAGES_HTML)) {
  if (!fs.existsSync(path.join(ROOT, f))) continue;
  const slug = f.replace(/\/?index\.html$/, "");
  const t = (fs.readFileSync(path.join(ROOT, f), "utf8").replace(EC.BLOCK, "\n") + (ecOn[slug] ? EC.block(ecOn[slug], ecBy, slug) : "")).replace(/<!--csn-->[\s\S]*?<!--\/csn-->/g, "");   // the shared header and footer (official channels) are not citations
  for (const m of t.matchAll(/<a [^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) add(decodeHtml(m[1]), decodeHtml(m[2].replace(/<[^>]+>/g, "")).replace(/\(opens in a new tab\)|↗/g, ""), "ref", where);
}
const DATA_TOOLS = [
  ["https://open-meteo.com/", "Open-Meteo: weather forecast API (live readings)", "Heat right now"],
  ["https://data.gov.sg/", "data.gov.sg: Singapore's measured wet-bulb globe temperature", "Heat right now"],
  ["https://europepmc.org/RestfulWebService", "Europe PMC REST API: new research with an Asian setting", "Heat in the news"],
  ["https://www.gdeltproject.org/", "The GDELT Project: global news monitoring", "Heat in the news"]
];
DATA_TOOLS.forEach(([u, l, w]) => add(u, l, "data", w));

// every headline and paper that has appeared on /news/ (tools/archive-news.js keeps them after they leave the live feed)
const fmtDate = d => { const t = new Date(d); return isNaN(t) ? "" : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); };
try {
  const arc = JSON.parse(fs.readFileSync(path.join(ROOT, "feeds", "archive.json"), "utf8"));
  const ts = d => -(Date.parse(d) || 0);
  arc.news.forEach(x => add(x.url, x.title, "news", "Heat in the news: headlines", ts(x.date), { meta: [x.via, x.place, fmtDate(x.date)].filter(Boolean).join(" · ") }));
  arc.research.forEach(x => add(x.url, x.title.replace(/\.$/, ""), "news", "Heat in the news: new research", ts(x.date), { meta: [x.firstAuthor && x.firstAuthor + " et al.", x.journal, x.preprint ? "preprint" : "", fmtDate(x.date)].filter(Boolean).join(" · ") }));
} catch (e) { console.warn("sources: no news archive yet"); }

// the media bibliography read on /how-heat-is-reported/ (tools/build-media.js writes articles.json)
const MEDIA = path.join(ROOT, "research", "2026-10", "media", "articles.json");
if (fs.existsSync(MEDIA)) JSON.parse(fs.readFileSync(MEDIA, "utf8")).forEach((a, i) => add(a.url, a.title, "media", "How heat is reported", i, { meta: [a.pub, a.year].join(" · ") }));
const PILOT = path.join(ROOT, "research", "2026-10", "media", "pilot", "articles.json");
const PLANG = { en: "English", ne: "Nepali", vi: "Vietnamese", si: "Sinhala", id: "Indonesian", ur: "Urdu", bn: "Bengali", tl: "Filipino", ms: "Malay", th: "Thai" };
if (fs.existsSync(PILOT)) JSON.parse(fs.readFileSync(PILOT, "utf8")).sort((a, b) => b.date.localeCompare(a.date)).forEach((a, i) =>
  add(a.url, a.language !== "en" && a.title_en ? `${a.title} (${a.title_en})` : a.title, "media", "How heat is reported", 1000 + i, { meta: [a.outlet, a.date.slice(0, 4), PLANG[a.language] || a.language].join(" · ") }));

// the Lancet Countdown 2026 report, its appendix and every reference it cites, in the report's order
const LC = path.join(ROOT, "research", "2026-10", "lancet-countdown-2026", "references.json");
if (fs.existsSync(LC)) JSON.parse(fs.readFileSync(LC, "utf8")).forEach(r => add(r.link, r.cite, "lancet", "Lancet Countdown 2026, in plain language", r.n, { no: r.n >= 1 ? r.n : null, scholar: !r.url }));

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// AIDMI's Southasiadisasters.net heat issues: their own group, in issue order, rendered with AIDMI's credit and quotes
// (tools/aidmi-corpus-text.js holds the words, shared with the Evidence map, llms-full.txt and the partner API)
const AIDMI = require("./aidmi-corpus-text.js");
AIDMI.issues().forEach((issue, order) => {
  const k = norm(issue.url), had = items.get(k);
  items.set(k, { url: issue.url, label: issue.label, kinds: new Set(["aidmi"]), where: had ? had.where : new Set(), order, aidmi: issue });
});
// the documents read on the three Fund lenses (tools/build-fund-lenses.js): their own group, those checked so far, one
// entry per address (a document already cited elsewhere keeps the pages it is cited on)
const FUNDL = require("./build-fund-lenses.js").documents(ROOT).filter(d => d.status === "checked");
const FUNDT = require("./fund-lenses-text.js");
FUNDL.forEach((d, order) => {
  const k = norm(d.url), had = items.get(k), where = had ? had.where : new Set();
  where.add(FUNDT.PAGES.find(p => `/${p.slug}/` === d.page).short);
  items.set(k, { url: d.url, label: d.title, kinds: new Set(["fund"]), where, order, meta: [d.institution, d.year, FUNDT.TIER_SHORT[d.tier]].join(" · ") });
});
// the documents read on the two system lenses in Understand (tools/build-system-lenses.js), the same way: checked only, one
// entry per address; a document already listed in another group stays there and gains the lens it is read on
const SYSL = require("./build-system-lenses.js").documents(ROOT).filter(d => d.status === "checked");
const SYST = require("./system-lenses-text.js");
SYSL.forEach((d, order) => {
  const k = norm(d.url), had = items.get(k), where = had ? had.where : new Set();
  where.add(SYST.PAGES.find(p => `/${p.slug}/` === d.page).short);
  items.set(k, had ? Object.assign(had, { where }) : { url: d.url, label: d.title, kinds: new Set(["sys"]), where, order, meta: [d.institution, d.year, SYST.TIER_SHORT[d.tier]].join(" · ") });
});
// three ADB documents on extreme heat, the references they print whose sources passed (each naming the document that
// prints it), and five institutions' heat records (tools/build-institutional-heat.js): their own group, one entry per address;
// a source already listed in another group stays there
require("./build-institutional-heat.js").documents().forEach((d, order) => {
  const k = norm(d.url), had = items.get(k), where = had ? had.where : new Set();
  if (d.where) where.add(d.where);
  items.set(k, had ? Object.assign(had, { where }) : { url: d.url, label: d.title, kinds: new Set(["ihr"]), where, order, meta: d.meta });
});
const all = [...items.values()].map(it => ({ ...it, label: it.label || domainOf(it.url), domain: domainOf(it.url),
  kind: ["aidmi", "lancet", "media", "news", "fund", "sys", "ihr", "ref", "data"].find(k => it.kinds.has(k)) || "org" }));
const sortKey = s => s.toLowerCase().replace(/^(the|a|an)\s+/, "").replace(/[^a-z0-9]/g, "");
all.sort((a, b) => (a.kind === b.kind && (a.kind === "lancet" || a.kind === "news" || a.kind === "media" || a.kind === "aidmi" || a.kind === "fund" || a.kind === "sys" || a.kind === "ihr") ? (a.order ?? 0) - (b.order ?? 0) : sortKey(a.label).localeCompare(sortKey(b.label))));
const GROUPS = [
  { id: "news", short: "from Heat in the news", kind: "news", h: "Heat in the news", p: "Every headline and new paper that has appeared on Heat in the news, newest first. The live page shows the latest two weeks of news and four months of research; this list keeps them all. Headlines are the outlets’ own; listing one is not an endorsement of its framing." },
  { id: "media", short: "news articles on heat, 2018–2026", kind: "media", h: "How heat is reported: a bibliography", p: "News articles on extreme heat in South and Southeast Asia, read on How heat is reported: 71 from a curated bibliography (2018 to 2026, newest first), then 32 from a pilot review in ten languages, each opened and checked in October 2026. Several are syndicated columns or wire stories. Headlines are the outlets’ own; listing one is not an endorsement of its framing." },
  { id: "lancet", short: "from the Lancet Countdown 2026", kind: "lancet", h: "The Lancet Countdown 2026 and its references", p: "The 2026 report of the Lancet Countdown on health and climate change, its appendix, and every reference it cites, numbered as in the report. Where a reference has no web address, the link searches for it on Google Scholar." },
  { id: "research", short: "research, reports and guidance", kind: "ref", h: "Research, reports and guidance", p: "Papers, reports, guidance, news and datasets cited as evidence anywhere on the site." },
  { id: "fund-lenses", short: "on public finance, banks and private capital", kind: "fund", h: "Public finance, banks, regulators and private capital", p: "Budgets, finance commission reports, regulators' circulars, development finance records and investors' studies read on the three Fund lenses: Public finance and procurement, Banks, microfinance and regulators, and Private capital and markets. Listed here once each document opened and its own words were found; each lens page lists every document, checked or not, with the full list as open data." },
  { id: "system-lenses", short: "on cooling markets and the food system", kind: "sys", h: "Cooling markets, refrigerants and the food system", p: "Standards, market studies, energy outlooks, crop and livestock research, cold-chain briefs and food-price studies read on the two system lenses in Understand: The cooling trap, and Food, seeds and cold chains. Listed here once each document opened and its own words were found; a document already listed in another group stays there. Each lens page lists every document, checked or not, with the full list as open data." },
  { id: "institutional-heat", short: "from three ADB documents and five institutions", kind: "ihr", h: "Three ADB documents on extreme heat, and five institutions' heat work", p: "ADB's technical assistance reports 59391-001 and 57051-001, its Working Paper 114 and Beating the Heat, then the references these documents print, listed once each source opened and the words it was checked for were found, each naming the document that prints it. Then records of heat work from ADB, AFD, the UK's Foreign, Commonwealth and Development Office, British International Investment and Australia's Department of Foreign Affairs and Trade, each with its class: heat as the principal objective, a documented heat-specific part, or heat named as context. Targets in a project document are not results; money is never added up across institutions." },
  { id: "aidmi", short: AIDMI.SHORT, kind: "aidmi", h: AIDMI.TITLE, p: `${AIDMI.INTRO} ${AIDMI.LIMITS} ${AIDMI.RIGHTS}` },
  { id: "organisations", short: "organisations", kind: "org", h: "Organisations in the heat network", p: "Organisations working on extreme heat, as listed in The heat network. Listing one does not imply its partnership, affiliation or endorsement." },
  { id: "data", short: "live data services", kind: "data", h: "Live data and tools behind the site", p: "Services the site reads from as you use it." }
];
const counts = Object.fromEntries(GROUPS.map(g => [g.kind, all.filter(x => x.kind === g.kind).length]));
GROUPS.splice(0, GROUPS.length, ...GROUPS.filter(g => counts[g.kind]));
// a title stored HTML-escaped (some Europe PMC titles carry &lt;i&gt; for italics) is decoded once and its inline
// formatting tags dropped, so it reads as words and is escaped exactly once; any other angle bracket stays as text
const title = l => decodeHtml(l).replace(/<\/?(?:i|b|em|strong|sub|sup)>/gi, "");
const li = x => `<li data-q="${esc((title(x.label) + " " + (x.meta || "") + " " + x.domain + " " + [...x.where].join(" ")).normalize("NFC").toLowerCase())}">${x.no ? `<span class="refs__no">${x.no}</span>` : ""}<a class="refs__t" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(title(x.label))}<span class="visually-hidden"> (opens in a new tab)</span></a><span class="refs__m">${[x.meta && esc(x.meta), x.scholar ? "search on Google Scholar" : esc(x.domain)].filter(Boolean).join(" · ")}</span>${x.where.size ? `<span class="refs__where">Used on: ${[...x.where].sort().map(esc).join(" · ")}</span>` : ""}</li>`;
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2316202B'/%3E%3Cpath d='M5 14 Q16 4 27 14' fill='none' stroke='%23F26430' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M9 13 V27 M23 13 V27' stroke='%23F6E7D7' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E";
const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const total = all.length;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sources and references | Common Shade</title>
  <meta name="description" content="Every paper, report, dataset and organisation cited on Common Shade, in one list you can search: ${total} sources, each with where it is used on the site.">
  <meta name="theme-color" content="#16202B">
  <link rel="canonical" href="${SITE}/sources/">
  <link rel="license" href="https://creativecommons.org/licenses/by/4.0/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Common Shade">
  <meta property="og:url" content="${SITE}/sources/">
  <meta property="og:title" content="Sources and references">
  <meta property="og:description" content="Every source cited on Common Shade, in one searchable list.">
  <meta property="og:image" content="${SITE}/images/social-share-cs.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${ICON}">
  <link rel="stylesheet" href="/fonts/fonts.css?v=1">
  <link rel="stylesheet" href="/styles.css?v=${V}">
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: "Sources and references", url: `${SITE}/sources/`, isPartOf: { "@type": "WebSite", name: "Common Shade", url: SITE + "/" }, license: "https://creativecommons.org/licenses/by/4.0/" })}</script>
</head>
<body data-page="sources">
  <a class="skip-link" href="#refs-search">Skip to the search</a>
  <header class="wkp-top">
    <div class="container wkp-top__in">
      <a class="wkp-home" href="/"><span class="wordmark__mark" aria-hidden="true"></span>COMMON SHADE<span class="visually-hidden">: back to the map</span></a>
      <nav aria-label="Elsewhere on the site"><a href="/story/#explore">The map</a><a href="/practical/">Practical actions</a><a href="/solutions/">Solutions</a><a href="/plan/">Plan a response</a><a href="/news/">Heat in the news</a><a href="/join/">Help build Common Shade</a></nav>
    </div>
  </header>
  <main class="refs">
    <div class="container has-spot">
      <svg class="spot spot--method" viewBox="0 0 260 160" aria-hidden="true" focusable="false"><g fill="none" stroke="#16202B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 150 H250" opacity=".4"/><circle cx="40" cy="60" r="7"/><circle cx="96" cy="40" r="7"/><circle cx="90" cy="100" r="7"/><circle cx="150" cy="70" r="7"/><path d="M46 57 L89 43 M45 66 L84 96 M97 47 L92 93 M103 43 L143 66 M96 98 L144 74" opacity=".6"/><circle cx="160" cy="80" r="26" stroke="#F26430"/><path d="M178 99 L200 122" stroke="#F26430" stroke-width="5"/><circle cx="226" cy="88" r="8"/><path d="M226 96 V122 M226 122 L218 150 M226 122 L234 150 M226 102.0 L208 94.0"/></g></svg>
      <p class="eyebrow">Sources and references</p>
      <h1 class="h2 refs__h">Everything we cite, <br>in one place.</h1>
      <p class="refs__intro">Every claim on Common Shade links to its source. Each entry below shows who published it and where on the site it is used.</p>
      <div class="refs__bar" role="search" aria-label="Sources">
        <label for="refs-search" class="refs__label">Search sources</label>
        <div class="refs__row">
          <input id="refs-search" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-describedby="refs-count" placeholder="WHO, wet-bulb, Akola, insurance">
          <button type="button" class="refs__clear" id="refs-clear" hidden>Clear search</button>
        </div>
        <p class="refs__count" id="refs-count" role="status" aria-live="polite">${total.toLocaleString("en")} sources</p>
      </div>
      <details class="refs__more" id="refs-browse"><summary>Browse by source type</summary>
        <nav class="refs__index" aria-label="The ${total} sources, by kind">${GROUPS.map(g => `<a href="#${g.id}" data-g="${g.id}"><b data-n="${counts[g.kind]}">${counts[g.kind].toLocaleString("en")}</b><span>${esc(g.short)}</span></a>`).join("")}</nav>
      </details>
      <details class="refs__more" id="refs-watch"><summary>Watch the introduction</summary><!--explainer-slot--><!--/explainer-slot--></details>
${GROUPS.map(g => `      <section class="refs__group" id="${g.id}" aria-labelledby="${g.id}-h">
        <h2 id="${g.id}-h">${esc(g.h)} <span class="refs__n" data-n="${counts[g.kind]}">${counts[g.kind].toLocaleString("en")}</span></h2>
        <p class="refs__note">${esc(g.p)}</p>
        <ul class="refs__list refs__list--${g.kind}">
${all.filter(x => x.kind === g.kind).map(x => "          " + (x.aidmi ? AIDMI.sourcesLi(x.aidmi, esc) : li(x))).join("\n")}
        </ul>
      </section>`).join("\n")}
    </div>
  </main>
  <footer class="wkp-foot">
    <div class="container">
      <p>Links go to the original publishers, which hold their own rights. Found a broken link or a better source? Tell us through <a href="/join/">Help build Common Shade</a>. <a href="/">Back to the map of extreme heat</a></p>
    </div>
  </footer>
  <script>
  /* search the list: case-insensitive, every word must appear (multiword AND), repeated spaces ignored, no pattern
     syntax, so punctuation is safe. Rows are only shown or hidden (never rebuilt); the overall count, each group's
     count, the links by kind and the group headings follow the same match, and one polite status says the result.
     Nothing typed is stored or sent. */
  (function () {
    "use strict";
    var q = document.getElementById("refs-search"), clear = document.getElementById("refs-clear"), count = document.getElementById("refs-count"),
        watch = document.getElementById("refs-watch"), TOTAL = ${total}, fmt = function (n) { return n.toLocaleString("en"); };
    if (!q || !count) return;
    var groups = [].slice.call(document.querySelectorAll(".refs__group")).map(function (g) {
      return { el: g, n: g.querySelector(".refs__n"), link: document.querySelector('.refs__index a[data-g="' + g.id + '"]'),
        items: [].slice.call(g.querySelectorAll(".refs__list > li")).map(function (li) { return { li: li, q: li.getAttribute("data-q") || "" }; }) };
    });
    var last = null, t = 0;
    function words() { return (q.value.normalize ? q.value.normalize("NFC") : q.value).replace(/[\\s\\u00a0]+/g, " ").trim().toLowerCase().split(" ").filter(Boolean); }
    function say(n, w) {
      count.textContent = !w.length ? fmt(TOTAL) + " sources" : n ? fmt(n) + " of " + fmt(TOTAL) + " sources match" : "No sources match your search. Try a shorter name or fewer words.";
    }
    function run() {
      var w = words(), key = w.join(" "); if (key === last) return; last = key;
      var shown = 0;
      groups.forEach(function (g) {
        var k = 0;
        g.items.forEach(function (it) {
          var ok = true; for (var i = 0; i < w.length && ok; i++) ok = it.q.indexOf(w[i]) >= 0;
          if (it.li.hidden === ok) it.li.hidden = !ok; if (ok) k++;
        });
        shown += k; g.el.hidden = !k;
        var all = +g.n.getAttribute("data-n");
        g.n.textContent = w.length ? fmt(k) + " of " + fmt(all) : fmt(all);
        if (g.link) { g.link.hidden = !k; g.link.querySelector("b").textContent = fmt(w.length ? k : all); }
      });
      clear.hidden = !q.value.length; if (watch) watch.hidden = !!w.length;
      clearTimeout(t); t = setTimeout(function () { say(shown, w); }, w.length ? 250 : 0);
    }
    q.addEventListener("input", run);
    clear.addEventListener("click", function () { q.value = ""; run(); q.focus(); });
    if (q.value) run();   // a value the browser kept on going back
  })();
  </script>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, "sources"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "sources", "index.html"), html);
require("./site-counts.js")({ sources: total, newsSources: counts.news || 0 });
console.log(`sources: ${total} (${counts.ref} references, ${counts.aidmi || 0} AIDMI heat issues, ${counts.news || 0} from the news, ${counts.media || 0} media articles, ${counts.lancet || 0} Lancet Countdown, ${counts.org} organisations, ${counts.data} data)`);
