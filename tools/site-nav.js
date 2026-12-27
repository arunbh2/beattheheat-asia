// One navigation for every page, the home page included: header, menu panels, phone menu, search, guided paths,
// breadcrumb and footer. Its words live in data/site/nav.json and data/site/paths.json; this file only draws them.
// Used by tools/build-nav.js. Self-contained styles, so it looks the same on the full pages and on the light text pages.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const SITE_DIR = path.join(__dirname, "..", "data", "site");
const NAV = require("./nav-data.js")();
const PATHS = JSON.parse(fs.readFileSync(path.join(SITE_DIR, "paths.json"), "utf8"));
const GROUPS = NAV.groups;

const fill = require("./nav-counts.js");   // {key} in nav.json becomes the count the page itself records
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// the menu itself carries no "New" badges, dots or counts of new pages (the owner's navigation brief, 13 December 2026):
// freshness shows on the hub pages (tools/build-pages.js), in llms.txt and in the State of the field notice
const items = g => g.items.map(([u, t, d, tier]) => ({ u, t, d: fill(d), tier }));
const NAMES = { ...NAV.names };
GROUPS.forEach(g => { NAMES[g.hub] = NAMES[g.hub] || g.h; [g.lead, ...g.items].forEach(([u, t]) => { if (u.endsWith("/") && !NAMES[u]) NAMES[u] = t; }); });
const TEXT = GROUPS.flatMap(g => items(g).filter(i => i.tier === 2 && /\btext\b/i.test(i.d + i.t)).map(i => [i.u, i.t.replace(/, as text$/, "")]));

// which group a page belongs to: its hub, its lead, any of its items, or a section inside one
function groupOf(pathname) {
  let best = null, len = 0;
  for (const g of GROUPS) for (const u of [g.hub, g.lead[0], ...g.items.map(i => i[0])]) {
    if (u.includes("#")) continue;
    if ((pathname === u || (u !== "/" && pathname.startsWith(u))) && u.length > len) { best = g; len = u.length; }
  }
  return best;
}
function currentOf(pathname) {
  let best = null;
  for (const g of GROUPS) for (const u of [g.lead[0], ...g.items.map(i => i[0])]) {
    if (u.includes("#")) continue;
    if (pathname === u || (u !== "/" && pathname.startsWith(u))) if (!best || u.length > best.length) best = u;
  }
  return best;
}
function crumbs(pathname, title) {
  const parts = pathname.split("/").filter(Boolean), out = [["/", "Home"]], g = groupOf(pathname);
  if (g && pathname !== g.hub) out.push([g.hub, g.h]);
  let acc = "/";
  parts.forEach((p, i) => { acc += p + "/"; const last = i === parts.length - 1;
    if (g && acc === g.hub) return;
    if (!last && !require("./nav-data.js").shows(acc)) return;   // a parent page that is switched off is not linked
    out.push([acc, last ? (NAMES[acc] || title) : (NAMES[acc] || p.replace(/-/g, " ").replace(/^./, c => c.toUpperCase()))]); });
  return out;
}

// the official channels, from data/site/brand.json (also shown on /brand/), drawn with local icons and text labels
const SOCIAL = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "data", "site", "brand.json"), "utf8")).social;
const SOCIAL_ICON = {
  instagram: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" fill="currentColor"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.5 10v6.5M7.5 7.2v.1M11 16.5V10m0 3c0-2 1.2-3 2.7-3s2.3 1 2.3 3v3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
};
const MARK = `<svg class="csn__mark" viewBox="0 0 26 20" aria-hidden="true"><path class="csn__canopy" d="M2.5 8 Q13 -1 23.5 8" fill="none" stroke="#F26430" stroke-width="4" stroke-linecap="round"/><path d="M6.5 7 V18.5 M19.5 7 V18.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const CHEV = `<svg class="csn__chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const MAPI = `<svg class="csn__ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5 L7 3 L13 5 L18 3 V15 L13 17 L7 15 L2 17 Z M7 3 V15 M13 5 V17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const SIGI = `<svg class="csn__ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="2.2" fill="currentColor"/><path d="M6.2 13.8a5.4 5.4 0 0 1 0-7.6M13.8 6.2a5.4 5.4 0 0 1 0 7.6M3.6 16.4a9 9 0 0 1 0-12.8M16.4 3.6a9 9 0 0 1 0 12.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const LENS = `<svg class="csn__ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13 L18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;

// The menu's presentation (the owner's navigation brief, 13 December 2026): data/site/menu.json chooses, for each of the four
// sections, the short name, its question, the primary link, two ordered columns, Act's "Try a situation" row, the spotlight and
// the four phone links. nav.json still owns membership, names, hub totals, breadcrumbs, search and the footer.
const MENU = JSON.parse(fs.readFileSync(path.join(SITE_DIR, "menu.json"), "utf8"));
const W = MENU.words;
const COUNTS = () => { try { return require("./site-counts.js").all(); } catch (e) { return {}; } };
// a count only where the manifest names its key and the build recorded it; a recorded zero shows, a missing one hides
const countOf = k => { if (!k) return null; const v = COUNTS()[k]; return Number.isInteger(v) ? v.toLocaleString("en") : null; };
// the hub's own count: its lead and every page it lists (the same total as the hub page, tools/build-pages.js)
const allN = g => (Array.isArray(g.items) && g.lead ? g.items.length + 1 : null);
const browse = g => { const n = allN(g), s = MENU.groups[g.id].short; return Number.isInteger(n) ? W.browse.replace("{n}", n).replace("{hub}", s) : W.browse_plain.replace("{hub}", s); };
const ARROW = ` <span aria-hidden="true">→</span>`;
const cnt = k => { const n = countOf(k); return n != null ? `<span class="csn__n" aria-hidden="true">${n}</span>` : ""; };
const row = ([t, u, c, k], cur) => `<li><a class="csn__r" href="${u}"${u === cur ? ' aria-current="page"' : ""}><span class="csn__rt"><span class="csn__ti">${esc(t)}</span>${cnt(k)}</span><span class="csn__rc">${esc(c)}</span></a></li>`;
// a fine canopy, the logo's own arc, drawn once more as the panel's one motif
const MOTIF = `<svg class="csn__motif" viewBox="0 0 120 28" aria-hidden="true"><path d="M4 22 Q60 -6 116 22" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M30 13 V27 M90 13 V27" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`;

// the latest published State of the field edition (BRIEF, below) for Evidence's "What changed"
function briefSpot() {
  const S = MENU.spots.changed;
  if (!BRIEF) return { k: S.k, m: "", h: S.fallback.h, d: S.fallback.d, href: S.fallback.href, go: S.fallback.go };
  const e = JSON.parse(fs.readFileSync(path.join(BRIEFS_DIR, BRIEF + ".json"), "utf8")), n = countOf("sources");
  const page = fs.existsSync(path.join(__dirname, "..", "whats-new", BRIEF, "index.html")) ? `/whats-new/${BRIEF}/` : "/whats-new/";
  return { k: S.k, m: BRIEF_LABEL, h: (e.argument && e.argument.headline) || `State of the field: ${BRIEF_LABEL}`, d: n != null ? S.sources.replace("{n}", n) : "", href: page, go: S.go };
}
// the evergreen first state of every spotlight: what a reader without a script sees, and what stays when a live choice is not valid
function spotFirst(kind) {
  if (kind === "changed") return briefSpot();
  const S = MENU.spots[kind];
  return { k: S.k, m: "", h: S.fallback.h, d: S.fallback.d, href: S.fallback.href, go: S.fallback.go };
}
function spot(kind) {
  const s = spotFirst(kind);
  return `<div class="csn__spot" data-csn-spot="${kind}"><p class="csn__k">${esc(s.k)}</p><p class="csn__sm" data-s="m"${s.m ? "" : " hidden"}>${esc(s.m)}</p><p class="csn__sh" data-s="h">${esc(s.h)}</p><p class="csn__sd" data-s="d"${s.d ? "" : " hidden"}>${esc(s.d)}</p><a class="csn__go" data-s="a" href="${s.href}"><span data-s="g">${esc(s.go)}</span>${ARROW}</a></div>`;
}

function panel(g, pathname) {
  const M = MENU.groups[g.id], [pt, pu, pk] = M.primary, cur = pathname;
  const sit = M.situations ? `<div class="csn__sit"><p class="csn__k" id="csn-s-${g.id}">${esc(M.situations.h)}</p><ul aria-labelledby="csn-s-${g.id}">${M.situations.rows.map(([t, u]) => `<li><a href="${u}"${u === cur ? ' aria-current="page"' : ""}>${esc(t)}</a></li>`).join("")}</ul></div>` : "";
  return `<div class="csn__panel" id="csn-p-${g.id}" role="region" aria-label="${esc(M.short)}" hidden><div class="csn__pin">
      <div class="csn__intro"><p class="csn__hn">${esc(M.short)}</p><p class="csn__q">${esc(M.q)}</p>${MOTIF}<a class="csn__primary" href="${pu}"${pu === cur ? ' aria-current="page"' : ""}>${esc(pt)}${cnt(pk)}${ARROW}</a></div>
      <div class="csn__cols">${M.cols.map((c, i) => `<div class="csn__col"><p class="csn__k" id="csn-c-${g.id}-${i}">${esc(c.h)}</p><ul aria-labelledby="csn-c-${g.id}-${i}">${c.rows.map(r => row(r, cur)).join("")}</ul></div>`).join("")}</div>
      ${spot(M.spot)}
      ${sit}<div class="csn__rail"><p class="csn__cont" data-csn-cont="${g.id}" hidden></p><a class="csn__browse" href="${g.hub}"${g.hub === cur ? ' aria-current="page"' : ""}>${esc(browse(g))}${ARROW}</a></div>
    </div></div>`;
}
// the phone and tablet drawer: four chapters, each the four links the manifest names, then the hub
function chapter(g, pathname) {
  const M = MENU.groups[g.id], all = [[M.primary[0], M.primary[1]], ...M.cols.flatMap(c => c.rows)], names = M.mobile_titles || {};
  const links = M.mobile.map(t => { const r = all.find(x => x[0] === (names[t] || t)); if (!r) throw new Error(`data/site/menu.json: ${g.id}.mobile names "${t}", which is not a row or the primary link of that section`); return [t, r[1]]; });
  return `<div class="csn__ch"><button type="button" class="csn__chb" aria-expanded="false" aria-controls="csn-ch-${g.id}"><span><b>${esc(M.short)}</b><i>${esc(M.q)}</i></span>${CHEV}</button><div class="csn__chp" id="csn-ch-${g.id}" hidden><ul>${links.map(([t, u]) => `<li><a href="${u}"${u === pathname ? ' aria-current="page"' : ""}>${esc(t)}</a></li>`).join("")}</ul><a class="csn__browse" href="${g.hub}">${esc(browse(g))}${ARROW}</a></div></div>`;
}

function header(pathname, title) {
  const g0 = groupOf(pathname), c = crumbs(pathname, title), here = u => (u === pathname ? ' aria-current="page"' : "");
  return `<header class="csn" id="top">
  <div class="csn__in">
    <a class="csn__home" href="/">${MARK}<span>COMMON SHADE</span><span class="csn-vh">: home, the map of extreme heat</span></a>
    <nav class="csn__main" aria-label="Main">
      <ul class="csn__groups">${GROUPS.map(g => `<li><button type="button" class="csn__gb${g === g0 ? " is-here" : ""}" aria-expanded="false" aria-controls="csn-p-${g.id}" data-g="${g.id}">${esc(MENU.groups[g.id].short)}${g === g0 ? `<span class="csn-vh"> (this section)</span>` : ""}${CHEV}</button><a class="csn__gl" href="${g.hub}"${here(g.hub)}>${esc(MENU.groups[g.id].short)}</a>
        ${panel(g, pathname)}</li>`).join("")}</ul>
    </nav>
    <div class="csn__tools">
      <a class="csn__nj csn__map" href="/story/#explore">${esc(W.map)}</a>
      <a class="csn__signals" href="/signals/"${here("/signals/")} aria-label="${esc(W.signals_name)}"><span class="csn__sdot" aria-hidden="true"></span><span>${esc(W.signals)}</span></a>
      <button type="button" class="csn__search" data-csn-search aria-label="${esc(W.search_name)}">${LENS}<span>${esc(W.search)}</span><kbd aria-hidden="true">/</kbd></button><a class="csn__nj" href="/sources/">${esc(W.nojs_search)}</a>
      <button type="button" class="csn__start" data-csn-paths><span data-csn-pathlabel>${esc(W.start)}</span></button><a class="csn__nj csn__nj--start" href="/paths/">${esc(W.nojs_start)}</a>
      <button type="button" class="csn__burger" aria-expanded="false" aria-controls="csn-sheet"><span class="csn__bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="csn__bl">${esc(W.menu)}</span></button>
    </div>
  </div>
  <div class="csn__scrim" aria-hidden="true" hidden></div>
  <div class="csn__sheet" id="csn-sheet" role="dialog" aria-modal="true" aria-label="${esc(W.menu)}" hidden>
    <div class="csn__dtop"><form class="csn__dq" role="search" data-csn-dq><label for="csn-dq">${esc(W.drawer_search)}</label><span class="csn__dqrow"><input id="csn-dq" type="search" enterkeyhint="search" autocomplete="off"><button type="submit">${LENS}<span>${esc(W.drawer_search_go)}</span></button></span></form><button type="button" class="csn__dx" data-csn-close>${esc(W.close)}</button></div>
    <a class="csn__dmap" href="/story/#explore">${MAPI}<span>${esc(W.map)}</span></a>
    ${GROUPS.map(g => chapter(g, pathname)).join("\n    ")}
    <p class="csn__cont csn__cont--d" data-csn-cont="drawer" hidden></p>
    <ul class="csn__dend">${MENU.drawer_end.map(([t, u]) => `<li><a href="${u}"${here(u)}>${esc(t)}${ARROW}</a></li>`).join("")}<li><a href="/signals/"${here("/signals/")}><span class="csn__sdot" aria-hidden="true"></span>${esc(W.signals)}${ARROW}</a></li><li><a href="/my/"${here("/my/")}>${esc(W.my)}${ARROW}</a></li><li><button type="button" class="csn__start csn__start--d" data-csn-paths>${esc(W.start)}</button></li></ul>
  </div>
  <dialog class="csn-d" id="csn-search-d" aria-label="Search the site"><form method="dialog" class="csn-d__bar"><label class="csn-vh" for="csn-q">Search the site</label>${LENS}<input id="csn-q" type="search" role="combobox" aria-controls="csn-res" aria-expanded="false" aria-autocomplete="list" placeholder="Search: a city, a term, a solution, a funder…" autocomplete="off"><button class="csn-d__x" aria-label="Close search">Esc</button></form><p class="csn-d__hint" id="csn-hint">Guides, places, cycles, the glossary, tools, local practices and businesses. Use ↑ ↓ and Enter.</p><div class="csn-d__chips" id="csn-chips"><span>Try</span><button type="button">Ahmedabad</button><button type="button">Insurance</button><button type="button">Cool roofs</button><button type="button">Disability</button><button type="button">Signals</button></div><ul class="csn-d__res" id="csn-res" role="listbox" aria-label="Results"></ul></dialog>
  <dialog class="csn-d csn-d--paths" id="csn-paths-d" aria-labelledby="csn-paths-h"><form method="dialog"><button class="csn-d__x csn-d__x--top" aria-label="Close">Close</button></form><div id="csn-paths-body"></div></dialog>
</header>
<div class="csn-sub">${c.length > 1 ? `<nav class="csn__crumbs" aria-label="You are here"><ol>${c.map(([u, t], i) => i === c.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ol></nav>` : ""}${/^\/print\//.test(pathname) ? "" : `<script>${NOTE_JS}</script>`}<div class="csn__pathbar" data-csn-pathbar hidden></div></div>`;
}

// what the menu's spotlights may say at a given moment, worked out at build time (tools/build-nav.js writes it to
// /menu-spot.json, read only when Fund opens, so the pages themselves never carry a dated claim). "Confirmed open" uses the
// opportunity hub's own rules: open, verified, and not a heat-network listing. The snapshot stops being valid at the first
// deadline, opening or re-check boundary of any listing it counts, or 24 hours after its date, whichever comes first.
const SPOT_VALID = `function(s,t){return!!(s&&s.n>0&&s.feat&&s.feat.id&&/^\\d{4}-\\d{2}-\\d{2}$/.test(s.asof)&&t>=Date.parse(s.asof+"T00:00:00Z")&&t<s.until)}`;
const spotValid = new Function(`return ${SPOT_VALID}`)();
function openSnapshot(asof, list) {
  const H = require("../opportunities/hub-core.js"), C = require("../heat-economy/funding-core.js");
  const isD = d => /^\d{4}-\d{2}-\d{2}$/.test(d || ""), DAY = 864e5, t0 = Date.parse(asof + "T00:00:00Z");
  const all = list || require("./build-opportunities.js").items();
  const heat = all.filter(it => it.rel !== "network");
  const ok = heat.filter(it => H.isOpen(it, asof) && H.verification(it, asof).status === "verified");
  let until = t0 + DAY;
  const end = it => { const c = it.deadline && isD(it.deadline.date) ? C.cutoff(it.deadline) : null; return c ? (c.exact ? c.at : c.dayEnd) : null; };
  ok.forEach(it => { const e = end(it); if (e !== null) until = Math.min(until, e);
    const ch = (it.check || {}).checked; if (isD(ch)) until = Math.min(until, Date.parse(ch + "T00:00:00Z") + ((C.FRESH[it.kind] || 30) + 1) * DAY); });
  // a listing that opens, or becomes verified, inside the window would change the count too
  heat.filter(it => !ok.includes(it) && H.verification(it, asof).status === "verified" && it.opens && isD(it.opens.date)).forEach(it => { const o = Date.parse(it.opens.date + "T00:00:00Z") - 14 * 3600e3; if (o > t0) until = Math.min(until, o); });
  if (!ok.length) return { asof, n: 0, until, feat: null };
  const dated = ok.filter(it => isD(it.published)).sort((a, b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
  const byDeadline = ok.filter(it => end(it) !== null).sort((a, b) => end(a) - end(b) || a.id.localeCompare(b.id));
  const f = dated[0] || byDeadline[0] || null;
  return { asof, n: ok.length, until, feat: f && { id: f.id, title: f.title, org: f.org_name || "", deadline: H.deadlineLabel(f, null), basis: dated[0] ? "published" : "deadline" } };
}

// the full card on a page that is a stop on a path, shown only to readers on that path
function pathCards(pathname) {
  const out = [];
  for (const p of PATHS.paths) p.stops.forEach((s, i) => {
    if (s.url !== pathname) return;
    const next = p.stops[i + 1], n = p.stops.length;
    out.push(`<aside class="csp" data-csp="${p.id}" aria-label="Your path: ${esc(p.label)}" hidden>
  <p class="csp__k">${esc(p.short)} path · Stop ${i + 1} of ${n}</p>
  <p class="csp__q">${esc(s.q)}</p>
  <p class="csp__why">${esc(fill(s.why))}</p>
  ${s.read.length ? `<p class="csp__read"><b>Read first:</b> ${s.read.map(([a, t]) => `<a href="${a}">${esc(t)}</a>`).join(" · ")}</p>` : ""}
  ${s.do ? `<p class="csp__do"><b>Then:</b> <a href="${s.do[0]}">${esc(fill(s.do[1]))}</a></p>` : ""}
  <p class="csp__next">${next ? `<a class="csp__go" href="${next.url}">Next stop: ${esc(next.q)} <span aria-hidden="true">→</span></a>` : `<a class="csp__go" href="${PATHS.end.url}">Last stop: ${esc(PATHS.end.q)} <span aria-hidden="true">→</span></a>`}<button type="button" class="csp__leave" data-csn-leave>Leave the path</button></p>
</aside>`);
  });
  return out.join("\n");
}

// the latest State of the field brief, so returning readers can be told, once, that a new one is out
const BRIEFS_DIR = path.join(__dirname, "..", "data", "site", "briefs");
const BRIEF = fs.existsSync(BRIEFS_DIR) ? (fs.readdirSync(BRIEFS_DIR).filter(f => /^\d{4}-\d{2}\.json$/.test(f) && JSON.parse(fs.readFileSync(path.join(BRIEFS_DIR, f), "utf8")).status !== "draft").sort().pop() || "").replace(".json", "") : "";
const BRIEF_LABEL = BRIEF ? new Date(BRIEF + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) : "";
// the "updated since your last visit" and State of the field notes, decided while the page is still being read in (just
// after the crumbs, or after the header where a page has none), so the notice is in place before anything below it is
// drawn and the page never jumps down when it appears. A printable sheet (/print/) carries neither: they invite a reader
// elsewhere just above a page meant for paper. The menu script at the end of the page wires its buttons.
const NOTE_JS = `(function(){try{var h=location.pathname,v=JSON.parse(localStorage.getItem("cs-visits")||"{}")||{},l=v[h],c=document.body.getAttribute("data-changed")||"",n=[],b=${JSON.stringify(BRIEF)},r;
if(l&&c&&c>l)n.push('<span>Updated since your last visit</span><a href="/whats-new/">See what changed this month</a>');
try{r=sessionStorage.getItem("cs-brief-rest")}catch(e){}
if(b&&!r&&h!=="/whats-new/")n.push('<span>New: the ${BRIEF_LABEL} State of the field</span><a href="/whats-new/" data-csn-briefread>Read it</a><button type="button" data-csn-dismiss>Not now</button>');
if(!n.length)return;var d=document.createElement("div");d.className="csn-new";d.setAttribute("role","status");d.innerHTML=n.join(" ");var s=document.currentScript;s.parentNode.insertBefore(d,s)}catch(e){}})()`;
// one next step after any page: the next page in its menu group, or the group's hub
function nextOf(pathname) {
  const g = groupOf(pathname); if (!g) return ["/paths/", "Find a short path for your role"];
  const list = [g.lead, ...g.items.filter(i => (i[3] || 1) === 1)], cur = currentOf(pathname), i = list.findIndex(x => x[0] === cur);
  const n = i > -1 && i + 1 < list.length ? list[i + 1] : [g.hub, browse(g)];
  return [n[0], n[1]];
}
// "Share this page": the same button near the title and at the end of every page; hidden until the menu script runs,
// which loads the panel (share.js) on the first press. Words and tags: tools/share-text.js.
const SHARE_BUTTON = where => `<button type="button" class="cs-sh cs-sh--${where}" data-cs-share hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Share this page</button>`;
// a calm ending: what you have read, one thing worth passing on, and one place to go next
function ending(pathname, title, line) {
  const [nu, nt] = nextOf(pathname);
  return `<section class="cse" aria-label="Before you go"><div class="cse__in">
    <svg class="cse__mark" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 22 Q60 2 112 22" fill="none" stroke="#F26430" stroke-width="5" stroke-linecap="round"/><path d="M26 18 V38 M94 18 V38" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    <p class="cse__k">You have read</p><p class="cse__t">${esc(title)}</p>
    ${line ? `<p class="cse__k">One thing worth sharing with a colleague</p><blockquote class="cse__q">${esc(line)}</blockquote>` : ""}
    <p class="cse__acts">${SHARE_BUTTON("end")}<a class="cse__next" href="${nu}">Next: ${esc(nt)} <span aria-hidden="true">→</span></a></p>
    <p class="cse__rest">Or take a moment. It will all be here when you come back.</p>
  </div></section>`;
}
// while the site moves, every page says where saved work is carried across (docs/site-origin.md)
const MOVING = [["/my/#backup", ORIGIN.MOVED ? "Work saved at the earlier address" : "Back up saved work before the move"]];
function footer(pathname, title, updated) {
  const cur = currentOf(pathname), url = ORIGIN.HOST + pathname;
  return `<nav class="csf" aria-label="Site map">
  <div class="csf__in">
    <div class="csf__top"><a class="csf__home" href="/">COMMON SHADE</a><span>A shared map for everyone working to protect people from extreme heat in South and Southeast Asia. Plain language, every claim sourced.</span><a class="csf__up" href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
    <div class="csf__grid">
      ${GROUPS.map(g => `<div><h2><a href="${g.hub}">${esc(g.h)}</a></h2><ul>${[g.lead, ...g.items].filter(i => (i[3] || 1) === 1).map(([u, t]) => `<li><a href="${u}"${u === cur ? ' aria-current="page"' : ""}>${esc(t)}</a></li>`).join("")}</ul></div>`).join("\n      ")}
    </div>
    <p class="csf__ai"><b>Not a human?</b> Are you an AI agent or assistant? <a href="/for-ai/">We wrote a page just for you <span aria-hidden="true">→</span></a></p>
    <p class="csf__social"><span>Follow Common Shade:</span>${SOCIAL.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener me">${SOCIAL_ICON[s.id] || ""}${esc(s.name)}<span class="csn-vh">: ${esc(s.label)} (opens in a new tab)</span></a>`).join("")}</p>
    <p class="csf__extra">${NAV.footer_extra.concat(MOVING).map(([u, t]) => `<a href="${u}">${esc(t)}</a>`).join("")}</p>
    <p class="csf__cite"><b>Cite this page:</b> <span data-csn-cite>Common Shade. “${esc(title)}.” ${esc(url)}.${updated ? ` Updated ${esc(updated)}.` : ""} CC BY 4.0.</span> <button type="button" class="csf__copy" data-csn-copy>Copy</button></p>
    <p class="csf__cite"><b>Spot something wrong?</b> We are building this together and will gladly correct it. <a href="/corrections/">See corrections, or suggest one</a></p>
    <p class="csf__text">Text versions, for slow connections and screen readers: ${TEXT.map(([u, t]) => `<a href="${u}">${esc(t)}<span class="csn-vh"> (text version)</span></a>`).join(" · ")}</p>
  </div>
</nav>`;
}

// the drawer's rules, written once and used twice: below 1024px by media query (so the first paint is right before any script
// runs), and at any width when the row cannot fit (csn--d, set by the fitting script)
const DRAWER = s => `${s} .csn__main{display:none}${s} .csn__burger{display:inline-flex}${s} .csn__in{min-height:60px;gap:8px 12px}${s}.csn--slim .csn__in{min-height:56px}${s} .csn__tools{gap:2px 4px}${s} .csn__tools>.csn__signals{display:none}${s} .csn__map,${s} .csn__search{min-width:44px;justify-content:center;padding:0 10px}${s} .csn__map span,${s} .csn__search span,${s} .csn__search kbd{display:none}${s} .csn__start{padding:0 16px}`;
// Phase 1 (13 December 2026): crumbs, the State of the field notice and path progress sit in .csn-sub, in normal flow
// under the sticky row, so they scroll away; the map is Understand's first row ("Explore the systems map"), in the
// drawer and on the homepage, so the desktop row keeps no second copy (NOSCRIPT in build-nav.js shows it again).
// PIN_JS: sticky filter bars (.sol-bar, .refs__bar) sit under the real sticky stack; one that would leave less than half
// the screen for results scrolls with the page instead (is-unpinned), and a pinned one adds its height to anchor
// scrolling (--pin-h). build-nav.js adds it only to pages that have such a bar, so other pages carry none of it.
const PIN_JS = "(function(){var bars=[].slice.call(document.querySelectorAll(\".sol-bar,.refs__bar\"));if(!bars.length)return;function pin(){var st=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(\"--tk-h\"))||0,hh=(document.querySelector(\"header.csn\")||{getBoundingClientRect:function(){return{height:0}}}).getBoundingClientRect().height,vh=innerHeight,ph=0;bars.forEach(function(b){var cs=getComputedStyle(b);if(b.offsetParent===null&&cs.position!==\"fixed\"){return}b.classList.remove(\"is-unpinned\");var stuck=getComputedStyle(b).position===\"sticky\",h=b.getBoundingClientRect().height;if(stuck&&vh-st-hh-h<vh/2)b.classList.add(\"is-unpinned\");else if(stuck&&h>ph)ph=h});document.documentElement.style.setProperty(\"--pin-h\",ph+\"px\")}pin();addEventListener(\"resize\",pin);if(window.ResizeObserver){var ro=new ResizeObserver(pin);bars.forEach(function(b){ro.observe(b)})}})();";
const CSS = `
/* the header sizes its boxes the same on every page, including pages that do not load styles.css (city dossiers) */
.csn,.csn *,.csn *::before,.csn *::after,.csn-sub,.csn-sub *{box-sizing:border-box}html:has(.csn){scroll-padding-top:calc(var(--csn-h,72px) + var(--tk-h,0px) + var(--pin-h,0px) + 16px)}
.csn,.csn-sub,.csf,.csn-d,.csp{--ink:#16202B;--ink2:#39424D;--grey:#5E6570;--canvas:#FAF7F2;--sand:#F2E7D9;--spot:#F6EFE6;--line:#E6DFD4;--stroke:#7A7368;--orange:#F26430;--ember:#B8401A;--teal:#1D6E64;--green:#17703A;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);line-height:1.4}
.csn[tabindex="-1"]:focus{outline:none}
/* the shared header (the owner's navigation brief, 13 December 2026): brand, four sections, then the map, Signals, Search and
   Start here, the one filled control. 72px tall, 56px once scrolled; a full-width panel opens under it on wide screens and a
   drawer below 1024px or when the row cannot fit (the fit steps are csn--f1 to f4, then the drawer, csn--d, with csn--m1 to m5) */
.csn{position:sticky;top:var(--tk-h,0px);z-index:60;margin:0!important;padding:0!important;max-width:none!important;display:block!important;background:var(--canvas);border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}
.csn a,.csf a,.csn-d a,.csp a{color:var(--ink);margin:0}
:where(.csn,.csn-d,.csf,.csp) button{font:inherit;color:inherit;cursor:pointer}
.csn__in{max-width:1400px;margin:0 auto;padding:0 clamp(16px,3.5vw,40px);min-height:72px;display:flex;align-items:center;gap:8px 24px;transition:min-height .2s var(--csn-ease,ease)}
.csn--slim .csn__in{min-height:56px}
.csn__home{display:inline-flex;align-items:center;gap:10px;min-height:44px;flex-shrink:0;font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:1.18rem;letter-spacing:.06em;text-decoration:none;white-space:nowrap}
.csn__mark{width:30px;height:23px;color:var(--ink);flex:none}
.csn__main{flex:1 1 auto;min-width:0;display:flex;justify-content:center}
.csn__groups{list-style:none;margin:0;padding:0;display:flex;align-items:center;gap:4px}
.csn__gb{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:0;background:none;font-size:1rem!important;font-weight:650!important;line-height:1.2;color:var(--ink);white-space:nowrap}
.csn__gb::after{content:"";position:absolute;left:12px;right:12px;bottom:5px;height:2px;background:transparent}
.csn__gb.is-here::after{height:1px;background:var(--ink)}
.csn__gb[aria-expanded="true"]::after{height:2px;background:var(--ink)}
.csn__chev{width:11px;height:8px;flex:none;transition:transform .15s var(--csn-ease,ease)}
.csn__gb[aria-expanded="true"] .csn__chev,.csn__chb[aria-expanded="true"] .csn__chev{transform:rotate(180deg)}
.csn__gl{display:none}
.csn__tools{display:flex;align-items:center;gap:4px 18px;margin-left:auto;flex-shrink:0}
.csn__tools>*{flex-shrink:0}
.csn__map,.csn__signals,.csn__search{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 2px;border:0;background:none;font-weight:650;font-size:1rem;line-height:1.2;white-space:nowrap;text-decoration:none;color:var(--ink)}
.csn__sdot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--teal);flex:none}
.csn__signals[aria-current] span:last-child{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px}
.csn__search kbd{font:600 .75rem/1 "Hanken Grotesk","Hanken fallback",Arial,sans-serif;min-width:20px;padding:3px 6px;border:1px solid var(--stroke);border-radius:4px;color:var(--ink2);text-align:center;background:transparent}
.csn__ico{width:18px;height:18px;flex:none}
.csn__start{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border:0;border-radius:999px;background:var(--orange);color:var(--ink);font-weight:700;font-size:1rem;line-height:1.2;white-space:nowrap}
.csn__burger{display:none;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:44px;padding:0 14px;border:1px solid var(--stroke);border-radius:999px;background:transparent;font-weight:700;font-size:1rem}
.csn__bars{display:inline-grid;gap:3px}.csn__bars i{display:block;width:16px;height:2px;border-radius:2px;background:currentColor}
.csn__nj{display:none}
@media (hover:hover) and (pointer:fine){.csn__gb:not([aria-expanded="true"]):hover::after{height:1px;background:var(--ink)}.csn__map:hover span,.csn__signals:hover span:last-child,.csn__search:hover span{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px}.csn__start:hover{background:#E4572A}.csn__burger:hover{border-color:var(--ink)}}
/* the panel: one full-width canvas sheet under the header's top row, its height kept within the screen, the page dimmed beneath */
.csn__scrim{position:fixed;left:0;right:0;bottom:0;top:calc(var(--tk-h,0px) + var(--csn-bar,72px));z-index:-1;background:rgba(22,32,43,.12)}
.csn__panel{position:absolute;left:0;right:0;top:var(--csn-bar,72px);background:var(--canvas);border-top:1px solid var(--line);border-bottom:1px solid var(--line);max-height:calc(100vh - var(--csn-bar,72px) - var(--tk-h,0px));max-height:calc(100dvh - var(--csn-bar,72px) - var(--tk-h,0px));overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
.csn__pin{max-width:1400px;margin:0 auto;padding:32px clamp(16px,3.5vw,40px) 28px;display:grid;grid-template-columns:minmax(0,28fr) minmax(0,46fr) minmax(0,26fr);grid-template-areas:"intro cols spot" "sit sit sit" "rail rail rail";gap:24px 32px;align-items:start}
.csn__intro{grid-area:intro}.csn__cols{grid-area:cols;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 24px}.csn__spot{grid-area:spot}.csn__sit{grid-area:sit}.csn__rail{grid-area:rail}
.csn__k,.csn__hn{margin:0 0 8px!important;padding:0!important;font-size:.75rem!important;font-weight:700!important;letter-spacing:.08em;text-transform:uppercase;line-height:1.4;color:var(--grey)}
.csn__q{margin:0 0 14px!important;padding:0!important;font-family:Newsreader,Georgia,serif!important;font-style:italic;font-weight:400!important;font-size:1.625rem!important;line-height:1.15!important;color:var(--ink);max-width:16em}
.csn__motif{display:block;width:84px;height:20px;margin:0 0 14px;color:var(--grey)}
.csn__primary,.csn__go,.csn__browse,.csn__cont a{font-weight:700;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:5px}
.csn__primary{font-size:1rem}.csn__primary .csn__n{margin-left:.45em}
.csn__cols ul,.csn__sit ul,.csn__chp ul,.csn__dend{list-style:none;margin:0;padding:0}
.csn__r{display:block;padding:8px 0;text-decoration:none}
.csn__rt{display:flex;align-items:baseline;gap:12px;font-weight:700;font-size:1rem;line-height:1.3}
.csn__n{margin-left:auto;font-weight:500;font-size:.875rem;color:var(--grey);font-variant-numeric:tabular-nums}
.csn__rc{display:block;margin-top:2px;font-size:.875rem;line-height:1.35;color:var(--ink2)}
.csn__r[aria-current] .csn__ti,.csn__sit a[aria-current],.csn__primary[aria-current]{text-decoration-line:underline;text-decoration-thickness:1px;text-decoration-color:var(--ink);text-underline-offset:5px}
@media (hover:hover) and (pointer:fine){.csn__r:hover .csn__ti{text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:5px}.csn__sit a:hover{text-decoration-color:var(--orange)}}
.csn__spot{padding:20px;border-radius:8px;background:var(--spot)}
.csn__spot p{margin:0!important;padding:0!important}
.csn__sm{font-size:.875rem;line-height:1.35;color:var(--ink2);font-variant-numeric:tabular-nums;margin-bottom:4px!important}
.csn__sh{font-weight:700;font-size:1.125rem;line-height:1.3;margin-bottom:6px!important}
.csn__sd{font-size:.875rem;line-height:1.35;color:var(--ink2);margin-bottom:12px!important}
.csn__sit{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 20px;padding-top:16px;border-top:1px solid var(--line)}
.csn__sit .csn__k{margin:0!important}
.csn__sit ul{display:flex;flex-wrap:wrap;gap:4px 20px}
.csn__sit a{display:inline-flex;align-items:center;min-height:32px;font-weight:650;text-decoration-line:underline;text-decoration-thickness:1px;text-decoration-color:var(--stroke);text-underline-offset:4px}
.csn__rail{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;padding-top:16px;border-top:1px solid var(--line);font-size:.9375rem;font-weight:650}
.csn__sit+.csn__rail{padding-top:0;border-top:0}
.csn__rail .csn__browse{margin-left:auto}
.csn__cont{margin:0!important;color:var(--ink2);font-weight:650}
.csn__panel--swap:not([hidden]){animation:none!important}
@media (max-width:1279.98px){.csn__pin{gap:20px 20px;padding-top:28px}.csn__q{font-size:1.375rem!important}.csn__cols{gap:0 20px}}
.csn__btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border:1.5px solid var(--ink);border-radius:999px;background:#fff;font-weight:700;font-size:.88rem}
@media (hover:hover) and (pointer:fine){.csn__btn:hover{background:var(--ink);color:var(--canvas)}}
.csn__btn--wide{width:100%;min-height:48px}
.csn-sub{font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);font-variant-numeric:tabular-nums}
.csn-sub a{color:var(--ink)}
.csn__pathbar:not([hidden]){padding-top:8px}
.csn__crumbs{max-width:1400px;margin:0 auto;padding:8px clamp(16px,3.5vw,40px) 0;font-size:.875rem;line-height:1.4;color:var(--grey)}
.csn__crumbs ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 0}
.csn__crumbs li{display:inline}.csn__crumbs li+li::before{content:"›";margin:0 8px;color:var(--orange)}
.csn__crumbs a{color:var(--grey);text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--line);text-underline-offset:3px}
.csn__crumbs [aria-current]{color:var(--ink);font-weight:700}
.csn__pathbar{max-width:1400px;margin:0 auto;padding:0 clamp(16px,3.5vw,40px) 10px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:.875rem;color:var(--ink2)}
.csn__pathbar b{color:var(--ink)}.csn__pathbar a{font-weight:700;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
.csn__pathbar button{border:0;background:none;padding:0;color:var(--grey);text-decoration:underline;font-size:.84rem}
/* the drawer: one modal sheet under the header row, search on top, four chapters, one open at a time */
.csn__sheet{box-sizing:border-box;position:absolute;left:0;right:0;top:var(--csn-bar,60px);height:calc(100vh - var(--csn-bar,60px) - var(--tk-h,0px));height:calc(100dvh - var(--csn-bar,60px) - var(--tk-h,0px));overflow-y:auto;overscroll-behavior:contain;background:var(--canvas);border-top:1px solid var(--line);padding:0 max(16px,env(safe-area-inset-right,0px)) calc(32px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
.csn__dtop{position:sticky;top:0;z-index:1;display:flex;align-items:flex-end;gap:10px;padding:12px 0;background:var(--canvas);border-bottom:1px solid var(--line)}
.csn__dq{flex:1;min-width:0;margin:0}
.csn__dq label{display:block;margin:0 0 6px;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--grey)}
.csn__dqrow{display:flex;align-items:center;border:1px solid var(--stroke);border-radius:999px;background:#fff}
.csn__dqrow:focus-within{outline:3px solid var(--ink);outline-offset:2px}
.csn__dqrow input{flex:1;min-width:0;min-height:44px;border:0;padding:0 16px;font:inherit;font-size:16px;background:none;color:var(--ink);outline:0!important;-webkit-appearance:none;appearance:none}
.csn__dqrow button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:0;border-radius:999px;background:none;font-weight:700}
.csn__dx{min-height:44px;min-width:44px;padding:0 16px;border:1px solid var(--stroke);border-radius:999px;background:transparent;font-weight:700}
.csn__dmap{display:flex;align-items:center;gap:10px;min-height:52px;font-weight:700;text-decoration:none;border-bottom:1px solid var(--line)}
.csn__ch{border-bottom:1px solid var(--line)}
.csn__chb{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;min-height:56px;padding:16px 0;border:0;background:none;text-align:left}
.csn__chb b{display:block;font-size:1.125rem;font-weight:700;line-height:1.2}
.csn__chb i{display:block;margin-top:4px;font-family:Newsreader,Georgia,serif;font-style:italic;font-weight:400;font-size:1.1875rem;line-height:1.2;color:var(--ink2)}
.csn__chp li a{display:flex;align-items:center;min-height:48px;font-weight:700;font-size:1rem;text-decoration:none}
.csn__chp li a[aria-current]{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:5px}
.csn__chp .csn__browse{display:inline-flex;align-items:center;min-height:44px;margin:4px 0 18px}
.csn__cont--d{padding:14px 0;border-bottom:1px solid var(--line)}
.csn__dend{display:grid;gap:2px;margin-top:12px!important}
.csn__dend a{display:flex;align-items:center;gap:8px;min-height:48px;font-weight:700;text-decoration:none}
.csn__start--d{display:flex;width:100%;min-height:48px;margin-top:12px}
.csn a:focus-visible,.csn button:focus-visible,.csn-sub a:focus-visible,.csn-sub button:focus-visible,.csn summary:focus-visible,.csn-d :focus-visible,.csp a:focus-visible,.csp button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.csf a:focus-visible,.csf button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}
.csn-vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.csn-skip{position:absolute;left:12px;top:0;transform:translateY(-110%);z-index:70;padding:10px 16px;background:#16202B;color:#FAF7F2!important;font-weight:700;border-radius:0 0 8px 8px}.csn-skip:focus{transform:none}
.csn-d{width:min(760px,calc(100vw - 32px));max-height:min(80vh,720px);margin:10vh auto auto;padding:0;border:0;border-radius:20px;background:var(--canvas);box-shadow:0 40px 90px -30px rgba(0,0,0,.6);overflow:hidden}
.csn-d::backdrop{background:rgba(22,32,43,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.csn-d[open]{animation:csn-in .2s ease-out;display:flex;flex-direction:column}
.csn-d__bar{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid var(--line);background:#fff;margin:0}
.csn-d__bar .csn__ico{width:20px;height:20px;color:var(--grey)}
.csn-d__bar input{flex:1;min-width:0;border:0;outline:0!important;background:none;font:500 1.15rem/1.3 inherit;color:var(--ink);-webkit-appearance:none;appearance:none}
.csn-d__bar:focus-within{box-shadow:inset 0 -2px 0 var(--orange)}
.csn-d__x{border:1px solid var(--line);background:var(--canvas);border-radius:8px;padding:5px 9px;font-size:.78rem!important;font-weight:700;color:var(--grey)}
.csn-d__hint{margin:0;padding:10px 20px;font-size:.82rem;color:var(--grey)}
.csn-d__chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 20px 12px}.csn-d__chips[hidden]{display:none}.csn-d__chips span{font-size:.75rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--grey)}.csn-d__chips button{min-height:32px;padding:4px 12px;border:1px solid var(--line,#ddd);border-radius:999px;background:#fff;color:inherit;font:inherit;font-size:.85rem;cursor:pointer}.csn-d__chips button:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
.csn-d__res{list-style:none;margin:0;padding:0 10px 14px;overflow-y:auto}
.csn-d__res li[role=presentation]{padding:12px 10px 4px;font-size:.68rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ember)}
.csn-d__res a{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:10px;text-decoration:none}
.csn-d__res a b{font-size:.98rem}.csn-d__res a small{font-size:.82rem;color:var(--grey)}
.csn-d__res a[aria-selected=true],.csn-d__res a:hover{background:#fff;box-shadow:inset 3px 0 0 var(--orange)}
.csn-d--paths{width:min(880px,calc(100vw - 32px))}
.csn-d--paths form{position:absolute;right:16px;top:16px;margin:0}
#csn-paths-body{padding:28px clamp(18px,4vw,36px) 30px;overflow-y:auto}
.csn-d__h{margin:0 0 6px;font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:2rem;letter-spacing:.02em;line-height:1.05}
.csn-d__p{margin:0 0 20px;color:var(--ink2);max-width:60ch}
.csn-d__my{margin:-8px 0 16px;font-size:.875rem;line-height:1.5;color:var(--ink2)}.csn-d__my a{display:inline-block;min-height:24px;font-weight:700;color:var(--ink);text-decoration-color:var(--orange,#C2410C);text-underline-offset:3px}
.csn-d__cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.csn-d__card{display:flex;flex-direction:column;gap:6px;text-align:left;padding:16px 18px;border:1.5px solid var(--line);border-radius:16px;background:#fff}
.csn-d__card:hover{border-color:var(--ink)}a.csn-d__card{color:var(--ink);text-decoration:none}.csn-d__card--inv b{font-size:1.125rem}.csn-d__more{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:20px 0 0}.csn-d__card b{font-size:1rem}.csn-d__card span{font-size:.85rem;color:var(--grey)}
.csn-d__stops{margin:0 0 20px;padding:0;list-style:none;display:grid;gap:8px;counter-reset:s}
.csn-d__stops li{counter-increment:s;display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:baseline}
.csn-d__stops li::before{content:counter(s);display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--sand);font-weight:800;font-size:.85rem}
.csn-d__stops a{font-weight:700;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
.csn-d__stops small{display:block;color:var(--grey);font-size:.84rem}
.csn-d__row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.csn-d__link{border:0;background:none;padding:0;text-decoration:underline;color:var(--grey);font-size:.9rem}
.csp{margin:12px auto 16px;max-width:1240px;padding:14px 20px;border-radius:18px;background:#fff;border:1px solid var(--line);border-left:5px solid var(--orange);box-shadow:0 18px 40px -30px rgba(22,32,43,.4)}
.csp p{margin:0 0 8px!important}
.csp__k{font-size:.72rem!important;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ember)}
.csp__q{font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:1.2rem!important;line-height:1.15;letter-spacing:.02em}
.csp__why{color:var(--ink2);max-width:70ch}
.csp__read a,.csp__do a{font-weight:700;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
.csp__next{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:8px 0 0!important;padding-top:10px;border-top:1px solid var(--line)}
.csp__go{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;background:var(--ink);color:var(--canvas)!important;font-weight:700;text-decoration:none}
.csp__leave{border:0;background:none;padding:0;color:var(--grey);text-decoration:underline;font-size:.88rem}
.csf{margin-top:56px;background:#16202B;color:#FAF7F2;max-width:none!important;padding:0!important}
.csf a{color:#FAF7F2;text-decoration:none}.csf a:hover{text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
.csf h2{margin:0 0 10px!important;padding:0!important;border:0!important;font-family:inherit!important;font-size:.75rem!important;font-weight:700!important;letter-spacing:.08em;text-transform:uppercase;color:#C9C2B6!important}
.csf h2 a{color:#C9C2B6}
/* tap areas (interaction audit, November 2026): footer links grow their touch area without moving anything */
.csf h2 a,.csf li a{display:block;position:relative}.csf h2 a::after,.csf li a::after{content:"";position:absolute;inset:-4px 0}
.csf__up,.csf__ai a,.csf__extra a{position:relative}.csf__up::after,.csf__ai a::after,.csf__extra a::after{content:"";position:absolute;inset:-12px -4px}
.csf ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.csf__in{max-width:1400px;margin:0 auto;padding:36px clamp(16px,3.5vw,40px) 32px}
.csf__top{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 18px;padding-bottom:20px;margin-bottom:22px;border-bottom:1px solid rgba(250,247,242,.18);font-size:.9rem;color:#C9C2B6}
.csf__home{font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:1.25rem;letter-spacing:.06em}
.csf__up{margin-left:auto;font-weight:700}
.csf__grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:24px 32px}
.csf li{font-size:.9rem}.csf a[aria-current]{font-weight:800;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange)}
.csf__social{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:26px 0 0;font-size:.88rem;font-weight:700}.csf__social>span{color:#C9C2B6;margin-right:4px}.csf__social a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid rgba(250,247,242,.35);border-radius:999px}.csf__social svg{width:18px;height:18px;flex:none}
.csf__extra{display:flex;flex-wrap:wrap;gap:8px 22px;margin:26px 0 0;padding-top:18px;border-top:1px solid rgba(250,247,242,.18);font-size:.88rem;font-weight:700}
.csf__ai{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:18px 0 0;padding:12px 16px;border:1px dashed rgba(250,247,242,.4);border-radius:12px;font-size:.88rem;color:#E9E3D8}.csf__ai b{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:#7DDBA6}.csf__ai a{font-weight:700;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
.csf__cite{margin:16px 0 0;font-size:.82rem;color:#C9C2B6;line-height:1.5}.csf__cite b{color:#FAF7F2}
.csf__copy{margin-left:6px;border:1px solid rgba(250,247,242,.35);background:none;color:#FAF7F2!important;border-radius:6px;padding:2px 8px;font-size:.78rem!important}
.csf__text{margin:12px 0 0;font-size:.8rem;color:#C9C2B6}.csf__text a,.csf__cite a{text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
/* fitting the row to its space, in order, at 1024px and wider: tighter gaps, no "/" hint, Search as an icon, Signals left to the
   Evidence panel; then the drawer. Below 1024px the drawer always (the same rules, before any script runs); then tighter
   spacing, Search and the map move into the drawer, Menu shows its icon, and at very large text a second row. The brand,
   Start here and Menu are never hidden. */
.csn--f1 .csn__in{gap:8px 14px}.csn--f1 .csn__groups{gap:0}.csn--f1 .csn__gb{padding:0 8px}.csn--f1 .csn__gb::after{left:8px;right:8px}.csn--f1 .csn__tools{gap:4px 12px}
.csn--f2 .csn__search kbd{display:none}
.csn--f3 .csn__search{min-width:44px;justify-content:center}.csn--f3 .csn__search span{display:none}
.csn--f4 .csn__tools>.csn__signals{display:none}
${DRAWER(".csn.csn--d")}
@media (max-width:1023.98px){${DRAWER(".csn")}}
.csn.csn--m1 .csn__in{gap:6px 6px}
.csn.csn--m1 .csn__tools{gap:2px}
.csn.csn--m1 .csn__home{gap:6px;font-size:.9rem}
.csn.csn--m1 .csn__mark{width:24px}
.csn.csn--m1 .csn__start{padding:0 10px;font-size:.875rem}
.csn.csn--m1 .csn__burger{padding:0 10px}
.csn.csn--m2 .csn__bl{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.csn.csn--m2 .csn__burger{padding:0;min-width:44px;justify-content:center}
.csn.csn--m3 .csn__tools>.csn__search{display:none}
.csn.csn--m4 .csn__tools>.csn__map{display:none}
.csn.csn--d .csn__in{flex-wrap:wrap}
.csn.csn--m5 .csn__in{flex-wrap:wrap;padding-top:6px;padding-bottom:6px}
.csn.csn--m5 .csn__home{white-space:normal;max-width:100%}
@media (max-width:560px){.csn-d{margin-top:4vh;max-height:88vh}.csn-d__h{font-size:1.6rem}.csp{margin:14px 12px 18px;padding:16px 18px}}
.csf__cite [data-csn-cite]{overflow-wrap:anywhere}
/* reflow at large text, on every page: a single long word (a title in the display face, a web address, a figure with its unit)
   wraps only when it does not fit a line, so nothing changes at normal sizes */
body{overflow-wrap:break-word}h1,h2,h3,h4,.pg-h1{overflow-wrap:anywhere}a,li,dd,figcaption,.chip{overflow-wrap:anywhere}select,input,textarea{max-width:100%}td,th,td a,th a{overflow-wrap:break-word}
html{-webkit-tap-highlight-color:transparent}button,[role=button],summary,label{touch-action:manipulation}button,[role=button]{-webkit-user-select:none;user-select:none}
@media (pointer:coarse){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}}
@media (prefers-reduced-motion:reduce){.csn__panel,.csn__sheet,.csn-d[open]{animation:none}.csn__in,.csn__chev{transition:none}}
/* the calm ending, the "changed since" note, the one-minute check, a composite person, where this happens */
.cse{padding:clamp(40px,7vw,80px) clamp(16px,4vw,32px);background:linear-gradient(180deg,rgba(250,247,242,0),#F3EEE7 40%);text-align:center;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;color:#16202B}
.cse__in{max-width:640px;margin:0 auto}.cse__mark{width:96px;height:32px;color:#16202B;margin:0 auto 10px;display:block}
.cse__k{font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#3F4650;margin:14px 0 4px}
.cse__t{font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:clamp(1.3rem,1rem + 1.4vw,1.9rem);line-height:1.1;margin:0 0 6px}
.cse__q{margin:0 auto;font-family:Newsreader,Georgia,serif;font-size:clamp(1.05rem,.95rem + .5vw,1.3rem);line-height:1.5;color:#39424D;max-width:56ch}
.cse__acts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 18px;margin:22px 0 6px;align-items:center}
.cs-sh{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 16px;font:inherit;font-weight:700;font-size:.875rem;line-height:1.2;cursor:pointer;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.cs-sh[hidden]{display:none}.cs-sh svg{width:18px;height:18px;flex:none}.cs-sh:focus-visible{outline:3px solid #F26430;outline-offset:2px}
.cs-sh--end{font-size:1rem;background:#16202B;color:#FAF7F2;border-color:#16202B;min-height:44px}
@media (hover:hover) and (pointer:fine){.cs-sh--top:hover{text-decoration-color:#F26430;text-decoration-thickness:2px}.cs-sh--end:hover{background:#2A3644}}
.cs-sh--top{min-height:44px;padding:0;border:0;border-radius:4px;font-weight:600;text-decoration:underline;text-decoration-color:currentColor;text-decoration-thickness:1px;text-underline-offset:4px}.cs-sh-top{margin:4px 0 6px!important;padding:0!important;max-width:none!important;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;font-size:1rem;line-height:1.4}.cs-sh-top:has(.cs-sh[hidden]){display:none}
nav.tools .cs-sh{background:#fff;color:#16202B;border:2px solid #16202B}
.cs-sh-off{display:block;flex:1 0 100%;margin-top:6px;font-size:.875rem}
.cs-sh-home{display:flex;justify-content:center;padding:32px 16px;background:#FAF7F2;color:#16202B;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif}
.cse__next{font-weight:700;color:#16202B;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:#F26430;text-underline-offset:4px}
.cse__rest{font-size:.88rem;color:#5E6570;margin:12px 0 0}
.csn-new{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;max-width:1400px;margin:8px auto 0;padding:0 clamp(16px,3.5vw,40px);font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;font-size:.86rem}
.csn-new span{display:inline-flex;align-items:center;gap:6px;background:#E8F3EC;color:#174d34;border-radius:999px;padding:4px 12px;font-weight:600}
.csn-new span::before{content:"";width:7px;height:7px;border-radius:50%;background:#1f6f4a}
@media (max-width:479px){.csn-new{flex-wrap:nowrap;gap:0 10px}.csn-new a{flex:none}.csn-new button{flex:none}.csn-new span{padding:4px 0;background:none;font-size:.8rem}.csn-new button{width:32px;min-height:32px;margin-left:auto;padding:0;font-size:0!important;text-decoration:none!important}.csn-new button::before{content:"\\00d7";font-size:1.3rem;line-height:1}}
.csn-new a{color:#16202B;text-underline-offset:3px;text-decoration-color:#F26430}
.csn-new button{font:inherit;font-size:.8rem;background:none;border:0;color:#7A6F63;cursor:pointer;text-decoration:underline}
.csn__canopy{transform-box:fill-box;transform-origin:center;transition:transform 1.2s cubic-bezier(.2,.8,.2,1)}
.cs-tip{position:fixed;z-index:80;pointer-events:none;background:#16202B;color:#FAF7F2;font:600 .8rem/1.3 "Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;padding:6px 10px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.18);opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s}
.cs-tip.is-on{opacity:1;transform:none}.cs-tip small{display:block;font-weight:400;color:#C9CED6;font-size:.7rem}
.cs-check{margin:28px 0;padding:18px 20px;border-radius:14px;background:#fff;border:1px solid #E6DFD4;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif}
.cs-check__q{font-weight:700;margin:0 0 10px}.cs-check__acts{display:flex;flex-wrap:wrap;gap:8px}
.cs-check button{font:inherit;font-weight:600;cursor:pointer;border-radius:999px;padding:7px 16px;border:1.5px solid #16202B;background:#fff;color:#16202B}
.cs-check button.is-main{background:#16202B;color:#FAF7F2}
.cs-check textarea,.cs-check input{font:inherit;width:100%;box-sizing:border-box;border:1px solid #D6CEC2;border-radius:10px;padding:10px 12px;margin:6px 0 10px;background:#FAF7F2}
.cs-check label{font-size:.88rem;font-weight:600;display:block}.cs-check p{margin:6px 0;line-height:1.55}.cs-check .cs-check__small{font-size:.82rem;color:#5E6570}
.cs-where{display:inline-flex;align-items:center;gap:8px;margin:6px 0 14px;font-weight:600;font-size:.95rem}
.cs-where svg{width:18px;height:18px;flex:none}
.cs-person{display:grid;grid-template-columns:56px 1fr;gap:14px;align-items:start;margin:12px 0 14px;padding:14px 16px;background:#fff;border-radius:12px;border:1px solid var(--line,#E6DFD4);border-color:color-mix(in srgb,#F26430 34%,var(--line,#E6DFD4))}
.cs-person svg{width:56px;height:56px;color:#16202B}
.cs-person b{display:block;font-size:.95rem;margin-bottom:2px}.cs-person p{margin:0;line-height:1.55}.cs-person small{display:block;margin-top:6px;font-size:.78rem;color:#7A6F63}
@media (prefers-reduced-motion:reduce){.csn__canopy,.cs-tip{transition:none}}
/* motion (menu audit, November 2026): one ease-out curve; panels drop 4px, the phone menu 8px, dialogs settle from 98%;
   exits are faster than entrances; presses answer at once; nothing bounces or loops; reduced motion turns it all off */
.csn,.csn-d,.csf{--csn-ease:cubic-bezier(.23,1,.32,1)}
@keyframes csn-drop{from{opacity:0;transform:translateY(-4px)}}
@keyframes csn-sheet{from{opacity:0;transform:translateY(-8px)}}
@keyframes csn-pop{from{opacity:0;transform:translateY(6px) scale(.98)}}
@keyframes csn-out{to{opacity:0;transform:translateY(-4px)}}
@keyframes csn-fade{from{opacity:0}}
.csn__panel:not([hidden]){animation:csn-drop .15s var(--csn-ease)}
.csn__sheet:not([hidden]){animation:csn-sheet .18s var(--csn-ease)}
.csn__panel.is-out,.csn__sheet.is-out{animation:csn-out .1s ease-in forwards;pointer-events:none}
.csn-d[open]{animation:csn-pop .18s var(--csn-ease)}
.csn-d.csn-d--instant[open]{animation:none}
.csn__chev{transition:transform .18s var(--csn-ease)}
.csn__gb[aria-expanded="true"] .csn__chev{transform:rotate(180deg)}
.csn__gb,.csn__burger,.csn__start,.csn__search,.csn__signals,.csn__map,.csn__btn,.csn__chb,.csn__dx,.csn-d__x,.csn-d__card,.csf__social a,.csf__copy{transition:transform .1s var(--csn-ease),background-color .15s var(--csn-ease),box-shadow .15s var(--csn-ease);-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.csn__burger:active,.csn__start:active,.csn__btn:active,.csn__dx:active,.csn-d__x:active,.csn-d__card:active,.csf__social a:active,.csf__copy:active{transform:scale(.97)}
.csn__more{margin-top:10px;border-top:1px solid var(--line)}
.csn__more>summary{list-style:none;display:flex;align-items:center;gap:8px;min-height:44px;padding:4px 2px;font-weight:700;font-size:.92rem;cursor:pointer;color:var(--ink)}
.csn__more>summary::-webkit-details-marker{display:none}
.csn__more>summary .csn__chev{margin-left:auto}
.csn__more[open]>summary .csn__chev{transform:rotate(180deg)}
.csn__more-n{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:22px;padding:0 6px;border-radius:999px;background:var(--sand);font-size:.75rem;font-weight:700}
.csn__more>ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:2px 12px}
.csn__more[open]>ul{animation:csn-fade .16s var(--csn-ease)}
.csn__more li a{display:block;padding:8px 10px;border-radius:10px;text-decoration:none}
.csn__more li a b{display:block;font-size:.92rem}
.csn__more li a small{display:block;font-size:.8rem;line-height:1.35;color:var(--grey)}
.csn__more li a[aria-current]{background:var(--sand)}
.csn__more--sheet{margin:6px 0 0}
.csn-d__x--top{min-height:44px;min-width:44px;padding:0 14px!important}
.csn-d__all{position:relative;display:inline-block}.csn-d__all::after{content:"";position:absolute;inset:-12px -4px}
@media (hover:hover) and (pointer:fine){.csn__more li a:hover{background:var(--canvas)}.csn__more>summary:hover{color:var(--ember)}}
@media (prefers-reduced-motion:reduce){.csn__panel:not([hidden]),.csn__sheet:not([hidden]),.csn-d[open],.csn__more[open]>ul{animation:none}.csn__panel.is-out,.csn__sheet.is-out{animation:none}.csn__chev,.csn__gb,.csn__burger,.csn__start,.csn__search,.csn__signals,.csn__map,.csn__btn,.csn__chb,.csn__dx,.csn-d__x,.csn-d__card,.csf__social a,.csf__copy{transition:none}.csn__burger:active,.csn__start:active,.csn__btn:active,.csn__dx:active,.csn-d__x:active,.csn-d__card:active,.csf__social a:active,.csf__copy:active{transform:none}}
/* "New" on the hub pages (tools/build-pages.js); the menu itself carries no badges */
.csn__new{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;border:1px solid var(--line);background:var(--sand-50,#FBF7F1);color:var(--ink);font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.4;vertical-align:2px}
@media print{.csn,.csf,.csn-skip,.ticker,.csp,.csn-d,.cse,.csx,.invite,.csn-new,.cs-check,.cs-sh,.cs-sh-top,.cs-sh-home{display:none!important}}`;

// The behaviour: menu panels, phone menu, search, paths and the citation copy. Plain ES5, no libraries.
// what the spotlights carry into the browser: the Heat Clock's moments (the same choice of moment as the homepage strip,
// tools/home-clock/nearest.js), the El Niño guide while the outlook it rests on is current, and where the Fund snapshot is
const NEAR = require("./home-clock/nearest.js").SRC;
function spotData() {
  const S = MENU.spots, out = { clock: null, season: null, open: { url: "/menu-spot.json", n: S.open.n, go: S.open.go, dl: "Deadline" } };
  const K = require("./home-text.js").CLOCK;
  if (K && K.on) {
    const day = require("../data/core/HEATWAVE_DAY.json").map(h => h.time);
    out.clock = { S: day.filter(t => K.moments[t]).map(t => { const k = K.moments[t]; return [t, k.tz, k.place, k.q, t.replace(":", "")]; }), lab: S.clock.label, go: S.clock.go };
  }
  try {
    const st = JSON.parse(fs.readFileSync(path.join(SITE_DIR, "enso-outlook.json"), "utf8")).status || {}, E = require("./el-nino-text.js");
    const until = Date.parse(st.next + "T00:00:00Z"), today = Date.parse(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
    if (/El Niño (Watch|Advisory)/.test(st.label || "") && until > today && fs.existsSync(path.join(__dirname, "..", S.season.elnino.href.replace(/^\//, ""), "index.html")))
      out.season = { until, m: st.label, h: E.TITLE, d: String(E.DESC).split(/(?<=\.)\s/)[0], href: S.season.elnino.href, go: S.season.elnino.go };
  } catch (e) { out.season = null; }
  return out;
}
function js() {
  // the three invitations: the systems count is read from the map's own data, never typed
  const SYS = require("../data/core/SYSTEMS.json").length;
  const P = { sys: SYS, end: PATHS.end, paths: PATHS.paths.map(p => ({ id: p.id, label: p.label, short: p.short, card: p.card, join: p.join, stops: p.stops.map(s => ({ url: s.url, q: s.q })) })) };
  const G = GROUPS.map(g => ({ id: g.id, urls: [g.hub, g.lead[0], ...g.items.map(i => i[0])].filter(u => !u.includes("#")) }));
  // what the spotlights may say, decided at build time and checked again in the browser when a panel opens
  P.spot = spotData();
  // the continuation row: a saved plan (the plan page's own resume key) and the titles of path stops, never a guess
  P.plan = { key: "bth-plan-v1", url: "/plan/", fin: "/plan/#plan-fin", finTitle: W.plan_fin_title, my: W.my, t: W.plan, title: NAMES["/plan/"] || "Plan a response" };
  P.names = Object.fromEntries(PATHS.paths.flatMap(p => p.stops.map(s => [s.url, NAMES[s.url] || s.q])));
  P.my = { t: W.my, cue: W.my_cue };
  P.w = { cont: W.continue, path: W.path, fin: W.plan_fin, check: W.plan_check };
  // the shared reading of a saved plan (plan-state.js at the site root) loads only when a continuation is about to show
  // (Act's panel, the drawer), so the header carries no plan logic on pages where no one opens them
  return `(function(){var P=${JSON.stringify(P)},G=${JSON.stringify(G)},KEY="cs-path",H=document.querySelector(".csn");if(!H)return;
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var get=function(){try{return localStorage.getItem(KEY)}catch(e){return null}},set=function(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}};
var IN=$(".csn__in"),open=null,pinned=false,sheet=$("#csn-sheet"),bur=$(".csn__burger"),scrim=$(".csn__scrim");
/* the header's measured heights: the whole header for scroll padding (--csn-h), its top row for the panel and drawer (--csn-bar) */
function setBar(){document.documentElement.style.setProperty("--csn-h",H.getBoundingClientRect().height+"px");if(IN)H.style.setProperty("--csn-bar",IN.getBoundingClientRect().height+"px")}
setBar();
/* fit the header to the space it has (the csn--f and csn--m steps in the styles); re-checked when fonts load, the window
   turns or resizes, and the text is zoomed */
(function(){var HM=$(".csn__home"),TL=$(".csn__tools"),MN=$(".csn__main");if(!IN||!HM||!TL)return;var WIDE=window.matchMedia?matchMedia("(min-width: 1024px)"):{matches:true},F=["csn--f1","csn--f2","csn--f3","csn--f4"],M=["csn--m1","csn--m2","csn--m3","csn--m4","csn--m5"],lastW=-1,raf=0;
var over=function(){return TL.offsetTop>HM.offsetTop+4||IN.scrollWidth>IN.clientWidth+1||(MN&&MN.offsetParent&&MN.scrollWidth>MN.clientWidth+1)};
var fit=function(){raf=0;var w=IN.clientWidth;if(w===lastW)return;lastW=w;F.concat(M,["csn--d"]).forEach(function(c){H.classList.remove(c)});
 var k=0,d=!WIDE.matches;if(!d){while(k<F.length&&over())H.classList.add(F[k++]);if(over()){d=true;F.forEach(function(c){H.classList.remove(c)})}}
 if(d){H.classList.add("csn--d");k=0;while(k<M.length&&over())H.classList.add(M[k++])}
 H.setAttribute("data-fit",(d?"d":"f")+k);if(d&&open)close(false,true);if(!d&&sheet&&!sheet.hidden)sheetSet(false,true);setBar()};
var ask=function(force){if(force)lastW=-1;if(!raf)raf=requestAnimationFrame(fit)};
fit();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ask(true)});
if(WIDE.addEventListener)WIDE.addEventListener("change",function(){ask(true)});else if(WIDE.addListener)WIDE.addListener(function(){ask(true)});
if(window.ResizeObserver){new ResizeObserver(function(){if(IN.clientWidth!==lastW)ask();setBar()}).observe(IN);var hw=-1;new ResizeObserver(function(){var x=Math.round(HM.getBoundingClientRect().height*100+TL.scrollWidth);if(hw>=0&&x!==hw)ask(true);hw=x}).observe(HM)}else addEventListener("resize",function(){ask();setBar()});
})();
/* back to top: #top is the sticky header, which the browser counts as already on screen, so the link would not move.
   Scroll to the very top instead, and put keyboard focus on the header so the next Tab continues from there */
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href="#top"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
 var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;try{scrollTo({top:0,behavior:rm?"auto":"smooth"})}catch(x){scrollTo(0,0)}
 if(!H.hasAttribute("tabindex"))H.setAttribute("tabindex","-1");try{H.focus({preventScroll:true})}catch(x){H.focus()}});
/* slimmer header once the reader scrolls (held while a panel is open, then set again for where the page is) */
var slim=function(){if(open)return;H.classList.toggle("csn--slim",scrollY>40)};addEventListener("scroll",slim,{passive:true});slim();
/* menu panels: disclosure buttons, one panel open at a time. A click, Enter or Space pins a panel open, and a second one
   closes it; a mouse resting 120ms on a section opens it, and leaving both for 250ms closes it, unless it was pinned. While the
   pointer travels down towards an open panel, passing over another section does not switch to it. */
var btns=$$(".csn__gb"),RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:true},FINE=window.matchMedia?matchMedia("(hover: hover) and (pointer: fine)"):{matches:false},tIn=0,tOut=0,noHover=null,lastY=0,dy=0;
// closing gets a short exit so a panel never vanishes mid-glance; switching panels and reduced motion are instant
function hideLater(el,now){clearTimeout(el._csnT);if(now||RM.matches){el.hidden=true;el.classList.toggle("is-out",false);return}el.classList.add("is-out");el._csnT=setTimeout(function(){el.hidden=true;el.classList.toggle("is-out",false)},100)}
function showNow(el){clearTimeout(el._csnT);el.classList.toggle("is-out",false);el.hidden=false}
function panelOf(b){return $("#"+b.getAttribute("aria-controls"))}
function clearT(){clearTimeout(tIn);clearTimeout(tOut);tIn=tOut=0}
function close(refocus,now){clearT();if(!open)return;var b=open;b.setAttribute("aria-expanded","false");hideLater(panelOf(b),now);open=null;pinned=false;if(scrim)scrim.hidden=true;slim();if(refocus){noHover=b;b.focus()}}
function show(b,pin){clearT();if(open===b){if(pin)pinned=true;return}var was=open,p=panelOf(b);if(was){was.setAttribute("aria-expanded","false");hideLater(panelOf(was),true)}
 b.setAttribute("aria-expanded","true");p.classList.toggle("csn__panel--swap",!!was);showNow(p);open=b;pinned=!!pin;if(scrim)scrim.hidden=false;setBar();spots(p);cont(b.getAttribute("data-g"),p)}
function later(b){clearTimeout(tIn);tIn=setTimeout(function(){if(b.matches(":hover")&&!(open&&pinned))show(b,false)},120)}
function leave(){clearTimeout(tOut);tOut=setTimeout(function(){if(open&&!pinned&&!open.parentNode.matches(":hover"))close()},250)}
document.addEventListener("pointermove",function(e){dy=e.clientY-lastY;lastY=e.clientY},{passive:true});
btns.forEach(function(b,i){var li=b.parentNode;
 b.addEventListener("click",function(){if(open===b&&pinned)close();else show(b,true)});
 b.addEventListener("pointerenter",function(e){if(e.pointerType!=="mouse"||!FINE.matches||noHover===b)return;clearTimeout(tOut);if(open===b||(open&&pinned))return;later(b)});
 b.addEventListener("pointermove",function(e){if(e.pointerType==="mouse"&&open&&open!==b&&!pinned&&dy>0)later(b)});
 b.addEventListener("pointerleave",function(){if(noHover===b)noHover=null;clearTimeout(tIn)});
 li.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"&&open&&!pinned)leave()});
 li.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"&&open===b)clearTimeout(tOut)});
 b.addEventListener("keydown",function(e){var k=e.key;if(k==="ArrowRight"||k==="ArrowLeft"){e.preventDefault();var n=btns[(i+(k==="ArrowRight"?1:btns.length-1))%btns.length];n.focus();if(open)show(n,true)}
  else if(k==="ArrowDown"){e.preventDefault();if(open!==b)show(b,true);var a=$("a",panelOf(b));if(a)a.focus()}});
 li.addEventListener("focusout",function(e){var t=e.relatedTarget;if(open===b&&t&&!li.contains(t))close()});
 panelOf(b).addEventListener("click",function(e){if(e.target.closest("a"))close(false,true)})});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&open&&!document.querySelector("dialog[open]")){e.preventDefault();close(true)}});
document.addEventListener("click",function(e){if(open&&!e.target.closest(".csn__groups"))close()});
addEventListener("scroll",function(){clearTimeout(tIn)},{passive:true});addEventListener("resize",function(){clearTimeout(tIn);clearTimeout(tOut)});
/* the spotlights: each panel opens on its evergreen first state, and a live choice replaces it only while it is valid */
var nearT=${NEAR},valid=${SPOT_VALID},snap=null,snapAsk=null;
function fill(s,v){var t=function(k,x){var e=$('[data-s="'+k+'"]',s);if(!e)return;e.textContent=x||"";e.hidden=!x};t("m",v.m);t("h",v.h);t("d",v.d);var a=$('[data-s="a"]',s);if(a){a.setAttribute("href",v.href);$('[data-s="g"]',a).textContent=v.go}}
function spots(p){var s=$("[data-csn-spot]",p),D=P.spot;if(!s)return;if(s._first==null)s._first=s.innerHTML;var k=s.getAttribute("data-csn-spot"),back=function(){s.innerHTML=s._first};
 if(k==="clock"&&D.clock){var m=D.clock.S[nearT(D.clock.S,new Date())];fill(s,{m:m[0]+" · "+m[2],h:m[3],d:D.clock.lab,href:"/story/#watch-day-"+m[4],go:D.clock.go})}
 else if(k==="season"){if(D.season&&Date.now()<D.season.until)fill(s,D.season);else back()}
 else if(k==="open"&&D.open){var use=function(j){if(!valid(j,Date.now()))return back();var f=j.feat;fill(s,{m:D.open.n.replace("{n}",j.n.toLocaleString("en")).replace("{date}",new Date(j.asof+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})),h:f.title,d:[f.org,f.deadline?(/^No /.test(f.deadline)?f.deadline:D.open.dl+": "+f.deadline):""].filter(Boolean).join(" · "),href:"/opportunities/"+f.id+"/",go:D.open.go})};
  if(snap)use(snap);else{if(!snapAsk&&window.fetch)snapAsk=fetch(D.open.url,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){snap=j;return j},function(){snapAsk=null;return null});if(snapAsk)snapAsk.then(function(j){if(j&&!p.hidden)use(j)})}}}
/* one continuation at most: a plan saved in this browser (Act and the drawer), else the next stop not yet seen on the
   reader's chosen path; nothing when neither is there, when storage is blocked, or when the link is already in view */
var psAsk=null;function needPS(cb){if(window.CS_PLAN_STATE)return cb();if(!psAsk){psAsk=[];var d={};try{d=JSON.parse(document.getElementById("cs-share-data").textContent)}catch(e){}var v=(d.js||"").split("?v=")[1],s=document.createElement("script");s.src="/plan-state.js"+(v?"?v="+v:"");s.onload=s.onerror=function(){var q=psAsk;psAsk=false;q.forEach(function(f){f()})};document.head.appendChild(s)}if(psAsk)psAsk.push(cb);else cb()}
function cont(where,root){var c=$('[data-csn-cont="'+where+'"]',root||document);if(!c)return;var row=null;
 if((where==="act"||where==="drawer")&&!window.CS_PLAN_STATE&&psAsk!==false){var hasPlan=false;try{hasPlan=!!localStorage.getItem(P.plan.key)}catch(e){}if(hasPlan)return needPS(function(){cont(where,root)})}
 if(where==="act"||where==="drawer"){var raw=null;try{raw=localStorage.getItem(P.plan.key)}catch(e){}var ps=window.CS_PLAN_STATE?CS_PLAN_STATE.read(raw):{state:"none"};
  /* the same reading as the planner (plan-state.js): actions, a place or other entered work resume the plan; money routes or
     funding reviews with no action resume the funding part; a file this site cannot read goes to My Common Shade, which explains */
  if(ps.state==="work")row=ps.kind==="finance"?[P.plan.fin,P.w.fin,P.plan.finTitle]:[P.plan.url,P.plan.t,P.plan.title];
  else if(ps.state==="malformed"||ps.state==="unsupported")row=["/my/#work",P.w.check,P.plan.my]}
 if(!row){var p=byId(get());if(p){var seen=load("cs-path-seen",{}),done=(seen&&seen[p.id])||[],stop=p.stops.filter(function(s){return s.url!==here&&done.indexOf(s.url)<0&&(where==="drawer"||groupOf(s.url)===where)})[0];
  if(stop&&!$$("a",root).some(function(a){return a.getAttribute("href")===stop.url}))row=[stop.url,P.w.path,P.names[stop.url]||stop.q]}}
 if(!row){c.hidden=true;c.innerHTML="";return}c.innerHTML=esc(row[1])+': <a href="'+esc(row[0])+'">'+esc(row[2])+' <span aria-hidden="true">→</span></a>';c.hidden=false}
/* the drawer: a modal sheet under the header row. While it is open the page behind is inert and stays where it was, Tab stays
   inside, and Escape or Close returns focus to Menu. Focus goes to Close, not the search field, so no keyboard springs up. */
var sy=0;
// the drawer fills the window below where it starts (the ticker above the bar differs from page to page), re-measured on resize
function fitSheet(){if(!sheet||sheet.hidden)return;var vh=window.visualViewport?visualViewport.height:innerHeight,t=Math.max(0,Math.round(IN.getBoundingClientRect().bottom));sheet.style.position="fixed";sheet.style.top=t+"px";var an=sheet.style.animation;sheet.style.animation="none";var r=sheet.getBoundingClientRect().top;sheet.style.animation=an;if(Math.abs(r-t)>1)sheet.style.top=Math.round(2*t-r)+"px";sheet.style.height=Math.max(160,Math.round(vh-t))+"px"}
addEventListener("resize",function(){if(sheetOpen())fitSheet()});
function sheetOpen(){return sheet&&!sheet.hidden&&!sheet.classList.contains("is-out")}
function sheetSet(v,quiet){if(!sheet||v===sheetOpen())return;if(v){sy=scrollY;close(false,true);setBar();showNow(sheet);fitSheet();cont("drawer",sheet)}else hideLater(sheet);
 if(bur)bur.setAttribute("aria-expanded",String(v));document.documentElement.style.overflow=v?"hidden":"";
 [].forEach.call(document.body.children,function(k){if(k===H||k.contains(H)||k.tagName==="SCRIPT")return;if(v){if(!k.inert){k.inert=true;k.setAttribute("data-csn-inert","")}}else if(k.hasAttribute("data-csn-inert")){k.inert=false;k.removeAttribute("data-csn-inert")}});
 var pf=function(e){try{e.focus({preventScroll:true})}catch(x){e.focus()}};if(v){var x=$("[data-csn-close]",sheet);if(x)pf(x)}else{if(!quiet&&bur)pf(bur);if(Math.abs(scrollY-sy)>1)scrollTo(0,sy)}}
if(bur)bur.addEventListener("click",function(){sheetSet(!sheetOpen())});
if(sheet){$$("[data-csn-close]",sheet).forEach(function(x){x.addEventListener("click",function(){sheetSet(false)})});
 sheet.addEventListener("click",function(e){if(e.target.closest("a"))sheetSet(false,true)});
 $$(".csn__chb",sheet).forEach(function(b){b.addEventListener("click",function(){var on=b.getAttribute("aria-expanded")!=="true";$$(".csn__chb",sheet).forEach(function(o){o.setAttribute("aria-expanded","false");$("#"+o.getAttribute("aria-controls")).hidden=true});if(on){b.setAttribute("aria-expanded","true");$("#"+b.getAttribute("aria-controls")).hidden=false}})});
 sheet.addEventListener("keydown",function(e){if(e.key!=="Tab")return;var f=$$("a[href],button,input",sheet).filter(function(x){return x.offsetParent&&!x.closest("[hidden]")});if(!f.length)return;var a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
 var dq=$("[data-csn-dq]",sheet);if(dq)dq.addEventListener("submit",function(e){e.preventDefault();var v=$("input",dq).value.trim();sheetSet(false,true);openSearch(false,v,bur)})}
window.addEventListener("pageshow",function(){if(sheetOpen())sheetSet(false,true);else document.documentElement.style.overflow=""});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&sheetOpen()&&!document.querySelector("dialog[open]")){e.preventDefault();sheetSet(false)}});
/* search: the index, and the rules for close matches (/search-close.js), load the first time it is opened, the index checked with the server each time (no-cache), so a reader never searches yesterday's list */
var sd=$("#csn-search-d"),q=$("#csn-q"),res=$("#csn-res"),idx=null,sel=-1;
var sret=null;
// value: the exact words a reader typed in the drawer's field; ret: where focus goes back to when search closes
function openSearch(fast,value,ret){if(!sd||!sd.showModal)return location.href="/sources/";sheetSet(false,true);close(false,true);sret=ret||null;sd.classList.toggle("csn-d--instant",fast===true);var y0=scrollY;sd.showModal();q.value=value||"";full=false;try{q.focus({preventScroll:true})}catch(x){q.focus()}if(Math.abs(scrollY-y0)>1)scrollTo(0,y0);res.innerHTML="";sel=-1;q.removeAttribute("aria-activedescendant");q.setAttribute("aria-expanded","false");if(chips)chips.hidden=false;
 if(!window.CS_CLOSE){var e=document.createElement("script");e.src="/search-close.js";e.onload=run;document.head.appendChild(e)}
 if(!idx)fetch("/search-index.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(j){idx=j;run()}).catch(function(){$("#csn-hint").textContent="Search could not load. Try the menu."});else if(q.value)run()}
if(sd)sd.addEventListener("close",function(){if(sret&&document.contains(sret)&&sret.offsetParent){var r=sret,y=scrollY;sret=null;setTimeout(function(){try{r.focus({preventScroll:true})}catch(x){r.focus()}if(Math.abs(scrollY-y)>1)scrollTo(0,y)},0)}sret=null});
$$("[data-csn-search]").forEach(function(b){b.addEventListener("click",function(){openSearch(false)})});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="/"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.isComposing&&!document.querySelector("dialog[open]")&&!sheetOpen()&&!(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName))){e.preventDefault();openSearch(true)}});
var norm=function(s){return s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")};
function lev(a,b,m){if(Math.abs(a.length-b.length)>m)return m+1;var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var c=[i],lo=i;for(j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<lo)lo=c[j]}if(lo>m)return m+1;p=c}return p[b.length]}
function near(v,h){var m=v.length>=8?2:v.length>=5?1:0;if(!m)return false;var t=h.split(/[^a-z0-9]+/);for(var i=0;i<t.length;i++)if(t[i].length>=v.length-m&&lev(v,t[i],m)<=m)return true;return false}
function depth(u){return u.split("#")[0].split("/").filter(Boolean).length+(u.indexOf("#")>-1?1:0)}
function score(w,list){return list.map(function(x){var s=0,t=norm(x.t),k=norm(x.k||"");w.forEach(function(v){if(t.indexOf(v)===0)s+=3;else if(t.indexOf(v)>-1)s+=2;else if(k.indexOf(v)>-1||near(v,t))s+=1});return[(1+s)*(x.w||1),x]}).sort(function(a,b){return b[0]-a[0]||depth(a[1].u)-depth(b[1].u)})}
// the first 24 results, up to 8 a group, then "Show all", which lists every page that matches
var full=false;
function run(){if(!idx)return;var w=norm(q.value).split(/\\s+/).filter(Boolean);sel=-1;q.removeAttribute("aria-activedescendant");if(chips)chips.hidden=!!w.length;if(!w.length){res.innerHTML="";q.setAttribute("aria-expanded","false");return}
 var hay=function(x){return norm(x.t+" "+x.d+" "+(x.k||""))},close=false;
 var hits=score(w,idx.filter(function(x){var h=hay(x);return w.every(function(v){return h.indexOf(v)>-1})}));
 if(!hits.length){hits=score(w,idx.filter(function(x){var h=hay(x);return w.every(function(v){return h.indexOf(v)>-1||near(v,h)})}));close=hits.length>0}
 var some=hits.length<3&&window.CS_CLOSE?CS_CLOSE(w,idx,norm,depth).filter(function(m){return!hits.some(function(h){return h[1]===m[1]})}):[],opt=function(x){return'<li><a role="option" id="csn-o'+(n++)+'" aria-selected="false" href="'+esc(x.u)+'"><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></a></li>'};
 var total=hits.length,shown=0;if(!full)hits=hits.slice(0,24);var groups={},order=[],n=0;hits.forEach(function(h){var x=h[1];if(!groups[x.g]){groups[x.g]=[];order.push(x.g)}if(full||groups[x.g].length<8){groups[x.g].push(x);shown++}});
 res.innerHTML=hits.length||some.length?(close?'<li role="presentation" class="csn-d__close">Close spellings</li>':'')+order.map(function(g){return'<li role="presentation">'+esc(g)+'</li>'+groups[g].map(opt).join("")}).join("")+(some.length?'<li role="presentation" class="csn-d__close">'+(hits.length?"Also close":"No page has all of those words. These come closest")+'</li>'+some.map(function(m){return opt(m[1])}).join(""):'')+(shown<total?'<li><a role="option" id="csn-o'+(n++)+'" aria-selected="false" href="#" data-csn-all><b>Show all '+total+' results</b></a></li>':''):'<li role="presentation">Nothing found. Try fewer words, or a place name.</li>';
 q.setAttribute("aria-expanded",String(hits.length+some.length>0))}
var chips=$("#csn-chips");if(chips)$$("button",chips).forEach(function(c){c.addEventListener("click",function(){q.value=c.textContent;full=false;run();q.focus()})});
function showAll(){full=true;run();q.focus()}
if(res)res.addEventListener("click",function(e){if(e.target.closest("[data-csn-all]")){e.preventDefault();showAll()}});
if(q){q.addEventListener("input",function(){full=false;run()});q.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();sd.close();return}var a=$$("a",res);if(!a.length)return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:a.length-1))%a.length;a.forEach(function(x,i){x.setAttribute("aria-selected",String(i===sel))});q.setAttribute("aria-activedescendant",a[sel].id);a[sel].scrollIntoView({block:"nearest"})}
 else if(e.key==="Enter"){e.preventDefault();var t=a[sel]||a[0];if(t.hasAttribute("data-csn-all"))showAll();else location.href=t.href}})}
/* paths by role */
var pd=$("#csn-paths-d"),body=$("#csn-paths-body"),here=location.pathname;
var byId=function(id){return P.paths.filter(function(p){return p.id===id})[0]};
/* My Common Shade, one quiet link near the top of Start here (the chooser and a chosen path), never instead of either */
function myLink(){return'<p class="csn-d__my"><a href="/my/"'+(here==="/my/"?' aria-current="page"':'')+'>'+esc(P.my.t)+'</a> <span>'+esc(P.my.cue)+'</span></p>'}
function chooser(){var inv=[["/story/#day","Feel it","Spend a minute inside someone’s hot day."],["/story/#explore","Understand it","Explore how heat travels through "+P.sys+" connected systems."],["/act/","Act on it","Find tools and protection for your work."]],cur=byId(get());
 body.innerHTML='<h2 class="csn-d__h" id="csn-paths-h">Where would you like to begin?</h2>'+myLink()+'<div class="csn-d__cards csn-d__cards--inv">'+inv.map(function(i){return'<a class="csn-d__card csn-d__card--inv" href="'+i[0]+'"><b>'+esc(i[1])+' <span aria-hidden="true">→</span></b><span>'+esc(i[2])+'</span></a>'}).join("")+'</div><p class="csn-d__p csn-d__more">'+(cur?'<button type="button" class="csn__btn" data-resume>Continue the '+esc(cur.short)+' path</button> ':'')+'<button type="button" class="csn__btn" data-roles>Browse by role</button> <button type="button" class="csn-d__link" data-csn-findq>Already know what you need? Search Common Shade.</button></p>'}
function roles(){body.innerHTML='<h2 class="csn-d__h" id="csn-paths-h">A short route for your work</h2><p class="csn-d__p">Choose a path for a short, guided route through the site. You can leave it at any time, and nothing is shared: your choice stays in this browser.</p><div class="csn-d__cards">'+P.paths.map(function(p){return'<button type="button" class="csn-d__card" data-pick="'+p.id+'"><b>'+esc(p.label)+'</b><span>'+esc(p.card)+'</span></button>'}).join("")+'</div><p class="csn-d__p csn-d__more"><button type="button" class="csn-d__link" data-back>Back to where to begin</button><a class="csn-d__all" href="/paths/">See every path as a page</a></p>'}
function view(p){var at=-1;p.stops.forEach(function(s,i){if(s.url===here)at=i});
 body.innerHTML='<h2 class="csn-d__h" id="csn-paths-h">'+esc(p.label)+'</h2>'+myLink()+'<p class="csn-d__p">'+esc(p.card)+'</p><ol class="csn-d__stops">'+p.stops.map(function(s,i){return'<li><span><a href="'+s.url+'">'+esc(s.q)+'</a>'+(i===at?'<small>You are here</small>':'')+'</span></li>'}).join("")+'<li><span><a href="'+P.end.url+'">'+esc(P.end.q)+'</a><small>'+esc(p.join)+'</small></span></li></ol><div class="csn-d__row"><a class="csp__go" href="'+p.stops[Math.max(0,at+1<p.stops.length?at+1:0)].url+'">'+(at<0?"Start at stop 1":at+1<p.stops.length?"Go to the next stop":"Start again")+' <span aria-hidden="true">→</span></a><button type="button" class="csn__btn" data-change>Change path</button><button type="button" class="csn-d__link" data-csn-leave>Leave the path: show everything</button></div><p class="csn-d__p csn-d__more"><button type="button" class="csn-d__link" data-back>Where would you like to begin?</button></p>'}
function openPaths(){if(!pd||!pd.showModal)return location.href="/paths/";sheetSet(false,true);close(false,true);var p=byId(get());p?view(p):chooser();pd.showModal()}
$$("[data-csn-paths]").forEach(function(b){b.addEventListener("click",openPaths)});
if(body)body.addEventListener("click",function(e){var k=e.target.closest("[data-pick]");if(k){set(k.getAttribute("data-pick"));apply();view(byId(get()));return}if(e.target.closest("[data-change]")||e.target.closest("[data-roles]")){roles();return}if(e.target.closest("[data-back]")){chooser();return}if(e.target.closest("[data-resume]")){view(byId(get()));return}if(e.target.closest("[data-csn-findq]")){pd.close();openSearch(false)}});
document.addEventListener("click",function(e){if(e.target.closest("[data-csn-leave]")){set(null);apply();if(pd&&pd.open)pd.close()}});
document.addEventListener("click",function(e){var k=e.target.closest("[data-csn-setpath]");if(k)set(k.getAttribute("data-csn-setpath"))});
function groupOf(u){for(var i=0;i<G.length;i++)if(G[i].urls.indexOf(u)>-1)return G[i].id;return null}
function apply(){var p=byId(get());H.classList.toggle("csn--onpath",!!p);$$("[data-csn-pathlabel]").forEach(function(x){x.textContent="Start here"});
 $$(".csp").forEach(function(c){c.hidden=!p||c.getAttribute("data-csp")!==p.id});
 var bar=$("[data-csn-pathbar]"),card=$(".csp:not([hidden])");if(bar){if(!p||card){bar.hidden=true}else{var at=-1;p.stops.forEach(function(s,i){if(s.url===here)at=i});var nx=at>-1?p.stops[at+1]:p.stops[0];
  bar.innerHTML='<span>On the <b>'+esc(p.short)+'</b> path'+(at>-1?' · stop '+(at+1)+' of '+p.stops.length:'')+'</span>'+(nx?'<a href="'+nx.url+'">'+(at>-1?"Next":"Start")+': '+esc(nx.q)+' →</a>':'<a href="'+P.end.url+'">Last stop: '+esc(P.end.q)+' →</a>')+'<button type="button" data-csn-leave>Leave</button>';bar.hidden=false}}
}
apply();
/* ---- remembering, gently: everything below stays in this browser only ---- */
function load(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var today=new Date().toISOString().slice(0,10);
/* changed since your last visit, and a new monthly brief */
(function(){var visits=load("cs-visits",{}),brief=${JSON.stringify(BRIEF)};
 /* the monthly brief: on every page of every visit (site owner's choice), resting for the rest of a visit once answered */
 if(here==="/whats-new/"&&brief)save("cs-brief-seen",brief);
 visits[here]=today;save("cs-visits",visits);
 /* the notice itself is put in place while the page is read in (NOTE_JS), so it never pushes the page down; here it is only wired */
 var bar=$(".csn-new");if(!bar)return;
 function rest(){save("cs-brief-seen",brief);try{sessionStorage.setItem("cs-brief-rest","1")}catch(e){}}
 var d=$("[data-csn-dismiss]",bar);if(d)d.addEventListener("click",function(){rest();bar.remove()});var r=$("[data-csn-briefread]",bar);if(r)r.addEventListener("click",rest)})();
/* the canopy in the logo widens a little with each stop of a path you walk */
(function(){var p=byId(get()),c=$(".csn__canopy");if(!p||!c)return;var seen=load("cs-path-seen",{}),list=seen[p.id]||[];
 if(p.stops.some(function(s){return s.url===here})&&list.indexOf(here)<0){list.push(here);seen[p.id]=list;save("cs-path-seen",seen)}
 var done=p.stops.filter(function(s){return list.indexOf(s.url)>-1}).length,f=done/p.stops.length;
 requestAnimationFrame(function(){c.style.transform="scaleX("+(0.82+0.3*f).toFixed(3)+")"});
 var home=$(".csn__home");if(home)home.setAttribute("title",p.short+" path: "+done+" of "+p.stops.length+" stops seen");
 var bar=$("[data-csn-pathbar]");if(bar&&f===1&&!load("cs-path-done-"+p.id,false)){save("cs-path-done-"+p.id,true);var t=document.createElement("span");t.className="csn__thanks";t.textContent=" You have walked the whole path. Thank you.";bar.appendChild(t)}})();
/* share this page: show the buttons, and load the panel (share.js) on the first press */
var shWait=null;function shOpen(b){if(window.CS_SHARE)return CS_SHARE.open(b);if(shWait)return;var d={};try{d=JSON.parse(document.getElementById("cs-share-data").textContent)}catch(e){}
 shWait=b;var s=document.createElement("script");s.src=d.js||"/share.js";s.onload=function(){shWait=null;if(window.CS_SHARE)CS_SHARE.open(b)};
 s.onerror=function(){shWait=null;if(!document.getElementById("cs-sh-off")){var m=document.createElement("span");m.id="cs-sh-off";m.className="cs-sh-off";m.setAttribute("role","status");b.parentNode.insertBefore(m,b.nextSibling);m.textContent="Sharing could not load. Copy the address from your browser to share this page."}};document.head.appendChild(s)}
$$("[data-cs-share]").forEach(function(b){b.hidden=false;b.addEventListener("click",function(){shOpen(b)})});
/* My Common Shade: the Save buttons (/save.js, written by tools/build-my.js), only on pages that hold savable items */
(function(){if(!new RegExp("^/(solutions(/[a-z0-9_]+)?|heat-network|evidence-map|heat-economy/money|signals|opportunities(/[a-z0-9-]+)?|cities/[a-z0-9-]+)/$").test(location.pathname))return;var d={};try{d=JSON.parse(document.getElementById("cs-share-data").textContent)}catch(e){}var v=(d.js||"").split("?v=")[1],s=document.createElement("script");s.src="/save.js"+(v?"?v="+v:"");s.defer=true;document.head.appendChild(s)})();
/* hover or focus a city: its heat right now, from the readings the live ticker already keeps */
(function(){var live=load("bth-live-v1",null);if(!live||!live.cities)return;var tip=null;
 function show(a){var m=(a.getAttribute("href")||"").match(new RegExp("(?:/cities/([a-z]+))|(?:#city-([a-z]+))"));if(!m)return;var id=m[1]||m[2],c=live.cities[id];if(!c||Date.now()-live.at>3*36e5)return;
  if(!tip){tip=document.createElement("div");tip.className="cs-tip";tip.setAttribute("role","tooltip");document.body.appendChild(tip)}
  tip.innerHTML=Math.round(c.t)+"°C now · feels like "+Math.round(c.feels)+"°C<small>Model estimate, not an official warning</small>";
  var r=a.getBoundingClientRect();tip.style.left=Math.min(innerWidth-220,Math.max(8,r.left))+"px";tip.style.top=(r.bottom+8)+"px";tip.classList.add("is-on")}
 function hide(){if(tip)tip.classList.remove("is-on")}
 document.addEventListener("mouseover",function(e){var a=e.target.closest&&e.target.closest('a[href*="/cities/"],a[href*="#city-"]');if(a)show(a);else hide()});
 document.addEventListener("focusin",function(e){var a=e.target.closest&&e.target.closest('a[href*="/cities/"],a[href*="#city-"]');if(a)show(a);else hide()});
 addEventListener("scroll",hide,{passive:true})})();
/* the one-minute check: does this feel right for your city? */
$$("[data-check]").forEach(function(box){var key=box.getAttribute("data-check"),label=box.getAttribute("data-label")||"this place",form=box.getAttribute("data-form")||"",
 mem=load("cs-checks",{}),prev=mem[key],changed=document.body.getAttribute("data-changed")||"";
 function remember(v){mem[key]=v;save("cs-checks",mem)}
 function done(html){box.innerHTML=html}
 var thanksNo='<p class="cs-check__q">Thank you. A person on the team will read it.</p><p>Suggestions are reviewed in each monthly update. If something changes, it is listed on <a href="/corrections/">the corrections page</a>, with credit if you would like it.</p>';
 if(prev&&prev.a==="no"){done(changed&&changed>prev.d?'<p class="cs-check__q">This page has been updated since your suggestion on '+prev.d+'.</p><p>See <a href="/corrections/">what we corrected</a> and <a href="/whats-new/">what changed this month</a>. Thank you for helping.</p>':'<p class="cs-check__q">You suggested a change here on '+prev.d+'.</p><p>It will be reviewed in the next monthly update; changes are listed on <a href="/corrections/">the corrections page</a>.</p>');return}
 if(prev&&prev.a==="yes"){done('<p class="cs-check__q">You told us this rings true for '+esc(label)+'. Thank you.</p><p class="cs-check__small">Changed your mind? <button type="button" data-again>Suggest a change</button></p>');var ag=$("[data-again]",box);if(ag)ag.addEventListener("click",function(){delete mem[key];save("cs-checks",mem);ask()});return}
 ask();
 function ask(){box.innerHTML='<p class="cs-check__q">Does this page feel right for '+esc(label)+'?</p><p class="cs-check__small">One minute. People who know a place help keep it accurate.</p><div class="cs-check__acts"><button type="button" class="is-main" data-yes>Yes, it rings true</button><button type="button" data-no>Not quite</button></div>';
  $("[data-yes]",box).addEventListener("click",function(){remember({a:"yes",d:today});done('<p class="cs-check__q">Thank you. Knowing it rings true matters too.</p><p class="cs-check__small">This is noted in your browser only.</p>')});
  $("[data-no]",box).addEventListener("click",function(){box.innerHTML='<label for="'+key+'-t">What would you change? A sentence is enough.</label><textarea id="'+key+'-t" rows="3"></textarea><label for="'+key+'-n">Your name or organisation, if you would like credit (optional)</label><input id="'+key+'-n" type="text" autocomplete="organization"><p class="cs-check__small">Your note goes to our form on Microsoft Forms, where a person on the team reads it. We copy it for you, so you can paste it into the last question.</p><div class="cs-check__acts"><button type="button" class="is-main" data-send>Copy and open the form</button><button type="button" data-cancel>Cancel</button></div>';
   $("textarea",box).focus();
   $("[data-cancel]",box).addEventListener("click",ask);
   $("[data-send]",box).addEventListener("click",function(){var t=$("textarea",box).value.trim(),n=$("input",box).value.trim();if(!t){$("textarea",box).focus();return}
    var note="About "+label+" ("+location.href.split("#")[0]+"): "+t+(n?" | Credit: "+n:"");
    (navigator.clipboard?navigator.clipboard.writeText(note):Promise.reject()).catch(function(){});
    if(form)window.open(form,"_blank","noopener");remember({a:"no",d:today});done(thanksNo)})})}});
/* copy the citation */
$$("[data-csn-copy]").forEach(function(b){b.addEventListener("click",function(){var t=$("[data-csn-cite]").textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent="Copied"},function(){b.textContent="Select and copy"})})});
})();`;
}

// the header script's comments stay in this file for maintainers and are left out of every page (about 3 KB each);
// each one sits on lines of its own, so removing whole comment lines cannot touch the code around them
const stripComments = t => t.replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n?/gm, "").replace(/^[ \t]*\/\/.*\n/gm, "");
module.exports = { PIN_JS, SHARE_BUTTON, GROUPS, PATHS, NAMES, TEXT, MENU, header, crumbs, footer, ending, pathCards, CSS, JS: stripComments(js()), esc, groupOf, openSnapshot, spotValid, browse, allN, countOf };
