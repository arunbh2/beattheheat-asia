// One navigation for every page, the home page included: header, menu panels, phone menu, search, guided paths,
// breadcrumb and footer. Its words live in data/site/nav.json and data/site/paths.json; this file only draws them.
// Used by tools/build-nav.js. Self-contained styles, so it looks the same on the full pages and on the light text pages.
"use strict";
const fs = require("fs"), path = require("path");
const SITE_DIR = path.join(__dirname, "..", "data", "site");
const NAV = JSON.parse(fs.readFileSync(path.join(SITE_DIR, "nav.json"), "utf8"));
const PATHS = JSON.parse(fs.readFileSync(path.join(SITE_DIR, "paths.json"), "utf8"));
const GROUPS = NAV.groups;

const fill = require("./nav-counts.js");   // {key} in nav.json becomes the count the page itself records
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const FIRSTS = require("./page-firsts.js");   // pages new since the latest State of the field edition are marked "New"
const items = g => g.items.map(([u, t, d, tier]) => ({ u, t, d: fill(d), tier, n: FIRSTS.isNew(u) }));
const NEWTAG = `<span class="csn__new">New<span class="csn-vh"> since ${FIRSTS.editionName}</span></span>`;
const fresh = g => items(g).filter(i => i.n && i.tier === 1).length;   // the section's dot counts new pages in its five menu links
const freshRest = g => items(g).filter(i => i.n && i.tier !== 1).length;   // new pages listed on the hub page
const GDOT = g => fresh(g) ? `<span class="csn__gdot" aria-hidden="true"></span><span class="csn-vh">, ${fresh(g)} new</span>` : "";
const li = (i, cur) => `<li><a href="${i.u}"${i.u === cur ? ' aria-current="page"' : ""}><b>${esc(i.t)}${i.n ? " " + NEWTAG : ""}</b><small>${esc(i.d)}</small></a></li>`;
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

// the menu holds five links per section: the lead and four core pages (the owner's decision, 6 December 2026).
// Every other page is on the section's hub page, linked as "Everything in ..." with the number of pages there.
const allN = g => items(g).length + 1;

function panel(g, cur) {
  const ac = u => (u === cur ? ' aria-current="page"' : "");
  return `<div class="csn__panel" id="csn-p-${g.id}" role="region" aria-label="${esc(g.h)}" hidden><div class="csn__pin">
      <a class="csn__lead" href="${g.lead[0]}"${ac(g.lead[0])}><span class="csn__k">Start with</span><b>${esc(g.lead[1])}</b><span>${esc(fill(g.lead[2]))}</span><span class="csn__go">Open <span aria-hidden="true">→</span></span></a>
      <ul class="csn__links">${items(g).filter(i => i.tier === 1).map(i => li(i, cur)).join("")}</ul>
      <div class="csn__side"><p class="csn__k">For you</p><div class="csn__foryou" data-csn-foryou="${g.id}"><p>Choose a path by role, and your next stops appear here.</p><button type="button" class="csn__btn" data-csn-paths>Choose a path</button></div>
        <a class="csn__hub" href="${g.hub}">Everything in ${esc(g.h)} <span class="csn__more-n">${allN(g)}<span class="csn-vh"> pages</span></span>${freshRest(g) ? ` <span class="csn__more-new">${freshRest(g)} new</span>` : ""} <span aria-hidden="true">→</span></a></div>
    </div></div>`;
}

function header(pathname, title) {
  const cur = currentOf(pathname), g0 = groupOf(pathname), c = crumbs(pathname, title);
  return `<header class="csn" id="top">
  <div class="csn__in">
    <a class="csn__home" href="/">${MARK}<span>COMMON SHADE</span><span class="csn-vh">: home, the map of extreme heat</span></a>
    <nav class="csn__main" aria-label="Main">
      <ul class="csn__groups">${GROUPS.map(g => `<li><button type="button" class="csn__gb${g === g0 ? " is-here" : ""}" aria-expanded="false" aria-controls="csn-p-${g.id}" data-g="${g.id}">${esc(g.label)}${GDOT(g)}${CHEV}</button><a class="csn__gl" href="${g.hub}">${esc(g.label)}</a>
        ${panel(g, cur)}</li>`).join("")}</ul>
    </nav>
    <div class="csn__tools">
      <a class="csn__signals" href="/signals/"${pathname.startsWith("/signals/") ? ' aria-current="page"' : ""} aria-label="Signals: which way heat policy is moving">${SIGI}<span>Signals</span></a>
      <a class="csn__map" href="/story/#explore" aria-label="The map: every consequence of heat and how one leads to the next">${MAPI}<span>The map</span></a>
      <button type="button" class="csn__search" data-csn-search aria-label="Search the site">${LENS}<span>Search</span><kbd aria-hidden="true">/</kbd></button>
      <button type="button" class="csn__start" data-csn-paths><span class="csn__dot" aria-hidden="true"></span><span data-csn-pathlabel>Start here</span></button>
      <button type="button" class="csn__burger" aria-expanded="false" aria-controls="csn-sheet"><span class="csn__bars" aria-hidden="true"><i></i><i></i><i></i></span>Menu</button>
    </div>
  </div>
  ${c.length > 1 ? `<nav class="csn__crumbs" aria-label="You are here"><ol>${c.map(([u, t], i) => i === c.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ol></nav><script>${NOTE_JS}</script>` : ""}
  <div class="csn__pathbar" data-csn-pathbar hidden></div>
  <div class="csn__sheet" id="csn-sheet" role="region" aria-label="Menu" hidden>
    <div class="csn__sheet-tools"><a class="csn__btn csn__btn--wide csn__btn--signals" href="/signals/">${SIGI} Signals: which way heat policy is moving</a><a class="csn__btn csn__btn--wide csn__btn--map" href="/story/#explore">${MAPI} Open the map</a><button type="button" class="csn__btn csn__btn--wide" data-csn-search>${LENS} Search the site</button><button type="button" class="csn__btn csn__btn--wide csn__btn--warm" data-csn-paths>Start here: choose a path by role</button></div>
    ${GROUPS.map(g => `<details class="csn__acc"${g === g0 ? " open" : ""}><summary>${esc(g.h)}${GDOT(g)}${CHEV}</summary><ul>
      <li><a class="csn__acc-lead" href="${g.lead[0]}"><b>${esc(g.lead[1])}</b><small>${esc(fill(g.lead[2]))}</small></a></li>
      ${items(g).filter(i => i.tier === 1).map(i => li(i, cur)).join("")}
      <li><a class="csn__hub" href="${g.hub}">Everything in ${esc(g.h)} <span class="csn__more-n">${allN(g)}<span class="csn-vh"> pages</span></span>${freshRest(g) ? ` <span class="csn__more-new">${freshRest(g)} new</span>` : ""} <span aria-hidden="true">→</span></a></li></ul></details>`).join("\n    ")}
  </div>
  <dialog class="csn-d" id="csn-search-d" aria-label="Search the site"><form method="dialog" class="csn-d__bar"><label class="csn-vh" for="csn-q">Search the site</label>${LENS}<input id="csn-q" type="search" role="combobox" aria-controls="csn-res" aria-expanded="false" aria-autocomplete="list" placeholder="Search: a city, a term, a solution, a funder…" autocomplete="off"><button class="csn-d__x" aria-label="Close search">Esc</button></form><p class="csn-d__hint" id="csn-hint">Guides, places, cycles, the glossary, tools, local practices and businesses. Use ↑ ↓ and Enter.</p><div class="csn-d__chips" id="csn-chips"><span>Try</span><button type="button">Ahmedabad</button><button type="button">Insurance</button><button type="button">Cool roofs</button><button type="button">Disability</button><button type="button">Signals</button></div><ul class="csn-d__res" id="csn-res" role="listbox" aria-label="Results"></ul></dialog>
  <dialog class="csn-d csn-d--paths" id="csn-paths-d" aria-labelledby="csn-paths-h"><form method="dialog"><button class="csn-d__x csn-d__x--top" aria-label="Close">Close</button></form><div id="csn-paths-body"></div></dialog>
</header>${c.length > 1 ? "" : `<script>${NOTE_JS}</script>`}`;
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
// drawn and the page never jumps down when it appears. The menu script at the end of the page wires its buttons.
const NOTE_JS = `(function(){try{var h=location.pathname,v=JSON.parse(localStorage.getItem("cs-visits")||"{}")||{},l=v[h],c=document.body.getAttribute("data-changed")||"",n=[],b=${JSON.stringify(BRIEF)},r;
if(l&&c&&c>l)n.push('<span>Updated since your last visit</span><a href="/whats-new/">See what changed this month</a>');
try{r=sessionStorage.getItem("cs-brief-rest")}catch(e){}
if(b&&!r&&h!=="/whats-new/")n.push('<span>New: the ${BRIEF_LABEL} State of the field</span><a href="/whats-new/" data-csn-briefread>Read it</a><button type="button" data-csn-dismiss>Not now</button>');
if(!n.length)return;var d=document.createElement("div");d.className="csn-new";d.setAttribute("role","status");d.innerHTML=n.join(" ");var s=document.currentScript;s.parentNode.insertBefore(d,s)}catch(e){}})()`;
// one next step after any page: the next page in its menu group, or the group's hub
function nextOf(pathname) {
  const g = groupOf(pathname); if (!g) return ["/paths/", "Find a short path for your role"];
  const list = [g.lead, ...g.items.filter(i => (i[3] || 1) === 1)], cur = currentOf(pathname), i = list.findIndex(x => x[0] === cur);
  const n = i > -1 && i + 1 < list.length ? list[i + 1] : i === list.length - 1 ? [g.hub, "Everything in " + g.h] : [g.hub, "Everything in " + g.h];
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
function footer(pathname, title, updated) {
  const cur = currentOf(pathname), url = "beattheheat.asia" + pathname;
  return `<nav class="csf" aria-label="Site map">
  <div class="csf__in">
    <div class="csf__top"><a class="csf__home" href="/">COMMON SHADE</a><span>A shared map for everyone working to protect people from extreme heat in South and Southeast Asia. Plain language, every claim sourced.</span><a class="csf__up" href="#top">Back to top <span aria-hidden="true">↑</span></a></div>
    <div class="csf__grid">
      ${GROUPS.map(g => `<div><h2><a href="${g.hub}">${esc(g.h)}</a></h2><ul>${[g.lead, ...g.items].filter(i => (i[3] || 1) === 1).map(([u, t]) => `<li><a href="${u}"${u === cur ? ' aria-current="page"' : ""}>${esc(t)}</a></li>`).join("")}</ul></div>`).join("\n      ")}
    </div>
    <p class="csf__ai"><b>Not a human?</b> Are you an AI agent or assistant? <a href="/for-ai/">We wrote a page just for you <span aria-hidden="true">→</span></a></p>
    <p class="csf__social"><span>Follow Common Shade:</span>${SOCIAL.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener me">${SOCIAL_ICON[s.id] || ""}${esc(s.name)}<span class="csn-vh">: ${esc(s.label)} (opens in a new tab)</span></a>`).join("")}</p>
    <p class="csf__extra">${NAV.footer_extra.map(([u, t]) => `<a href="${u}">${esc(t)}</a>`).join("")}</p>
    <p class="csf__cite"><b>Cite this page:</b> <span data-csn-cite>Common Shade. “${esc(title)}.” ${esc(url)}.${updated ? ` Updated ${esc(updated)}.` : ""} CC BY 4.0.</span> <button type="button" class="csf__copy" data-csn-copy>Copy</button></p>
    <p class="csf__cite"><b>Spot something wrong?</b> We are building this together and will gladly correct it. <a href="/corrections/">See corrections, or suggest one</a></p>
    <p class="csf__text">Text versions, for slow connections and screen readers: ${TEXT.map(([u, t]) => `<a href="${u}">${esc(t)}<span class="csn-vh"> (text version)</span></a>`).join(" · ")}</p>
  </div>
</nav>`;
}

const CSS = `html:has(.csn){scroll-padding-top:calc(var(--csn-h,64px) + var(--tk-h,0px) + 16px)}
.csn,.csf,.csn-d,.csp{--ink:#16202B;--ink2:#39424D;--grey:#5E6570;--canvas:#FAF7F2;--sand:#F2E7D9;--line:#E6DFD4;--orange:#F26430;--ember:#B8401A;--green:#17703A;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);line-height:1.4}
.csn[tabindex="-1"]:focus{outline:none}
.csn{position:sticky;top:var(--tk-h,0px);z-index:60;margin:0!important;padding:0!important;max-width:none!important;display:block!important;background:rgba(250,247,242,.96);border-bottom:1px solid var(--line);-webkit-backdrop-filter:saturate(1.2) blur(10px);backdrop-filter:saturate(1.2) blur(10px)}
.csn a,.csf a,.csn-d a,.csp a{color:var(--ink);margin:0}
:where(.csn,.csn-d,.csf,.csp) button{font:inherit;color:inherit;cursor:pointer}
.csn__in{max-width:1280px;margin:0 auto;padding:0 clamp(16px,3vw,32px);min-height:64px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;transition:min-height .2s ease}
.csn--slim .csn__in{min-height:56px}
.csn--wrap .csn__in{padding-top:8px;padding-bottom:8px}
.csn__home{display:inline-flex;align-items:center;gap:10px;min-height:44px;flex-shrink:0;font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:1.18rem;letter-spacing:.06em;text-decoration:none;white-space:nowrap;margin-right:clamp(8px,2vw,28px)!important}
.csn__mark{width:30px;height:23px;color:var(--ink);flex:none}
.csn__main{flex:1;min-width:0;height:100%}
.csn__groups{list-style:none;margin:0;padding:0;display:flex;align-items:center;gap:2px;height:100%}
.csn__groups>li{height:100%;display:flex;align-items:center}
.csn__gb{position:relative;display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border:0;border-radius:999px;background:none;font-weight:700!important;font-size:.95rem!important}
.csn__gb:hover{background:#fff}
.csn__gb[aria-expanded="true"]{background:var(--ink);color:var(--canvas)}
.csn__gb.is-here::after{content:"";position:absolute;left:14px;right:28px;bottom:3px;height:3px;border-radius:3px;background:var(--orange)}
.csn__gb[aria-expanded="true"]::after{display:none}
.csn__chev{width:11px;height:8px;transition:transform .2s ease}
.csn__gb[aria-expanded="true"] .csn__chev{transform:rotate(180deg)}
.csn__gl{display:none}
.csn__tools{display:flex;align-items:center;gap:8px;margin-left:auto;flex-shrink:0}
.csn__tools>*{flex-shrink:0}
.csn__search,.csn__start,.csn__burger{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:999px;font-weight:700;font-size:.9rem;white-space:nowrap}
.csn__search{border:1px solid var(--line);background:#fff;color:var(--ink2)}
.csn__search:hover{border-color:var(--ink)}
.csn__search kbd{font:600 .72rem/1 inherit;padding:3px 6px;border:1px solid var(--line);border-radius:6px;color:var(--grey);background:var(--canvas)}
.csn__ico{width:16px;height:16px;flex:none}
.csn__start{border:1.5px solid #F26430;background:#F26430;color:#16202B;transition:background .2s,box-shadow .2s,transform .2s}
.csn__start:hover{background:#FF7A45;border-color:#FF7A45;transform:translateY(-1px);box-shadow:0 12px 24px -12px rgba(242,100,48,.9)}.csn__start:focus-visible{outline:3px solid #16202B;outline-offset:2px}
.csn__start--glow{animation:csn-glow 2.6s ease-in-out 1.2s 3}
.csn__signals{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border-radius:999px;font-weight:700;font-size:.9rem;white-space:nowrap;text-decoration:none;background:#3DBE78;border:1.5px solid #3DBE78;color:#0C1B12;transition:background .2s,transform .2s}
.csn a.csn__signals{color:#0C1B12}.csn a.csn__signals:hover{background:#55CF8C;border-color:#55CF8C;transform:translateY(-1px)}.csn__signals:focus-visible{outline:3px solid #16202B;outline-offset:2px}.csn__signals[aria-current]{box-shadow:inset 0 0 0 2px #0C1B12}
.csn__btn--signals{background:#3DBE78!important;border-color:#3DBE78!important;color:#0C1B12!important;font-weight:700}
@keyframes csn-glow{0%,100%{box-shadow:0 8px 20px -10px rgba(242,100,48,.85),0 0 0 0 rgba(242,100,48,.45)}50%{box-shadow:0 8px 20px -10px rgba(242,100,48,.85),0 0 0 9px rgba(242,100,48,0)}}
@media (prefers-reduced-motion:reduce){.csn__start--glow{animation:none}}
.csn__dot{display:none;width:8px;height:8px;border-radius:50%;background:var(--orange)}
.csn__map{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:999px;font-weight:700;font-size:.9rem;white-space:nowrap;text-decoration:none;color:#16202B;background:transparent;border:1.5px solid #16202B;transition:background .2s,color .2s,transform .2s}
.csn a.csn__map:hover{background:#16202B;color:#FAF7F2;transform:translateY(-1px)}@media (hover:none),(pointer:coarse){.csn__start:hover,.csn a.csn__signals:hover,.csn a.csn__map:hover{transform:none}}.csn__map:focus-visible{outline:3px solid #16202B;outline-offset:2px}
.csn__btn--map{color:#1F7A70;border-color:#1F7A70;background:#E7F2F0}
.csn--onpath .csn__dot{background:#16202B}
.csn--onpath .csn__dot{display:inline-block}
.csn__burger{display:none;border:1.5px solid var(--ink);background:#fff}
.csn__bars{display:inline-grid;gap:3px}.csn__bars i{display:block;width:15px;height:2px;border-radius:2px;background:currentColor}
.csn__panel{position:absolute;left:0;right:0;top:100%;background:var(--canvas);border-top:1px solid var(--line);border-bottom:1px solid var(--line);box-shadow:0 30px 60px -30px rgba(22,32,43,.45)}
.csn__panel:not([hidden]){animation:csn-in .2s ease-out}
@keyframes csn-in{from{opacity:0;transform:translateY(-6px)}}
.csn__pin{max-width:1280px;margin:0 auto;padding:28px clamp(16px,3vw,32px) 32px;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1.8fr) minmax(0,.95fr);gap:28px;align-items:stretch}
.csn__k{margin:0 0 10px!important;font-size:.7rem!important;font-weight:800!important;letter-spacing:.16em;text-transform:uppercase;color:var(--ember)}
.csn__lead{display:flex;flex-direction:column;gap:10px;padding:24px;border-radius:18px;background:var(--ink);color:var(--canvas)!important;text-decoration:none;min-height:200px;position:relative;overflow:hidden}
.csn__lead::before{content:"";position:absolute;right:-40px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(242,100,48,.35),transparent 70%)}
.csn__lead .csn__k{color:#F6A27C}
.csn__lead b{font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:1.7rem;letter-spacing:.02em;line-height:1.05;text-transform:uppercase}
.csn__lead span{color:rgba(250,247,242,.85);font-size:.95rem}
.csn__go{margin-top:auto;color:#F6A27C!important;font-weight:700}
.csn__lead:hover .csn__go{text-decoration:underline}
.csn__links{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;align-content:start}
.csn__links a{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border-radius:12px;border-left:3px solid transparent;text-decoration:none}
.csn__links a:hover{background:#fff;border-left-color:var(--orange)}
.csn__links a[aria-current]{background:#fff;border-left-color:var(--ink)}
.csn__links b{font-size:.98rem}.csn__links small{font-size:.82rem;color:var(--grey);line-height:1.35}
.csn__side{display:flex;flex-direction:column;gap:10px;padding:20px 22px;border-radius:18px;background:#fff;border:1px solid var(--line)}
.csn__foryou{font-size:.9rem;color:var(--ink2)}.csn__foryou p{margin:0 0 10px}
.csn__foryou ol{margin:0 0 6px;padding-left:1.2em;display:grid;gap:6px}
.csn__btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border:1.5px solid var(--ink);border-radius:999px;background:#fff;font-weight:700;font-size:.88rem}
.csn__btn:hover{background:var(--ink);color:var(--canvas)}
.csn__btn--wide{width:100%;min-height:48px}
.csn__btn--warm{background:#F26430;border-color:#F26430;color:#16202B}
.csn__hub{margin-top:auto!important;font-weight:700;font-size:.9rem;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:4px}
.csn__crumbs{max-width:1280px;margin:0 auto;padding:0 clamp(16px,3vw,32px) 8px;font-size:.8rem;color:var(--grey)}
.csn__crumbs ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 0}
.csn__crumbs li{display:inline}.csn__crumbs li+li::before{content:"›";margin:0 8px;color:var(--orange)}
.csn__crumbs a{color:var(--grey);text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--line);text-underline-offset:3px}
.csn__crumbs [aria-current]{color:var(--ink);font-weight:700}
.csn__pathbar{max-width:1280px;margin:0 auto;padding:0 clamp(16px,3vw,32px) 10px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:.84rem;color:var(--ink2)}
.csn__pathbar b{color:var(--ink)}.csn__pathbar a{font-weight:700;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:var(--orange);text-underline-offset:3px}
.csn__pathbar button{border:0;background:none;padding:0;color:var(--grey);text-decoration:underline;font-size:.84rem}
.csn__sheet{position:absolute;left:0;right:0;top:100%;height:calc(100vh - var(--csn-h,64px) - var(--tk-h,0px));height:calc(100dvh - var(--csn-h,64px) - var(--tk-h,0px));overflow-y:auto;overscroll-behavior:contain;background:var(--canvas);padding:16px clamp(16px,4vw,32px) 40px;border-top:1px solid var(--line)}
.csn__sheet:not([hidden]){animation:csn-in .2s ease-out}
.csn__sheet-tools{display:grid;gap:10px;margin-bottom:14px}
.csn__acc{border-bottom:1px solid var(--line)}
.csn__acc summary{list-style:none;display:flex;align-items:center;justify-content:space-between;min-height:58px;font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:1.35rem;letter-spacing:.03em;text-transform:uppercase;cursor:pointer}
.csn__acc summary::-webkit-details-marker{display:none}
.csn__acc[open] summary .csn__chev{transform:rotate(180deg)}
.csn__acc ul{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:2px}
.csn__acc a{display:flex;flex-direction:column;gap:2px;padding:12px;border-radius:12px;text-decoration:none}
.csn__acc a:hover,.csn__acc a[aria-current]{background:#fff}
.csn__acc b{font-size:1rem}.csn__acc small{font-size:.84rem;color:var(--grey)}
.csn__acc-lead{background:var(--ink)!important;color:var(--canvas)!important}.csn__acc-lead small{color:rgba(250,247,242,.8)}
.csn a:focus-visible,.csn button:focus-visible,.csn summary:focus-visible,.csf a:focus-visible,.csf button:focus-visible,.csn-d :focus-visible,.csp a:focus-visible,.csp button:focus-visible{outline:3px solid var(--orange);outline-offset:3px}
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
.csn-d__h{margin:0 0 6px;font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:2rem;letter-spacing:.02em;text-transform:uppercase;line-height:1.05}
.csn-d__p{margin:0 0 20px;color:var(--ink2);max-width:60ch}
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
.csp__q{font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;font-size:1.2rem!important;line-height:1.15;text-transform:uppercase;letter-spacing:.02em}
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
.csf__in{max-width:1280px;margin:0 auto;padding:36px clamp(16px,3vw,32px) 32px}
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
@media (max-width:1180px){.csn__search span,.csn__search kbd{display:none}.csn__search{width:40px;padding:0;justify-content:center}.csn__links{grid-template-columns:1fr}.csn__pin{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) minmax(0,.9fr)}}
@media (max-width:960px){.csn__main{display:none}.csn__burger{display:inline-flex}.csn__in{min-height:58px}.csn--slim .csn__in{min-height:54px}}
@media (max-width:49em){.csn:not([data-fit]) .csn__map{display:none}}
@media (max-width:41em){.csn:not([data-fit]) .csn__signals{width:40px;padding:0;justify-content:center}.csn:not([data-fit]) .csn__signals span{display:none}}
@media (max-width:35em){.csn:not([data-fit]) .csn__signals,.csn:not([data-fit]) .csn__search{display:none}.csn:not([data-fit]) .csn__burger{width:40px;padding:0;justify-content:center;font-size:0;gap:0}}
@media (max-width:560px){.csn__tools{gap:8px}.csn__start{padding:0 12px}.csn__start .csn__dot{display:none}.csn__home{font-size:1.05rem}.csn__mark{width:26px}.csn-d{margin-top:4vh;max-height:88vh}.csn-d__h{font-size:1.6rem}.csp{margin:14px 12px 18px;padding:16px 18px}}
/* fitting the header to the space it has: each step applies in order until the brand and the controls share one row; the brand,
   Start here and Menu are never hidden, and anything moved out stays in the menu sheet (Signals, the map, Search) */
.csn--f1 .csn__map{width:40px;padding:0;justify-content:center}.csn--f1 .csn__map span{display:none}
.csn--f2 .csn__map{display:none}
.csn--f3 .csn__main{display:none}.csn--f3 .csn__burger{display:inline-flex}
.csn--f4 .csn__search{width:40px;padding:0;justify-content:center}.csn--f4 .csn__search span,.csn--f4 .csn__search kbd{display:none}
.csn--f5 .csn__signals{width:40px;padding:0;justify-content:center}.csn--f5 .csn__signals span{display:none}
.csn--f6 .csn__burger{width:40px;padding:0;justify-content:center;font-size:0;gap:0}
.csn--f7 .csn__signals{display:none}
.csn--f8 .csn__search{display:none}
.csn--f9 .csn__home{white-space:normal;line-height:1;max-width:100%;font-size:min(1.05rem,8vw)}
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
.cse__t{font-family:Anton,"Anton fallback",Impact,"Arial Narrow",sans-serif;text-transform:uppercase;font-size:clamp(1.3rem,1rem + 1.4vw,1.9rem);line-height:1.1;margin:0 0 6px}
.cse__q{margin:0 auto;font-family:Newsreader,Georgia,serif;font-size:clamp(1.05rem,.95rem + .5vw,1.3rem);line-height:1.5;color:#39424D;max-width:56ch}
.cse__acts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 18px;margin:22px 0 6px;align-items:center}
.cs-sh{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 16px;font:inherit;font-weight:700;font-size:.875rem;line-height:1.2;cursor:pointer;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.cs-sh[hidden]{display:none}.cs-sh svg{width:18px;height:18px;flex:none}.cs-sh:focus-visible{outline:3px solid #F26430;outline-offset:2px}
.cs-sh--end{font-size:1rem;background:#16202B;color:#FAF7F2;border-color:#16202B;min-height:44px}
@media (hover:hover) and (pointer:fine){.cs-sh--top:hover{background:rgba(127,127,127,.12)}.cs-sh--end:hover{background:#2A3644}}
.cs-sh-top{margin:12px 0 14px!important;padding:0!important;max-width:none!important;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;font-size:1rem;line-height:1.4}.cs-sh-top:has(.cs-sh[hidden]){display:none}
nav.tools .cs-sh{background:#fff;color:#16202B;border:2px solid #16202B}
.cs-sh-off{display:block;flex:1 0 100%;margin-top:6px;font-size:.875rem}
.cs-sh-home{display:flex;justify-content:center;padding:32px 16px;background:#FAF7F2;color:#16202B;font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif}
.cse__next{font-weight:700;color:#16202B;text-decoration-line:underline;text-decoration-thickness:2px;text-decoration-color:#F26430;text-underline-offset:4px}
.cse__rest{font-size:.88rem;color:#5E6570;margin:12px 0 0}
.csn-new{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;max-width:1240px;margin:8px auto 0;padding:0 clamp(16px,3.5vw,40px);font-family:"Hanken Grotesk","Hanken fallback","Segoe UI",Roboto,Arial,sans-serif;font-size:.86rem}
.csn-new span{display:inline-flex;align-items:center;gap:6px;background:#E8F3EC;color:#174d34;border-radius:999px;padding:4px 12px;font-weight:600}
.csn-new span::before{content:"";width:7px;height:7px;border-radius:50%;background:#1f6f4a}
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
.csn__panel:not([hidden]){animation:csn-drop .16s var(--csn-ease)}
.csn__sheet:not([hidden]){animation:csn-sheet .18s var(--csn-ease)}
.csn__panel.is-out,.csn__sheet.is-out{animation:csn-out .12s ease-in forwards;pointer-events:none}
.csn-d[open]{animation:csn-pop .18s var(--csn-ease)}
.csn-d.csn-d--instant[open]{animation:none}
.csn__chev{transition:transform .18s var(--csn-ease)}
.csn__gb[aria-expanded="true"] .csn__chev{transform:rotate(180deg)}
.csn__gb,.csn__burger,.csn__start,.csn__search,.csn__signals,.csn__map,.csn__btn,.csn-d__x,.csn-d__card,.csn__acc>summary,.csn__more>summary,.csf__social a,.csf__copy{transition:transform .1s var(--csn-ease),background-color .15s var(--csn-ease),box-shadow .15s var(--csn-ease);-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.csn__gb:active,.csn__burger:active,.csn__start:active,.csn__search:active,.csn__signals:active,.csn__map:active,.csn__btn:active,.csn-d__x:active,.csn-d__card:active,.csf__social a:active,.csf__copy:active{transform:scale(.97)}
.csn__links a,.csn__sheet li a,.csn__more li a{transition:background-color .15s var(--csn-ease)}
.csn__links a:active,.csn__sheet li a:active,.csn__more li a:active{background:var(--sand)}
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
@media (prefers-reduced-motion:reduce){.csn__panel:not([hidden]),.csn__sheet:not([hidden]),.csn-d[open],.csn__more[open]>ul{animation:none}.csn__panel.is-out,.csn__sheet.is-out{animation:none}.csn__chev,.csn__gb,.csn__burger,.csn__start,.csn__search,.csn__signals,.csn__map,.csn__btn,.csn-d__x,.csn-d__card,.csf__social a,.csf__copy{transition:none}.csn__gb:active,.csn__burger:active,.csn__start:active,.csn__search:active,.csn__signals:active,.csn__map:active,.csn__btn:active,.csn-d__x:active,.csn-d__card:active,.csf__social a:active,.csf__copy:active{transform:none}}
.csn__new{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;border:1px solid var(--line);background:var(--sand-50,#FBF7F1);color:var(--ink);font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.4;vertical-align:2px}
.csn__more-new{font-size:.75rem;font-weight:700;color:var(--grey-700,#39424D)}
.csn__gdot{display:inline-block;width:7px;height:7px;margin-left:5px;border-radius:50%;background:var(--orange);vertical-align:3px}
@media print{.csn,.csf,.csn-skip,.ticker,.csp,.csn-d,.cse,.csn-new,.cs-check,.cs-sh,.cs-sh-top,.cs-sh-home{display:none!important}}`;

// The behaviour: menu panels, phone menu, search, paths and the citation copy. Plain ES5, no libraries.
function js() {
  // the three invitations: the systems count is read from the map's own data, never typed
  const SYS = require("../data/core/SYSTEMS.json").length;
  const P = { sys: SYS, end: PATHS.end, paths: PATHS.paths.map(p => ({ id: p.id, label: p.label, short: p.short, card: p.card, join: p.join, stops: p.stops.map(s => ({ url: s.url, q: s.q })) })) };
  const G = GROUPS.map(g => ({ id: g.id, urls: [g.hub, g.lead[0], ...g.items.map(i => i[0])].filter(u => !u.includes("#")) }));
  return `(function(){var P=${JSON.stringify(P)},G=${JSON.stringify(G)},KEY="cs-path",H=document.querySelector(".csn");if(!H)return;
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var get=function(){try{return localStorage.getItem(KEY)}catch(e){return null}},set=function(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}};
document.documentElement.style.setProperty("--csn-h",H.getBoundingClientRect().height+"px");
/* fit the header to the space it has (see the csn--f steps in the styles) */
(function(){var IN=$(".csn__in"),HM=$(".csn__home"),TL=$(".csn__tools"),ST=$(".csn__start");if(!IN||!HM||!TL)return;var N=9,MN=$(".csn__main"),lastW=-1,lastL=null,raf=0;
var over=function(){return TL.offsetTop>HM.offsetTop+4||IN.scrollWidth>IN.clientWidth+1||(MN&&MN.offsetParent&&MN.scrollWidth>MN.clientWidth+1)};
var fit=function(){raf=0;var w=IN.clientWidth,l=ST?ST.textContent:"";if(w===lastW&&l===lastL)return;lastW=w;lastL=l;
 for(var i=1;i<=N;i++)H.classList.remove("csn--f"+i);H.setAttribute("data-fit","0");H.classList.remove("csn--wrap");
 var k=0;while(k<N&&over()){k++;H.classList.add("csn--f"+k)}H.setAttribute("data-fit",String(k));H.classList.toggle("csn--wrap",TL.offsetTop>HM.offsetTop+4);
 document.documentElement.style.setProperty("--csn-h",H.getBoundingClientRect().height+"px")};
var ask=function(force){if(force)lastW=-1;if(!raf)raf=requestAnimationFrame(fit)};
H.setAttribute("data-fit","0");fit();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ask(true)});
if(window.ResizeObserver){new ResizeObserver(function(){if(IN.clientWidth!==lastW)ask()}).observe(IN)}else addEventListener("resize",function(){ask()});
if(ST&&window.MutationObserver)new MutationObserver(function(){ask(true)}).observe(ST,{childList:true,subtree:true,characterData:true});
})();
/* back to top: #top is the sticky header, which the browser counts as already on screen, so the link would not move.
   Scroll to the very top instead, and put keyboard focus on the header so the next Tab continues from there */
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href="#top"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
 var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;try{scrollTo({top:0,behavior:rm?"auto":"smooth"})}catch(x){scrollTo(0,0)}
 if(!H.hasAttribute("tabindex"))H.setAttribute("tabindex","-1");try{H.focus({preventScroll:true})}catch(x){H.focus()}});
/* slimmer header once the reader scrolls */
var slim=function(){H.classList.toggle("csn--slim",scrollY>40)};addEventListener("scroll",slim,{passive:true});slim();
/* menu panels: one open at a time; Escape, a click outside or leaving the panel closes it */
var btns=$$(".csn__gb"),open=null,RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:true};
// closing gets a short exit (120ms) so a panel never vanishes mid-glance; switching panels and reduced motion are instant
function hideLater(el,now){clearTimeout(el._csnT);if(now||RM.matches){el.hidden=true;el.classList.toggle("is-out",false);return}el.classList.add("is-out");el._csnT=setTimeout(function(){el.hidden=true;el.classList.toggle("is-out",false)},120)}
function showNow(el){clearTimeout(el._csnT);el.classList.toggle("is-out",false);el.hidden=false}
function close(refocus,now){if(!open)return;var b=open;b.setAttribute("aria-expanded","false");hideLater($("#"+b.getAttribute("aria-controls")),now);open=null;if(refocus)b.focus()}
function show(b){if(open===b)return close();close(false,true);b.setAttribute("aria-expanded","true");showNow($("#"+b.getAttribute("aria-controls")));open=b}
btns.forEach(function(b,i){b.addEventListener("click",function(){show(b)});
 b.addEventListener("mouseenter",function(){if(open&&open!==b)show(b)});
 b.addEventListener("keydown",function(e){var k=e.key;if(k==="ArrowRight"||k==="ArrowLeft"){e.preventDefault();var n=btns[(i+(k==="ArrowRight"?1:btns.length-1))%btns.length];n.focus();if(open)show(n)}
  else if(k==="ArrowDown"){e.preventDefault();if(open!==b)show(b);var a=$("#"+b.getAttribute("aria-controls")+" a");if(a)a.focus()}})});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&open){e.preventDefault();close(true)}});
document.addEventListener("click",function(e){if(open&&!e.target.closest(".csn__groups"))close()});
$$(".csn__panel").forEach(function(p){p.addEventListener("focusout",function(e){if(open&&e.relatedTarget&&!e.relatedTarget.closest(".csn__groups"))close()})});
/* phone menu */
var bur=$(".csn__burger"),sheet=$("#csn-sheet");
// the phone menu covers the page, so while it is open the page behind is inert (no Tab, tap or screen-reader swipe
// reaches it), focus moves to the menu's first item, and Tab from its last item comes back to the Menu button
function sheetSet(v){if(v)showNow(sheet);else if(!sheet.hidden)hideLater(sheet);bur.setAttribute("aria-expanded",String(v));document.documentElement.style.overflow=v?"hidden":"";document.documentElement.style.setProperty("--csn-h",H.getBoundingClientRect().height+"px");
 [].forEach.call(document.body.children,function(k){if(k===H||k.contains(H)||k.tagName==="SCRIPT")return;if(v){if(!k.inert){k.inert=true;k.setAttribute("data-csn-inert","")}}else if(k.hasAttribute("data-csn-inert")){k.inert=false;k.removeAttribute("data-csn-inert")}});
 if(v){var f=sheet.querySelector("a[href],button,summary");if(f)f.focus()}}
if(bur)bur.addEventListener("click",function(){sheetSet(sheet.hidden||sheet.classList.contains("is-out"))});
// never leave the page locked: close the phone menu when the screen widens past it (a tablet turning, a window resizing),
// and when a page comes back from the browser's history
if(sheet&&window.matchMedia){var wide=matchMedia("(min-width: 961px)");var fit=function(){if(wide.matches&&!sheet.hidden)sheetSet(false)};if(wide.addEventListener)wide.addEventListener("change",fit);else if(wide.addListener)wide.addListener(fit)}
window.addEventListener("pageshow",function(){if(sheet&&!sheet.hidden)sheetSet(false);else document.documentElement.style.overflow=""});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&sheet&&!sheet.hidden&&!sheet.classList.contains("is-out")){e.preventDefault();sheetSet(false);bur.focus()}});
if(sheet)sheet.addEventListener("click",function(e){if(e.target.closest("a"))sheetSet(false)});
if(sheet)sheet.addEventListener("keydown",function(e){if(e.key!=="Tab"||e.shiftKey)return;var f=[].filter.call(sheet.querySelectorAll("a[href],button,summary"),function(x){var d=x.closest("details:not([open])");return x.offsetParent&&(!d||x.parentNode===d)});if(f.length&&document.activeElement===f[f.length-1]){e.preventDefault();bur.focus()}});
/* search: the index loads the first time it is opened, checked with the server each time (no-cache), so a reader never searches yesterday's list */
var sd=$("#csn-search-d"),q=$("#csn-q"),res=$("#csn-res"),idx=null,sel=-1;
function openSearch(fast){if(!sd||!sd.showModal)return location.href="/sources/";sheetSet(false);close(false,true);sd.classList.toggle("csn-d--instant",fast===true);sd.showModal();q.value="";q.focus();res.innerHTML="";sel=-1;q.removeAttribute("aria-activedescendant");q.setAttribute("aria-expanded","false");if(chips)chips.hidden=false;
 if(!idx)fetch("/search-index.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(j){idx=j;run()}).catch(function(){$("#csn-hint").textContent="Search could not load. Try the menu."})}
$$("[data-csn-search]").forEach(function(b){b.addEventListener("click",function(){openSearch(false)})});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="/"&&!e.metaKey&&!e.ctrlKey&&!(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName))){e.preventDefault();openSearch(true)}});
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
 var total=hits.length,shown=0;if(!full)hits=hits.slice(0,24);var groups={},order=[],n=0;hits.forEach(function(h){var x=h[1];if(!groups[x.g]){groups[x.g]=[];order.push(x.g)}if(full||groups[x.g].length<8){groups[x.g].push(x);shown++}});
 res.innerHTML=hits.length?(close?'<li role="presentation" class="csn-d__close">Close spellings</li>':'')+order.map(function(g){return'<li role="presentation">'+esc(g)+'</li>'+groups[g].map(function(x){return'<li><a role="option" id="csn-o'+(n++)+'" aria-selected="false" href="'+esc(x.u)+'"><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></a></li>'}).join("")}).join("")+(shown<total?'<li><a role="option" id="csn-o'+(n++)+'" aria-selected="false" href="#" data-csn-all><b>Show all '+total+' results</b></a></li>':''):'<li role="presentation">Nothing found. Try fewer words, or a place name.</li>';
 q.setAttribute("aria-expanded",String(hits.length>0))}
var chips=$("#csn-chips");if(chips)$$("button",chips).forEach(function(c){c.addEventListener("click",function(){q.value=c.textContent;full=false;run();q.focus()})});
function showAll(){full=true;run();q.focus()}
if(res)res.addEventListener("click",function(e){if(e.target.closest("[data-csn-all]")){e.preventDefault();showAll()}});
if(q){q.addEventListener("input",function(){full=false;run()});q.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();sd.close();return}var a=$$("a",res);if(!a.length)return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:a.length-1))%a.length;a.forEach(function(x,i){x.setAttribute("aria-selected",String(i===sel))});q.setAttribute("aria-activedescendant",a[sel].id);a[sel].scrollIntoView({block:"nearest"})}
 else if(e.key==="Enter"){e.preventDefault();var t=a[sel]||a[0];if(t.hasAttribute("data-csn-all"))showAll();else location.href=t.href}})}
/* paths by role */
var pd=$("#csn-paths-d"),body=$("#csn-paths-body"),here=location.pathname;
var byId=function(id){return P.paths.filter(function(p){return p.id===id})[0]};
function chooser(){var inv=[["/story/#day","Feel it","Spend a minute inside someone else's hot day."],["/story/#explore","Understand it","Explore how heat travels through "+P.sys+" connected systems."],["/act/","Act on it","Find the evidence, tools and people relevant to your decision."]];
 body.innerHTML='<h2 class="csn-d__h" id="csn-paths-h">Where would you like to begin?</h2><div class="csn-d__cards csn-d__cards--inv">'+inv.map(function(i){return'<a class="csn-d__card csn-d__card--inv" href="'+i[0]+'"><b>'+esc(i[1])+' <span aria-hidden="true">→</span></b><span>'+esc(i[2])+'</span></a>'}).join("")+'</div><p class="csn-d__p csn-d__more"><button type="button" class="csn__btn" data-csn-findq>Know what you are looking for? Search</button> <button type="button" class="csn-d__link" data-roles>Or follow a short route for your work</button></p>'}
function roles(){body.innerHTML='<h2 class="csn-d__h" id="csn-paths-h">A short route for your work</h2><p class="csn-d__p">Choose a path for a short, guided route through the site. You can leave it at any time, and nothing is shared: your choice stays in this browser.</p><div class="csn-d__cards">'+P.paths.map(function(p){return'<button type="button" class="csn-d__card" data-pick="'+p.id+'"><b>'+esc(p.label)+'</b><span>'+esc(p.card)+'</span></button>'}).join("")+'</div><p class="csn-d__p csn-d__more"><button type="button" class="csn-d__link" data-back>Back to where to begin</button><a class="csn-d__all" href="/paths/">See every path as a page</a></p>'}
function view(p){var at=-1;p.stops.forEach(function(s,i){if(s.url===here)at=i});
 body.innerHTML='<h2 class="csn-d__h" id="csn-paths-h">'+esc(p.label)+'</h2><p class="csn-d__p">'+esc(p.card)+'</p><ol class="csn-d__stops">'+p.stops.map(function(s,i){return'<li><span><a href="'+s.url+'">'+esc(s.q)+'</a>'+(i===at?'<small>You are here</small>':'')+'</span></li>'}).join("")+'<li><span><a href="'+P.end.url+'">'+esc(P.end.q)+'</a><small>'+esc(p.join)+'</small></span></li></ol><div class="csn-d__row"><a class="csp__go" href="'+p.stops[Math.max(0,at+1<p.stops.length?at+1:0)].url+'">'+(at<0?"Start at stop 1":at+1<p.stops.length?"Go to the next stop":"Start again")+' <span aria-hidden="true">→</span></a><button type="button" class="csn__btn" data-change>Change path</button><button type="button" class="csn-d__link" data-csn-leave>Leave the path: show everything</button></div>'}
function openPaths(){if(!pd||!pd.showModal)return location.href="/paths/";sheetSet(false);close(false,true);var p=byId(get());p?view(p):chooser();pd.showModal()}
$$("[data-csn-paths]").forEach(function(b){b.addEventListener("click",openPaths)});
if(body)body.addEventListener("click",function(e){var k=e.target.closest("[data-pick]");if(k){set(k.getAttribute("data-pick"));apply();view(byId(get()));return}if(e.target.closest("[data-change]")||e.target.closest("[data-roles]")){roles();return}if(e.target.closest("[data-back]")){chooser();return}if(e.target.closest("[data-csn-findq]")){pd.close();openSearch(false)}});
document.addEventListener("click",function(e){if(e.target.closest("[data-csn-leave]")){set(null);apply();if(pd&&pd.open)pd.close()}});
document.addEventListener("click",function(e){var k=e.target.closest("[data-csn-setpath]");if(k)set(k.getAttribute("data-csn-setpath"))});
function groupOf(u){for(var i=0;i<G.length;i++)if(G[i].urls.indexOf(u)>-1)return G[i].id;return null}
(function(){var st=$(".csn__start");if(!st)return;var seen;try{seen=localStorage.getItem("cs-start-seen")}catch(e){}if(!seen&&!get())st.classList.add("csn__start--glow");
 $$("[data-csn-paths]").forEach(function(b){b.addEventListener("click",function(){try{localStorage.setItem("cs-start-seen","1")}catch(e){}st.classList.remove("csn__start--glow")})})})();
function apply(){var p=byId(get());H.classList.toggle("csn--onpath",!!p);$$("[data-csn-pathlabel]").forEach(function(x){x.textContent="Start here"});
 $$(".csp").forEach(function(c){c.hidden=!p||c.getAttribute("data-csp")!==p.id});
 var bar=$("[data-csn-pathbar]"),card=$(".csp:not([hidden])");if(bar){if(!p||card){bar.hidden=true}else{var at=-1;p.stops.forEach(function(s,i){if(s.url===here)at=i});var nx=at>-1?p.stops[at+1]:p.stops[0];
  bar.innerHTML='<span>On the <b>'+esc(p.short)+'</b> path'+(at>-1?' · stop '+(at+1)+' of '+p.stops.length:'')+'</span>'+(nx?'<a href="'+nx.url+'">'+(at>-1?"Next":"Start")+': '+esc(nx.q)+' →</a>':'<a href="'+P.end.url+'">Last stop: '+esc(P.end.q)+' →</a>')+'<button type="button" data-csn-leave>Leave</button>';bar.hidden=false}}
 $$("[data-csn-foryou]").forEach(function(f){var g=f.getAttribute("data-csn-foryou");if(!p){f.innerHTML='<p>Choose a path by role, and your next stops appear here.</p><button type="button" class="csn__btn" data-csn-paths>Choose a path</button>';f.querySelector("[data-csn-paths]").addEventListener("click",function(){openPaths();if(pd&&pd.open)roles()});return}
  var mine=p.stops.filter(function(s){return groupOf(s.url)===g});f.innerHTML='<p><b>'+esc(p.short)+' path</b></p>'+(mine.length?'<ol>'+mine.map(function(s){return'<li><a href="'+s.url+'">'+esc(s.q)+'</a></li>'}).join("")+'</ol>':'<p>No stops in this group. Your path continues elsewhere.</p>')})}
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

module.exports = { SHARE_BUTTON, GROUPS, PATHS, NAMES, TEXT, header, footer, ending, pathCards, CSS, JS: js(), esc, groupOf };
