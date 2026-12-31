// Puts the one site navigation (tools/site-nav.js) on every page, the home page included: header, menu panels, search,
// paths by role, the path card on pages that are a stop on a path, and the footer with its citation.
// Safe to run again: everything it adds sits between <!--csn--> markers and is replaced, not duplicated.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs");
const path = require("path");
const NAV = require("./site-nav.js");
const SHARE = require("./share-text.js");
const VISITS = require("./build-visits.js");
const ROOT = path.join(__dirname, "..");
// the live ticker: same look as the home page's, with its rules copied from styles.css so it also works on the light text pages
const STYLES = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
// a page that loads styles.css has those rules already, so it carries only the first line (TICKER_BASE)
const TICKER_BASE = ".ticker{--canvas:#FAF7F2;--orange:#F26430;--gutter:clamp(16px,3.5vw,40px);font-family:\"Hanken Grotesk\",\"Hanken fallback\",\"Segoe UI\",Roboto,Arial,sans-serif;line-height:1.4}";
const TICKER_CSS = TICKER_BASE +
  (STYLES.match(/\/\* live temperature ticker, above the header \*\/[\s\S]*?\.ticker__lv--2 \{[^}]*\}/) || [""])[0].replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*([{};])\s*/g, "$1").replace(/([{;][\w-]+): /g, "$1:");
const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
// the header's styles sit in every page, so their comments stay in the source and out of what readers download
const LEAN = css => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n");
const TICKER = `<div class="ticker" id="cs-ticker" role="region" aria-label="Live temperatures in Asian cities" hidden>
  <a class="ticker__k" href="/story/#heat-now"><span class="ticker__dot" aria-hidden="true"></span>Live</a>
  <div class="ticker__view"><p class="ticker__wait" data-ticker-wait>Loading live readings…</p><div class="ticker__track" id="cs-ticker-track"></div></div>
  <button type="button" class="ticker__pause" id="cs-ticker-pause" aria-pressed="false" hidden>Pause</button>
</div>
<script>/* the ticker holds its line from the first paint when the page can fetch readings, so nothing below it moves when they arrive */if(window.fetch&&window.Promise)document.getElementById("cs-ticker").hidden=false</script>
`;
// without a script: the section names become plain links to their hub pages, Search goes to the Sources page and Start here
// to the paths page, and below 1024px the four sections sit on their own row under the brand
const NOSCRIPT = `<noscript><style>.csn__gb,.csn__burger,.csn__search,.csn__start,.csn__panel,.csn__sheet,.csn__scrim{display:none!important}.csn__gl{display:inline-flex!important;align-items:center;min-height:44px;padding:0 12px;font-weight:650}.csn__nj{display:inline-flex!important;align-items:center;min-height:44px;padding:0 10px;font-weight:650}.csn__nj--start{background:#F26430;color:#16202B;border-radius:999px;padding:0 16px;text-decoration:none}@media (max-width:1023.98px){.csn__in{flex-wrap:wrap}.csn__tools{flex-wrap:wrap;flex-shrink:1;min-width:0;justify-content:flex-end}.csn__nj{white-space:normal}.csn__main{display:block!important;flex:1 0 100%;order:3;height:auto}.csn__groups{display:flex!important;flex-wrap:wrap;height:auto}.csn__groups>li{height:auto}.csn__map span,.csn__signals span{display:inline}}</style></noscript>`;
const UPDATED = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
// pages that show no date of addition or update (the owner's decision for the El Niño guide, November 2026)
const UNDATED = new Set(["/el-nino-and-cities/", "/print/el-nino-worksheet/", "/el-nino/", "/print/el-nino-briefing/"]);
// every page's share record, for the build's coverage note
const SHARED = [];
const SHARE_JS = `/share.js?v=${V}`;
// pages with no share panel: the error page (its tags stay, so a pasted broken link still previews calmly)
const NO_SHARE = /^\/(404|my)\//;   // /my/ is a reader's own workspace: nothing on it is for sharing
const SKIP = new Set(["node_modules", ".git", "research", "tools", "docs", "images", "media", "feeds"]);

// the homepage (/) takes the shared header like any page; the five-act story (/story/) keeps its own opening (applyHome)
const STORY = path.join(ROOT, "story");
function pages(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !(dir === ROOT && SKIP.has(e.name)) && !(e.name === "node_modules" || e.name === ".git")) pages(path.join(dir, e.name), out);
    else if (e.name === "index.html" && dir !== ROOT && dir !== STORY && !require("./moved.js").isMoved(path.relative(ROOT, dir))) out.push(path.join(dir, e.name));   // hand-overs (tools/moved.js) stay bare
  }
  return out;
}

const strip = s => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const decode = s => s.replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"');

// when each page's own content last changed (not the menu, the footer or the build date), so a returning reader can be
// told, gently, that a page has changed since their last visit. Kept in data/site/page-versions.json.
const crypto = require("crypto");
const VERS_FILE = path.join(ROOT, "data", "site", "page-versions.json");
const VERS = fs.existsSync(VERS_FILE) ? JSON.parse(fs.readFileSync(VERS_FILE, "utf8")) : {};
const TODAY = new Date().toISOString().slice(0, 10);
function changedOn(pathname, html) {
  const m = html.match(/<main[\s\S]*<\/main>/); if (!m) return "";
  const body = m[0].replace(/<!--csn-->[\s\S]*?<!--\/csn-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/\s+/g, " ")
    .split(`Common Shade is ${ORIGIN.BETA}.`).join(`Common Shade is in beta, currently at ${ORIGIN.ID_HOST}.`).split(ORIGIN.HOST).join(ORIGIN.ID_HOST); // the site moving to another address is not a change to a page's content
  const h = crypto.createHash("sha1").update(body).digest("hex").slice(0, 16), v = VERS[pathname];
  // t: the page's words alone, as a sorted set (no tags, attributes or order), so a change of layout only (a wrapper,
  // a moved film, a template marker) keeps the date the page's own content last changed (Phase 2, December 2026)
  const words = [...new Set(body.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || [])].sort().join(" ");
  const t = crypto.createHash("sha1").update(words).digest("hex").slice(0, 16);
  if (!v) VERS[pathname] = { hash: h, changed: "2026-10-01", t };
  else if (v.hash !== h) VERS[pathname] = { hash: h, changed: v.t && v.t === t ? v.changed : TODAY, t };
  else if (v.t !== t) VERS[pathname] = { hash: h, changed: v.changed, t };
  return VERS[pathname].changed;
}
const TPL = require("./page-templates.js");
const descOf = html => { const d = html.match(/<meta name="description" content="([^"]*)"/); if (!d) return ""; const t = decode(d[1]).replace(/&#x27;/g, "’");
  const first = t.split(/(?<=[.!?])\s+/)[0]; return first.length > 30 ? first : t; };
const NO_END = /^\/(print\/|404\/|join\/|my\/)/;

function titleOf(html) {
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  let t = h1 ? strip(h1[1]) : "";
  if (!t || t.length > 70) {
    const tt = html.match(/<title>([\s\S]*?)<\/title>/);
    t = tt ? strip(tt[1]).replace(/\s*\|\s*Common Shade\s*$/, "").split(" · ")[0] : t;
  }
  t = decode(t);
  return t.length > 70 ? t.slice(0, 67).replace(/\s+\S*$/, "") + "…" : t;
}

// The menu's script (NAV.JS) is one shared file, /menu.js, so a page carries one line instead of a 39 KB copy and a reader
// downloads it once (December 2026: 49 MB less on the published site; docs/platform-capacity.md). It stands where the copy
// stood and is neither deferred nor async, so it runs at the same moment and in the same order. The homepage and /story/ keep
// their own copy: the front door has nothing to wait for, and the systems map's page is left as it is.
// SHARE_MENU false and a rebuild put the copy back in every page and remove the file.
// If the file does not arrive, the header shows the plain links that readers without scripts get (NOSCRIPT above).
const MENU_FAIL = "for(var n=document.head.querySelectorAll('noscript'),i=0;i<n.length;i++)if(/csn__nj/.test(n[i].textContent))document.head.insertAdjacentHTML('beforeend',n[i].textContent)";
const SHARE_MENU = true, MENU_FILE = path.join(ROOT, "menu.js");
const menuScript = pathname => SHARE_MENU && pathname !== "/" ? `<script src="/menu.js?v=${V}" onerror="${MENU_FAIL}"></script>` : `<script>${NAV.JS}</script>`;

function apply(file, pn) {
  let html = fs.readFileSync(file, "utf8");
  const pathname = pn || "/" + path.relative(ROOT, path.dirname(file)).split(path.sep).join("/") + "/";
  // what this page offers when shared, read before an earlier run is undone (tools/share-text.js)
  // (folders that start with a dot are not served by GitHub Pages: their own tags are left alone)
  const unserved = /^\/\./.test(pathname), noShare = unserved || NO_SHARE.test(pathname), share = SHARE.resolve(pathname, html);
  if (!noShare) SHARED.push(share);
  // undo an earlier run
  html = html.replace(/<!--csn-->[\s\S]*?<!--\/csn-->\n?/g, "");
  if (!unserved) html = SHARE.stripSocial(html);
  const title = titleOf(html);

  // styles, the small menu script and the one set of social tags, once, in the head
  html = html.replace("</head>", () => `<!--csn--><style id="csn-css">${LEAN(`${NAV.CSS}\n${/<link[^>]+href="\/styles\.css/.test(html) ? TICKER_BASE : TICKER_CSS}`)}</style>${NOSCRIPT}${unserved ? "" : SHARE.head(share, noShare ? "" : SHARE_JS)}<!--/csn-->\n</head>`);
  // "Share this page" just under the page title (the same button closes the page, in the ending)
  // a printable sheet keeps the sheet itself clean: its button joins the page tools above the sheet
  const tools = /^\/print\/./.test(pathname) && /<nav class="tools"[^>]*>[\s\S]*?<\/nav>/.test(html);
  if (!noShare && tools) html = html.replace(/(<nav class="tools"[^>]*>[\s\S]*?)(<\/nav>)/, (m, a, b) => `${a}<!--csn-->${SHARE.BUTTON("top")}<!--/csn-->${b}`);
  // a page that marks where its share button belongs (<!--cs-share-->, the template openings) gets it there, so the
  // button never stands between a title and the search field or first decision; otherwise just under the title
  else if (!noShare && /<!--cs-share-->/.test(html)) html = html.replace("<!--cs-share-->", () => `<!--cs-share--><!--csn--><p class="cs-sh-top">${SHARE.BUTTON("top")}</p><!--/csn-->`);
  else if (!noShare && pathname !== "/") html = html.replace(/(<main[\s\S]*?<h1\b[\s\S]*?<\/h1>)/, m => `${m}<!--csn--><p class="cs-sh-top">${SHARE.BUTTON("top")}</p><!--/csn-->`);
  // the page template (tools/page-templates.js): data-cs-template and data-cs-variant on <main> of every migrated route,
  // data-cs-hub on the four hubs; read from the registry at build time, never from the page or its address at run time
  html = html.replace(/<main\b([^>]*)>/, (m, a) => {
    a = a.replace(/\sdata-cs-(?:template|variant|hub)="[^"]*"/g, "");
    const k = TPL.marker(pathname), r = TPL.ROUTES[pathname], hub = r && r.status === "hub";
    return `<main${a}${k ? ` data-cs-template="${k.template}"${k.variant ? ` data-cs-variant="${k.variant}"` : ""}` : ""}${hub ? ` data-cs-hub="${pathname.slice(1, -1)}"` : ""}>`;
  });

  // the header: replace the page's old site header if it has one, otherwise put it straight after <body> (or its skip link)
  const head = `<!--csn-->${TICKER}${NAV.header(pathname, title)}<!--/csn-->`;
  const mainAt = html.search(/<main[\s>]/);
  const hAt = html.search(/<header[\s>]/);
  if (hAt > -1 && (mainAt === -1 || hAt < mainAt)) {
    const end = html.indexOf("</header>", hAt) + "</header>".length;
    html = html.slice(0, hAt) + head + html.slice(end);
  } else {
    html = html.replace(/(<body[^>]*>\s*(?:<a class="skip-link"[^>]*>[\s\S]*?<\/a>\s*)?)/, m => `${m}${head}\n`);
  }
  // a skip link for pages that have none
  if (!/class="(skip-link|csn-skip)"/.test(html.replace(/<!--csn-->[\s\S]*?<!--\/csn-->/g, ""))) {
    if (!/<main[^>]*\bid=/.test(html)) html = html.replace(/<main(?=[\s>])/, '<main id="main"');
    const id = (html.match(/<main[^>]*\bid="([^"]+)"/) || [, "main"])[1];
    html = html.replace(/(<body[^>]*>)/, `$1\n<!--csn--><a class="csn-skip" href="#${id}">Skip to the content</a><!--/csn-->`);
  }
  // the site map, just above the page's own footer line (or at the end)
  // on a page that is a stop on a path, the path card opens the main content (shown only to readers on that path)
  const cards = NAV.pathCards(pathname);
  if (cards) html = html.replace(/(<main[^>]*>)/, m => `${m}\n<!--csn-->${cards}<!--/csn-->`);
  // the page's own content date, for the "changed since your last visit" note
  const changed = changedOn(pathname, html);
  html = html.replace(/<body([^>]*?)(\sdata-changed="[^"]*")?>/, `<body$1 data-changed="${changed}">`);
  const end = NO_END.test(pathname) ? "" : NAV.ending(pathname, title, descOf(html));
  // every page: the invitation (join.js, unless the page loads it itself; not on a printable sheet, which has no styles for
  // it) and the exit card (everything.js)
  const pops = later([...(/^\/print\//.test(pathname) || /<script[^>]+src="\/join\.js/.test(html) ? [] : [`/join.js?v=${V}`]), `/everything.js?v=${V}`]);
  const foot = `<!--csn-->${end}${NAV.footer(pathname, title, UNDATED.has(pathname) ? "" : UPDATED)}${menuScript(pathname)}${/class="(?:sol-bar|refs__bar)[ "]/.test(html) ? `<script>${NAV.PIN_JS}</script>` : ""}<script src="/ticker.js?v=${V}" defer></script>${unserved ? "" : VISITS.tag(pathname, V)}${pops}<!--/csn-->\n`;
  // a printable sheet carries its own footer inside the A4 sheet; the site footer goes after the sheet, never inside it
  const fAt = /^\/print\//.test(pathname) ? -1 : html.lastIndexOf("<footer");
  // (inserted with a function, never a replacement string: "$$" in the menu script would otherwise collapse to "$")
  html = fAt > -1 && fAt > mainAt ? html.slice(0, fAt) + foot + html.slice(fAt) : html.replace(/<\/body>/, () => foot + "</body>");
  fs.writeFileSync(file, html);
}

// scripts for cards that appear only after a while (the invitation, the exit card) load once the page has finished
// loading, so they never compete with what a reader sees first on a slow phone (and stay out of check-weight's first load)
const later = srcs => `<script>addEventListener("load",function(){setTimeout(function(){${JSON.stringify(srcs)}.forEach(function(s){var e=document.createElement("script");e.src=s;document.body.appendChild(e)})},2500)})</script>`;

// the five-act story (/story/, the homepage until December 2026): the same header replaces its own (its live ticker
// stays where it is), and the same footer
function applyHome() {
  const file = path.join(STORY, "index.html");
  // keep the header's place: the old header the first time, the marker of our own header after that
  let html = fs.readFileSync(file, "utf8").replace(/<!--csn--><header class="csn"[\s\S]*?<!--\/csn-->/, "<!--csn-header-->")
    ;
  const share = SHARE.resolve("/story/", html); SHARED.push(share);
  html = SHARE.stripSocial(html.replace(/<!--csn-->[\s\S]*?<!--\/csn-->\n?/g, ""));
  html = html.replace("</head>", () => `<!--csn--><style id="csn-css">${LEAN(NAV.CSS)}</style>${NOSCRIPT}${SHARE.head(share, SHARE_JS)}<!--/csn-->\n</head>`);
  const head = `<!--csn-->${NAV.header("/story/", "The map of extreme heat")}<!--/csn-->`;
  const hAt = html.search(/<header class="site-header"/);
  if (html.includes("<!--csn-header-->")) html = html.replace("<!--csn-header-->", () => head);
  else if (hAt > -1) { const end = html.indexOf("</header>", hAt) + "</header>".length; html = html.slice(0, hAt) + head + html.slice(end); }
  const fAt = html.lastIndexOf("<footer");
  // the story's opening stays as the owner set it (docs/homepage-opening.md): its share button closes the page
  const foot = `<!--csn--><div class="cs-sh-home">${SHARE.BUTTON("end")}</div>${NAV.footer("/story/", "Extreme heat, in one map", UPDATED)}<script>${NAV.JS}</script>${VISITS.tag("/story/", V)}${later([`/everything.js?v=${V}`])}<!--/csn-->\n`;
  html = fAt > -1 ? html.slice(0, fAt) + foot + html.slice(fAt) : html.replace("</body>", () => foot + "</body>");
  fs.writeFileSync(file, html);
}

module.exports = function buildNav() {
  VISITS.build();   // /visits.js, the one script that counts visits (docs/analytics.md)
  const list = pages(ROOT);
  if (SHARE_MENU) fs.writeFileSync(MENU_FILE, "// Common Shade: the menu, search and path script every page shares. Written by tools/build-nav.js from tools/site-nav.js; never edit it here.\n" + NAV.JS + "\n// CSCopy: tools/ui-rules.js\n" + require("./ui-rules.js").COPY_JS + "\n");
  else fs.rmSync(MENU_FILE, { force: true });
  list.forEach(f => apply(f));
  if (fs.existsSync(path.join(ROOT, "404.html"))) apply(path.join(ROOT, "404.html"), "/404/");
  apply(path.join(ROOT, "index.html"), "/");
  applyHome();
  fs.writeFileSync(VERS_FILE, JSON.stringify(Object.fromEntries(Object.entries(VERS).sort()), null, 1) + "\n");
  console.log("Navigation on", list.length, "pages");
  // the Fund spotlight's snapshot ("confirmed open", tools/site-nav.js openSnapshot): a small same-origin file the menu reads
  // only when Fund opens, so the pages themselves never carry a dated claim; written only when it changes
  const snap = JSON.stringify(NAV.openSnapshot(new Date().toISOString().slice(0, 10))) + "\n", SNAP = path.join(ROOT, "menu-spot.json");
  if (!fs.existsSync(SNAP) || fs.readFileSync(SNAP, "utf8") !== snap) fs.writeFileSync(SNAP, snap);
  // pages first published after the latest State of the field edition's cut-off, listed for machines (the menu no longer marks them) (first published after the latest State of the field edition's cut-off), also for machines
  const F = require("./page-firsts.js"), names = {}; NAV.GROUPS.forEach(g => g.items.forEach(([u, t, d]) => { names[u] = [t, d]; }));
  console.log(`Menu marks ${F.fresh.size} page(s) new since ${F.editionName || "no edition"}`);
  if (F.fresh.size && fs.existsSync(path.join(ROOT, "llms.txt"))) fs.appendFileSync(path.join(ROOT, "llms.txt"), `\n## New since ${F.editionName} of State of the field\n\n${[...F.fresh].map(u => `- [${names[u][0]}](${ORIGIN.SITE}${u}): ${names[u][1].replace(/\{[a-z_]+\}/g, "").trim()}; first published ${F.firsts[u]}`).join("\n")}\n`);
  // share coverage: a page with no written message is shared with its description, and named here so the gap is seen
  const by = k => SHARED.filter(r => r.source === k);
  console.log(`Share this page on ${SHARED.length} pages: ${by("page").length} written messages, ${by("family").length} from their family's pattern, ${by("fallback").length} using the page description`);
  for (const r of by("fallback")) console.warn(`  warning: no share message for ${r.pathname}; add one to data/site/share.json (it is shared with its description for now)`);
};
if (require.main === module) module.exports();
