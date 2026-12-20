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

// The captured map gives each link its arrowheads as attributes (marker-end="url(#arr-…)"), 212 of them. Every link of one
// class has the same arrowheads, so they move into that class's one CSS rule: the same picture in fewer bytes (Phase 5A.1,
// for the homepage limit). It stops when a class carries two sets of arrowheads, or when an element of that class carries
// none, since the CSS would then draw arrows the capture did not.
function hoistMarkers(svg) {
  const set = new Map(), bare = new Set();
  const out = svg.replace(/<path ([^>]*?)\/>/g, (m, at) => {
    const c = (at.match(/class="([^" ]+)"/) || [])[1], mk = at.match(/ ?marker-(?:end|start)="[^"]*"/g);
    if (!mk) { if (c) bare.add(c); return m; }
    if (!c) throw new Error("build-home: a map link with arrowheads has no class. Rerun node tools/home-map/render.js.");
    const css = mk.map(x => x.trim().replace(/="([^"]*)"/, ":$1")).sort().join(";");
    if (set.has(c) && set.get(c) !== css) throw new Error(`build-home: map class ${c} carries two sets of arrowheads; cannot move them into CSS.`);
    set.set(c, css); return "<path " + at.replace(/ ?marker-(?:end|start)="[^"]*"/g, "") + "/>";
  });
  let res = out;
  set.forEach((css, c) => {
    if (bare.has(c) || new RegExp(`<(?!path)[a-z]+ [^>]*class="${c}"`).test(out)) throw new Error(`build-home: map class ${c} is used with and without arrowheads.`);
    const re = new RegExp(`(\\.hm \\.${c}\\{[^}]*)\\}`);
    if (!re.test(res)) throw new Error(`build-home: no style rule for map class ${c}.`);
    res = res.replace(re, `$1;${css}}`);
  });
  return res;
}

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
  const SVG = hoistMarkers(fs.readFileSync(path.join(__dirname, "home-map", "map.svg"), "utf8").replace(/^<!--home-map[^\n]*\n/, "").trim());
  const SYS = D.SYSTEMS.map(s => ({ id: s.id, label: s.label.replace(/\s+/g, " "), color: s.color }));
  const nums = { systems: D.SYSTEMS.length, consequences: D.CONSEQUENCES.length, loops: D.LOOPS.length, levers: D.LEVERS.length };

  // every page the homepage links to must exist (the map's own ids are checked by check-home)
  const links = [];
  const a = (href, text, cls, track, extra = "") => { links.push(href); return `<a${cls ? ` class="${cls}"` : ""} href="${href}"${track ? ` data-goatcounter-click="home-${track}"` : ""}${extra}>${text}</a>`; };

  // 1. the opening (Phase 5A): who it is for and the reader's own work, the subject, the human question, search, the map
  // with its one orange action, four linked measures, six tasks, three consequences named in the question, then the key.
  // One copy of each action, in reading order; home.css places them in two columns from 960px.
  const CNS = new Map(D.CONSEQUENCES.map(c => [c.id, c]));
  const EG = T.MAP.eg.map(([t, id]) => { const c = CNS.get(id); if (!c) throw new Error(`build-home: MAP.eg names ${id}, which is not a consequence on the map (tools/home-text.js)`);
    const s = SYS.find(x => x.id === c.sys); if (!s) throw new Error(`build-home: consequence ${id} sits in no system`); return { t, id, color: s.color }; });
  if ((SVG.match(/href="\/story\/#map-stage" tabindex="-1" data-id="heat"/g) || []).length !== 1) throw new Error("build-home: the map's centre does not open /story/#map-stage. Run node tools/home-map/render.js, then rebuild.");
  EG.forEach(e => { if (!SVG.includes(`data-id="${e.id}"`)) throw new Error(`build-home: the map picture has no dot for ${e.id}. Run node tools/home-map/render.js.`); });
  links.push("/story/#map-stage");
  const COUNT = { cities: D.CITY_PROFILES.length, solutions: C.solutions, studies: C.studies, sources: C.sources };
  T.OPEN.counts.forEach(([, , k]) => { if (!Number.isInteger(COUNT[k])) throw new Error(`build-home: no figure for the measure ${k}`); });
  const arrow = ' <span aria-hidden="true">→</span>';
  const open = `<section class="hp-open" aria-labelledby="hp-h"><div class="hp-in">
<div class="hp-lead"><div class="hp-id"><p class="hp-k">${esc(T.OPEN.k)}</p>${a(T.OPEN.my.href, `<span>${esc(T.OPEN.my.t)}</span><span>${esc(T.OPEN.my.back)}</span>${arrow}`, "hp-id__my", "my", " data-hp-my")}</div>
<h1 class="hp-title" id="hp-h">${esc(T.OPEN.h)}</h1>
<p class="hp-q">${esc(T.OPEN.q)}</p>
<form class="hp-search" role="search" action="/sources/" data-hp-search><label class="hp-vh" for="hp-q">${esc(T.OPEN.searchLabel)}</label>
<div class="hp-search__row"><input id="hp-q" name="q" type="search" placeholder="${esc(T.OPEN.searchHint)}" autocomplete="off" enterkeyhint="search"><button type="submit">${esc(T.OPEN.searchGo)}</button></div></form></div>
<figure class="hp-fig"><div class="hp-fig__map" role="img" aria-label="${esc(T.MAP.label)}">${SVG}</div>
<p class="hp-fig__go">${a("/story/#map-stage", esc(T.MAP.go) + arrow, "btn btn--cta", "map")}</p></figure>
<ul class="hp-counts">${T.OPEN.counts.map(([t, u, k, name]) => `<li>${a(u, `<b>${n(COUNT[k])}</b><span>${esc(t)}</span>`, "", "count", ` aria-label="${esc(name(n(COUNT[k])))}"`)}</li>`).join("")}</ul>
<ul class="hp-tasks">${T.OPEN.tasks.map(([u, t]) => `<li>${a(u, `<span>${esc(t)}</span>`, "", "task")}</li>`).join("")}</ul>
<div class="hp-eg"><p class="hp-k" id="hp-eg-k">${esc(T.MAP.egK)}</p><ul aria-labelledby="hp-eg-k">${EG.map(e => `<li>${a(`/story/#${e.id}`, `<i style="--c:${e.color}" aria-hidden="true"></i>${esc(e.t)}`, "", "example", ` data-eg="${e.id}"`)}</li>`).join("")}</ul></div>
<details class="hp-key"><summary>${esc(T.MAP.key(nums.systems))}</summary>
<p class="hp-fig__cap">${esc(T.MAP.caption(nums))}</p>
<ul class="hp-sys" aria-label="${esc(T.MAP.sysK)}"><li class="hp-k">${esc(T.MAP.sysK)}</li>${SYS.map(s => `<li>${a(`/story/#${s.id}`, `<i style="--c:${s.color}" aria-hidden="true"></i><span>${esc(s.label)}</span>`, "", "system")}</li>`).join("")}</ul>
<p class="hp-key__text">${a(T.MAP.text[0], esc(T.MAP.text[1]) + arrow, "hp-arrow", "map-text")}</p></details>
</div></section>`;
  // the three consequences ring their own dot on the picture while named (hover or keyboard focus); the dot is the map's own
  const egStyle = `<style>${EG.map(e => `.hp-open:has([data-eg="${e.id}"]:is(:hover,:focus-visible)) .hm a[data-id="${e.id}"] circle`).join(",")}{stroke:var(--ink);stroke-width:14px;paint-order:stroke}</style>`;

  // the way on from the opening: jump links to the bands below (the Heat Clock strip, when on, is the day's own shortcut)
  const CLOCK_SW = !!(T.CLOCK && T.CLOCK.on);
  const jump = `<nav class="hp-jump" aria-label="${esc(T.OPEN.jumpK)}"><div class="hp-in"><ul>${T.OPEN.jump(CLOCK_SW).filter(([id]) => !(CLOCK_SW && id === "day")).map(([id, t]) => `<li>${a("#" + id, esc(t), "", "jump")}</li>`).join("")}</ul>
<p class="hp-intro">${esc(T.OPEN.line)} ${esc(T.OPEN.sub)}</p>
<ul class="hp-try"><li>${esc(T.OPEN.tryK)}</li>${T.OPEN.tries.map(([t, u]) => `<li>${a(u, esc(t), "", "try")}</li>`).join("")}${T.OPEN.ways.map(([u, t]) => `<li>${a(u, esc(t) + arrow, "hp-arrow", "way")}</li>`).join("")}</ul></div></nav>`;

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

  // 4. what are you trying to decide? (Phase 5A.1): three decisions in one list, each a direct link (field visit,
  // investment, funding case), with the investment's five tasks (one native disclosure, open on wide screens by a small
  // script that respects the reader's own choice) and one school question beside them; then one learning feature, Climate
  // to Capital, and the three routes. Every new link is static HTML; nothing here loads a course, model or workbook.
  const HI = require("./heat-investment-text.js"), L = T.DO.lead;
  const caps = HI.CAPS.map(c => { const r = HI.ROUTES.find(x => x.key === c.key); const w = L.label[c.key] || "action";
    if (!r) throw new Error(`build-home: capability ${c.key} has no route in tools/heat-investment-text.js ROUTES`); return [r.path, w === "h1" ? r.h1 : c.action]; });
  if (!HI.ROUTES.some(r => r.path === L.go[0])) throw new Error(`build-home: ${L.go[0]} is not an investment route`);
  if (T.DO.decide.map(d => d[1]).join() !== ["/plan/field-check/", L.go[0], "/plan/investment/review/"].join()) throw new Error("build-home: DO.decide is not field visit, investment, funding case (tools/home-text.js)");
  const SCH = T.DO.school, schoolOn = require("./solution-pathways.js").pathways.some(p => p.id === SCH.group);
  const school = schoolOn ? `<p class="hp-school">${a(SCH.href, esc(SCH.q) + arrow, "hp-arrow", "do-school")}<small>${esc(SCH.note)}</small></p>` : "";
  const TM = T.DO.terms, termsOn = (() => { try { return require("./taxonomy/release-06.js").config().open; } catch (e) { return false; } })();
  const terms = termsOn ? `<p class="hp-school">${a(TM.href, esc(TM.q) + arrow, "hp-arrow", "do-terms")}<small>${esc(TM.note)}</small></p>` : "";
  const decide = `<div class="hp-inv"><ul class="hp-dec">${T.DO.decide.map(([id, u, t, p]) => `<li><h3>${a(u, esc(t) + arrow, "hp-arrow", "do-" + id)}</h3><p>${esc(p)}</p>${u === L.go[0] ? `<small>${esc(L.note)}</small>` : ""}</li>`).join("")}</ul>
<div class="hp-inv__more"><details class="hp-inv__tasks" data-hp-open><summary>${esc(L.more)}</summary><ul>${caps.map(([u, t]) => `<li>${a(u, `<span>${esc(t)}</span>`, "", "do-invest-task")}</li>`).join("")}</ul></details>${terms}${school}</div></div>`;
  // the course: its case count from its own list, its status line in its own words
  const CT = require("./heat-finance-lab-text.js"), CC = T.DO.c2c, WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  if (!CT.ORDER.includes("market")) throw new Error("build-home: the Heat Finance Lab has no market case for DO.c2c.market");
  const c2c = `<section class="hp-c2c" id="${CC.id}" aria-labelledby="hp-c2c-h"><span id="${CC.was}"></span><h3 class="hp-k" id="hp-c2c-h">${esc(CC.k)}</h3><p class="hp-c2c__q">${esc(CC.q)}</p>
<div><p>${esc(CC.p(WORD[CT.ORDER.length] || CT.ORDER.length))}</p><p>${a(CC.go[0], esc(CC.go[1]) + arrow, "hp-arrow", "do-capital")} ${a(CC.market[0], esc(CC.market[1]) + arrow, "", "do-market")}</p><p class="hp-c2c__s">${esc(CT.PAGE.pilot)}</p></div></section>`;
  const routes = T.DO.routes({ solutions: n(C.solutions), heatTools: n(C.heatTools) });
  const doBand = `<section class="hp-band" id="do" aria-labelledby="do-h"><div class="hp-in">${head("do", T.DO)}
${decide}
${c2c}
<div class="hp-routes">${routes.map(r => `<section class="hp-route" aria-labelledby="hp-r-${r.id}"><h3 id="hp-r-${r.id}">${esc(r.h)}</h3><p>${esc(r.p)}</p>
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
${(() => { try { return require("./taxonomy/release-06.js").config().open; } catch (e) { return false; } })() ? `<div class="hp-tax" id="heat-taxonomy"><h3>${esc(E.lang.h)}</h3><p>${esc(E.lang.say)}</p><p>${a(E.lang.href, esc(E.lang.cta) + " →", "hp-arrow", "taxonomy")}</p></div>` : ""}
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
<div class="hk" data-hk><p class="hk-ctl"><span class="hk-ctl__k">${esc(CC.k)}</span><button type="button" class="hk-ctl__b" data-hk-motion hidden>${esc(K.motionOn)}</button></p>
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
  const IDS = ["main", "scale", "sectors", "do", "heat-finance-lab", "climate-to-capital", "evidence", "day"];
  // the saved-work question, written once in tools/home-my.js and inlined as text, so the check runs the same code
  const MYW = require("./home-my.js").work.toString().replace(/\n\s*/g, "");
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
${egStyle}
${ld.map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body class="home">
<main id="main" class="hp">
${open}
${jump}
${strip}${doBand}
${sectors}
${scale}
${evidence}
${day}
</main>
${/* the search box hands what is typed to the site's search (the header's search dialog, tools/site-nav.js) */ ""}<script>(function(){"use strict";
var f=document.querySelector("[data-hp-search]"),i=f&&f.querySelector("input");if(!f||!i)return;
function go(){var b=document.querySelector("[data-csn-search]"),q,d;if(!b)return false;b.click();q=document.getElementById("csn-q");if(!q)return false;q.value=i.value;i.value="";q.dispatchEvent(new Event("input",{bubbles:true}));d=q.closest("dialog");if(d)d.addEventListener("close",function(){setTimeout(function(){if(document.activeElement===document.body)i.focus({preventScroll:true})},0)},{once:true});return true}
f.addEventListener("submit",function(e){if(go())e.preventDefault()});
i.addEventListener("input",function(){if(i.value)go()});
i.addEventListener("pointerdown",function(e){if(go())e.preventDefault()});
})();</script>
${/* the identity row's link reads "Continue my work" when this browser holds saved work (tools/home-my.js); both go to
   /my/. Reads only; shows no saved detail. The five investment tasks open by themselves on wide screens. Comments stay
   here in the builder, not in the page, so the homepage keeps under its limit */ ""}<script>(function(){"use strict";
var a=document.querySelector("[data-hp-my]"),W=${MYW},P=0;
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ps(cb){if(window.CS_PLAN_STATE)return cb(window.CS_PLAN_STATE);if(P)return P.push(cb);P=[cb];var s=document.createElement("script");s.src="/plan-state.js?v=${V}";s.onload=s.onerror=function(){var q=P;P=0;q.forEach(function(f){f(window.CS_PLAN_STATE)})};document.head.appendChild(s)}
function mark(){if(a)W(get,function(y){a.classList.toggle("is-back",!!y)},ps)}
mark();addEventListener("pageshow",function(e){if(e.persisted)mark()});addEventListener("storage",mark);
var d=document.querySelector("[data-hp-open]");if(d&&matchMedia("(min-width: 960px)").matches)d.open=true;
})();</script>${clockLoad}${LIV ? LIV.loader : ""}
${GC ? `<script>addEventListener("load",function(){var s=document.createElement("script");s.async=true;s.src="https://gc.zgo.at/count.js";s.dataset.goatcounter="https://${GC}.goatcounter.com/count";document.head.appendChild(s)})</script>` : ""}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "index.html"), html);
  console.log(`Homepage: ${GROUPS.reduce((s, g) => s + g.items.length, 0)} collection doors, ${LENSES.cards.length} lenses, ${D.HEATWAVE_DAY.length} hours, ${[...new Set(links)].length} links checked`);
};

if (require.main === module) module.exports();
