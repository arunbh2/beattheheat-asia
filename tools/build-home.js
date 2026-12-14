#!/usr/bin/env node
/* Common Shade: the homepage (/), the front door to the whole platform. Six bands, each answering one question a new
   reader brings: what is this (the map, with search), how much sits behind it (the collections, every count a door),
   where is my question (heat by sector), what can I do with it (plan, fund, brief), how far can I trust it (the
   evidence by kind and the source check), and who is it about (a day in the heat, then the whole story at /story/).
   The map is the real interactive map captured at rest (tools/home-map/render.js -> map.svg), inlined so it arrives
   with the page; every dot is a link into the interactive map. The page loads no data.js and no script.js.
   Every number is read here from data at build time; the words are tools/home-text.js. GoatCounter counts presses on
   the homepage's own doors (data-goatcounter-click), as /privacy/ says. tools/check-home.js checks the result.
   Run by tools/build-static.js before the shared header and footer go on (tools/build-nav.js), or alone. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), SITE = "https://beattheheat.asia";
const T = require("./home-text.js");

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n = x => Number(x).toLocaleString("en-GB");
const exists = u => { const p = u.split(/[#?]/)[0]; const f = path.join(ROOT, p, p.endsWith("/") ? "index.html" : ""); return fs.existsSync(f); };

module.exports = function buildHome() {
  // the map's own data and the counts every builder records
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") +
    ";Object.assign(this,{SYSTEMS,CONSEQUENCES,LOOPS,LEVERS,ORGANISATIONS,HEATWAVES,GUIDE,HEATWAVE_DAY,SITE_ANALYTICS,LIVE_CITIES,CITY_HAP})", ctx);
  Object.assign(ctx, require("./data-blocks.js")());
  const D = ctx, C = require("./site-counts.js").all();
  const NEED = require("./collections.js").NEED;
  const missing = NEED.concat(["heatTools"]).filter(k => !Number.isInteger(C[k]));
  if (missing.length) throw new Error(`build-home: data/site/counts.json has no ${missing.join(", ")}. Run node tools/build-static.js, which records them.`);
  const V = (fs.readFileSync(path.join(ROOT, "story", "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [])[1];
  if (!V) throw new Error("build-home: story/index.html names no styles.css?v=N");

  // the map, captured from /story/; its ids are checked against the data by tools/check-home.js
  const SVG = fs.readFileSync(path.join(__dirname, "home-map", "map.svg"), "utf8").replace(/^<!--home-map[^\n]*\n/, "").trim();
  const SYS = D.SYSTEMS.map(s => ({ id: s.id, label: s.label.replace(/\s+/g, " "), color: s.color }));
  const nums = { systems: D.SYSTEMS.length, consequences: D.CONSEQUENCES.length, loops: D.LOOPS.length, levers: D.LEVERS.length };

  // every page the homepage links to must exist (the map's own ids are checked by check-home)
  const links = [];
  const a = (href, text, cls, track, extra = "") => { links.push(href); return `<a${cls ? ` class="${cls}"` : ""} href="${href}"${track ? ` data-goatcounter-click="home-${track}"` : ""}${extra}>${text}</a>`; };

  // 1. the opening
  const open = `<section class="hp-open" aria-labelledby="hp-h"><div class="hp-in">
<div class="hp-open__head"><p class="hp-k">${esc(T.OPEN.k)}</p><h1 class="hp-title" id="hp-h">${esc(T.OPEN.h)}</h1>
<p class="hp-open__lede">${esc(T.OPEN.lede)}</p><p class="hp-open__sub">${esc(T.OPEN.sub)}</p></div>
<form class="hp-search" role="search" action="/sources/" data-hp-search><label class="hp-vh" for="hp-q">${esc(T.OPEN.searchLabel)}</label>
<div class="hp-search__row"><input id="hp-q" name="q" type="search" placeholder="${esc(T.OPEN.searchHint)}" autocomplete="off" enterkeyhint="search"><button type="submit">${esc(T.OPEN.searchGo)}</button></div>
<ul class="hp-try"><li>${esc(T.OPEN.tryK)}</li>${T.OPEN.tries.map(([t, u]) => `<li>${a(u, esc(t), "", "try")}</li>`).join("")}</ul></form>
<ul class="hp-ways">${T.OPEN.ways.map(([u, t]) => `<li>${a(u, esc(t) + ' <span aria-hidden="true">→</span>', "", "way")}</li>`).join("")}</ul>
<figure class="hp-fig" aria-labelledby="hp-map-cap"><div class="hp-fig__map" role="img" aria-label="${esc(T.MAP.label)}">${SVG}</div>
<p class="hp-fig__go">${a("/story/#explore", esc(T.MAP.go), "btn btn--cta", "map")}</p>
<figcaption class="hp-fig__cap" id="hp-map-cap">${esc(T.MAP.caption(nums))}</figcaption>
<ul class="hp-sys" aria-label="${esc(T.MAP.sysK)}"><li class="hp-k">${esc(T.MAP.sysK)}</li>${SYS.map(s => `<li>${a(`/story/#${s.id}`, `<i style="--c:${s.color}" aria-hidden="true"></i><span>${esc(s.label)}</span>`, "", "system")}</li>`).join("")}</ul></figure>
</div></section>`;
  links.push("/story/#explore");

  // a band's head
  const head = (id, B, more) => `<div class="hp-head"><p class="hp-k">${esc(B.k)}</p><h2 class="hp-h" id="${id}-h">${esc(B.h)}</h2>${B.lede ? `<p class="hp-lede">${esc(B.lede)}</p>` : ""}${more || ""}</div>`;

  // 2. the scale
  const GROUPS = require("./collections.js").groups(D, C);
  const scale = `<section class="hp-band" id="scale" aria-labelledby="scale-h"><div class="hp-in">${head("scale", T.SCALE)}
<div class="hp-groups">${GROUPS.map(g => `<section class="hp-group" aria-labelledby="hp-g-${g.id}"><h3 id="hp-g-${g.id}">${esc(g.name)}</h3><ul>${g.items.map(([num, what, rest, href]) =>
  `<li>${a(href, `<span class="hp-num">${n(num)}</span><span class="hp-what">${esc(what)}</span><span class="hp-rest">${esc(rest)}</span>`, "", "scale")}</li>`).join("")}</ul></section>`).join("")}</div>
</div></section>`;

  // 3. heat by sector: the six lenses, each with a small ring of the map's ten systems and its own wedge filled in
  const LENSES = require("./fund-lenses-text.js").LENSES;
  const ring = sysId => {
    const i0 = SYS.findIndex(s => s.id === sysId); if (i0 < 0) throw new Error(`build-home: no system ${sysId} for a lens`);
    const R = 27, r = 13, c = 28, seg = (2 * Math.PI) / SYS.length, gap = 0.04, pt = (rad, t) => `${(c + rad * Math.cos(t)).toFixed(2)} ${(c + rad * Math.sin(t)).toFixed(2)}`;
    return `<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">${SYS.map((s, i) => { const t0 = -Math.PI / 2 + i * seg + gap, t1 = t0 + seg - 2 * gap;
      return `<path d="M${pt(R, t0)}A${R} ${R} 0 0 1 ${pt(R, t1)}L${pt(r, t1)}A${r} ${r} 0 0 0 ${pt(r, t0)}Z" fill="${i === i0 ? s.color : "var(--line)"}"/>`; }).join("")}<circle cx="28" cy="28" r="5" fill="var(--orange)"/></svg>`;
  };
  // the homepage made tactile (LIVELY in tools/home-text.js): switched off, every band below is exactly as it was
  const LON = !!(T.LIVELY && T.LIVELY.on);
  const LS = LON ? JSON.parse(fs.readFileSync(path.join(ROOT, "evidence-map", "studies.json"), "utf8")).studies : null;
  const LIV = LON ? require("./home-lively/build.js")({ D, C, L: T.LIVELY, esc, ROOT, V, S: LS, G: require("./source-gate.js").all().filter(r => r && r.opened !== undefined), ORDER: ["peer", "model", "official", "other", "news"] }) : null;
  const vis = u => LIV && LIV.visuals[u] ? `<span class="lv-vis">${LIV.visuals[u].svg}<span class="lv-cap">${esc(LIV.visuals[u].cap)}</span></span>` : null;
  const sectors = `<section class="hp-band" id="sectors" aria-labelledby="sectors-h"><div class="hp-in">${head("sectors", T.SECTORS)}
<ul class="hp-lenses">${LENSES.cards.map(c => vis(c.u) ? `<li class="hp-lens hp-lens--lv">${a(c.u, `${vis(c.u)}<span>${c.tag ? `<span class="hp-lens__tag">${esc(c.tag)}</span>` : ""}<h3>${esc(c.t)}</h3><p>${esc(c.d)}</p></span>`, "", "sector")}</li>` : `<li class="hp-lens">${a(c.u, `${ring(T.SECTORS.sys[c.u])}<span>${c.tag ? `<span class="hp-lens__tag">${esc(c.tag)}</span>` : ""}<h3>${esc(c.t)}</h3><p>${esc(c.d)}</p></span>`, "", "sector")}</li>`).join("")}</ul>
<p class="hp-more">${a(T.SECTORS.all[0], esc(T.SECTORS.all[1]) + ' <span aria-hidden="true">→</span>', "", "sector-all")}</p>
</div></section>`;
  LENSES.cards.forEach(c => { if (!T.SECTORS.sys[c.u]) throw new Error(`build-home: lens ${c.u} has no system in SECTORS.sys (tools/home-text.js)`); });

  // 4. what do you need to do
  const doBand = `<section class="hp-band" id="do" aria-labelledby="do-h"><div class="hp-in">${head("do", T.DO)}
<div class="hp-routes">${T.DO.routes({ solutions: n(C.solutions), heatTools: n(C.heatTools) }).map(r => `<section class="hp-route" aria-labelledby="hp-r-${r.id}"><p class="hp-k">${esc(r.k)}</p><h3 id="hp-r-${r.id}">${esc(r.h)}</h3><p>${esc(r.p)}</p>
${a(r.lead[0], esc(r.lead[1]), "btn", "do-" + r.id)}<ul>${r.more.map(([u, t]) => `<li>${a(u, esc(t), "", "do-" + r.id)}</li>`).join("")}</ul></section>`).join("")}</div>
<p class="hp-my">${a(T.DO.my.href, esc(T.DO.my.t), "", "do-my")}: ${esc(T.DO.my.p)}</p>
</div></section>`;

  // 5. how far the evidence goes: the evidence map's studies by kind, and the word-for-word source check
  const S = JSON.parse(fs.readFileSync(path.join(ROOT, "evidence-map", "studies.json"), "utf8")).studies;
  if (S.length !== C.studies) throw new Error(`build-home: evidence-map/studies.json has ${S.length} rows, counts.json says ${C.studies} studies`);
  const ORDER = ["peer", "model", "official", "other", "news"];
  const kinds = ORDER.map(g => ({ g, label: (S.find(s => s.grade === g) || {}).kind, count: S.filter(s => s.grade === g).length })).filter(k => k.count);
  const unknown = S.filter(s => !ORDER.includes(s.grade)); if (unknown.length) throw new Error(`build-home: studies with an unknown grade: ${[...new Set(unknown.map(s => s.grade))].join(", ")}`);
  // one hue, five tints of ink: kinds of evidence are not ranked by colour, only told apart
  const TINT = ["var(--ink)", "color-mix(in srgb, var(--ink) 74%, var(--canvas))", "color-mix(in srgb, var(--ink) 52%, var(--canvas))", "color-mix(in srgb, var(--ink) 34%, var(--canvas))", "color-mix(in srgb, var(--ink) 20%, var(--canvas))"];
  const peer = (kinds.find(k => k.g === "peer") || { count: 0 }).count;
  const G = require("./source-gate.js").all().filter(r => r && r.opened !== undefined);
  const staged = G.length, ok = G.filter(r => r.ok).length;
  const E = T.EVIDENCE;
  const lv = p => LON && p.lv ? ` data-lv="${p.lv}"` : "";
  const bar = (parts) => `<ul class="hp-bar" aria-hidden="true">${parts.map(p => `<li${lv(p)} style="--n:${p.count};--c:${p.c}"></li>`).join("")}</ul>
<ul class="hp-keys">${parts.map(p => `<li${lv(p)}><i style="--c:${p.c}"></i><span>${esc(p.label)}</span><b>${n(p.count)}</b></li>`).join("")}</ul>`;
  const fig = k => LON ? ` data-lv-chart="${k}"` : "";
  const evidence = `<section class="hp-band hp-ev" id="evidence" aria-labelledby="evidence-h"><div class="hp-in">${head("evidence", E)}
<div class="hp-charts">
<figure class="hp-chart"${fig("k")}><h3>${esc(E.kinds.title(n(peer), n(S.length)))}</h3><p class="hp-chart__sub">${esc(E.kinds.sub)}</p>
${bar(kinds.map((k, i) => ({ label: k.label, count: k.count, c: TINT[i], lv: "k:" + k.g })))}
<p class="hp-chart__src">Source: Common Shade evidence map. ${a(E.kinds.src[0], esc(E.kinds.src[1]), "", "ev-csv")} · ${a(E.kinds.go[0], esc(E.kinds.go[1]), "", "ev-map")}</p></figure>
<figure class="hp-chart"${fig("c")}><h3>${esc(E.checks.title(n(ok), n(staged)))}</h3><p class="hp-chart__sub">${esc(E.checks.sub(n(C.sources)))}</p>
${bar([{ label: E.checks.parts[0], count: ok, c: TINT[0], lv: "c:ok" }, { label: E.checks.parts[1], count: staged - ok, c: TINT[3], lv: "c:no" }])}
<p class="hp-chart__note">${esc(E.checks.note)}</p>
<p class="hp-chart__src">${a(E.checks.go[0], esc(E.checks.go[1]), "", "ev-approach")}</p></figure>
</div>
<ul class="hp-open-q">${E.open(n(C.learningQuestions)).map(([u, t]) => `<li>${a(u, esc(t), "", "ev-open")}</li>`).join("")}</ul>
</div></section>`;

  // 6. spend a day in the heat: the hours as a list, or, with the Heat Clock on (CLOCK.on in tools/home-text.js),
  // the same list as the clock's stops beside one scene. Switching the clock off gives back exactly the band below.
  const Y = T.DAY, K = T.CLOCK, CLOCK_ON = !!(K && K.on);
  const hours = `<ol class="hp-hours">${D.HEATWAVE_DAY.map(h => `<li>${a(`/story/#watch-day-${h.time.replace(":", "")}`, `<time>${esc(h.time)}</time><b>${esc(h.title)}</b><span>${esc(h.who)}</span>`, "", "day")}</li>`).join("")}</ol>`;
  const goRow = `<p class="hp-day__go">${a(Y.go[0], esc(Y.go[1]), "btn btn--cta", "day-go")} ${a(Y.story[0], esc(Y.story[1]), "btn btn--ghost", "story")} <small>${esc(Y.storyNote)}</small></p>`;
  let day, strip = "", clockHead = "", clockLoad = "";
  if (!CLOCK_ON) {
    day = `<section class="hp-band hp-day" id="day" aria-labelledby="day-h" data-invite-after><div class="hp-in">${head("day", Y)}
${hours}
${goRow}
</div></section>`;
  } else {
    const clock = require("./home-clock/build.js")({ D, K, esc, ROOT, V });
    links.push(...clock.links);
    day = `<section class="hp-band hp-day" id="day" aria-labelledby="day-h" data-invite-after><div class="hp-in">${head("day", Y)}
<div class="hk" data-hk><p class="hk-ctl"><span class="hk-ctl__k">${esc(K.k)}</span><button type="button" class="hk-ctl__b" data-hk-motion hidden>${esc(K.motionOn)}</button></p>
<div class="hk-scene" data-hk-scene>${clock.first}</div>
<p class="hk-k" id="hk-stops">${esc(K.stops)}</p>
<div class="hk-bar" aria-labelledby="hk-stops">${hours}</div></div>
${goRow}
</div></section>`;
    strip = clock.strip;
    clockHead = `\n<link rel="stylesheet" href="/home-clock.css?v=${V}">`;
    clockLoad = clock.loader;
  }

  const bad = [...new Set(links)].filter(u => !exists(u));
  if (bad.length) throw new Error(`build-home: links to pages that do not exist: ${bad.join(", ")}`);

  // machine-readable: the site and the dataset, with counts from the build
  const ld = [
    { "@context": "https://schema.org", "@type": "WebSite", name: "Common Shade", alternateName: "BeatTheHeat.Asia", url: `${SITE}/`, description: T.META.desc, inLanguage: "en" },
    { "@context": "https://schema.org", "@type": "Dataset", name: "Common Shade: a systems map of extreme heat in Asia",
      description: `A sourced, open systems map of extreme heat in South and Southeast Asia: ${nums.systems} systems, ${nums.consequences} consequences and the links between them, ${nums.loops} vicious cycles, ${nums.levers} actions that could break them, ${n(C.solutions)} solutions, ${n(C.sources)} sources and ${n(C.studies)} graded studies. Every claim links to its published source.`,
      url: `${SITE}/`, keywords: ["extreme heat", "heatwave", "heat action plan", "climate adaptation", "systems map", "urban heat", "heat health", "South Asia", "Southeast Asia"],
      spatialCoverage: { "@type": "Place", name: "South and Southeast Asia" }, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      copyrightNotice: "© Common Shade contributors", inLanguage: "en", creator: { "@type": "Organization", name: "Common Shade", url: `${SITE}/` },
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/plain", contentUrl: `${SITE}/llms-full.txt` }, { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE}/evidence-map/studies.csv` }] }];

  // the homepage's ids: anything else in the address belonged to the old single-page homepage and now lives at /story/
  const IDS = ["main", "scale", "sectors", "do", "evidence", "day"];
  const GC = (D.SITE_ANALYTICS || {}).goatcounter || "";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>(function(){var h=location.hash.slice(1);if(h&&${JSON.stringify(IDS)}.indexOf(h)<0&&!/^csn/.test(h))location.replace("/story/"+location.hash)})()</script>
<title>${esc(T.META.title)}</title>
<meta name="description" content="${esc(T.META.desc)}">
<meta name="theme-color" content="#FAF7F2">
<link rel="canonical" href="${SITE}/">
<link rel="license" href="https://creativecommons.org/licenses/by/4.0/">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2316202B'/%3E%3Cpath d='M5 14 Q16 4 27 14' fill='none' stroke='%23F26430' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M9 13 V27 M23 13 V27' stroke='%23F6E7D7' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preload" href="/fonts/anton-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/fonts.css?v=1">
<link rel="stylesheet" href="/styles.css?v=${V}">
<link rel="stylesheet" href="/home.css?v=${V}">${clockHead}${LIV ? LIV.head : ""}
${ld.map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body class="home">
<main id="main" class="hp">
${open}
${strip}${scale}
${sectors}
${doBand}
${evidence}
${day}
</main>
<script>(function(){"use strict";
/* the search box hands what is typed to the site's search (the header's search dialog, tools/site-nav.js) */
var f=document.querySelector("[data-hp-search]"),i=f&&f.querySelector("input");if(!f||!i)return;
function go(){var b=document.querySelector("[data-csn-search]"),q;if(!b)return false;b.click();q=document.getElementById("csn-q");if(!q)return false;q.value=i.value;i.value="";q.dispatchEvent(new Event("input",{bubbles:true}));return true}
f.addEventListener("submit",function(e){if(go())e.preventDefault()});
i.addEventListener("input",function(){if(i.value)go()});
i.addEventListener("pointerdown",function(e){if(go())e.preventDefault()});
})();</script>${clockLoad}${LIV ? LIV.loader : ""}
${GC ? `<script>addEventListener("load",function(){var s=document.createElement("script");s.async=true;s.src="https://gc.zgo.at/count.js";s.dataset.goatcounter="https://${GC}.goatcounter.com/count";document.head.appendChild(s)})</script>` : ""}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "index.html"), html);
  console.log(`Homepage: ${GROUPS.reduce((s, g) => s + g.items.length, 0)} collection doors, ${LENSES.cards.length} lenses, ${D.HEATWAVE_DAY.length} hours, ${[...new Set(links)].length} links checked`);
};

if (require.main === module) module.exports();
