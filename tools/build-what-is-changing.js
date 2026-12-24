// Common Shade: "What is changing for you?" (/what-is-changing/). Words: what-is-changing-text.js. Rules:
// what-is-changing-rules.js. Engine shared with the page script: what-is-changing/core.js. Evidence lines:
// research/2026-12/what-is-changing/claims.js, shown only while found() confirms their words.
//   on()       the switch, data/site/what-is-changing.json. Off, the page, its sheets, its links and its search entry go
//              at the next build, and nothing else changes (nav rows are dropped in tools/nav-data.js)
//   page()     the page (build-pages.js)      sheets()  three printed sheets (build-print.js)
//   invite()   the homepage line (build-home.js)          md()  llms-full.txt (build-static.js)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), R = require("./what-is-changing-rules.js"), T = require("./what-is-changing-text.js"), C = require("../what-is-changing/core.js"), K = require("../research/2026-12/what-is-changing/claims.js"), G = require("./source-gate.js");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const on = require("./nav-data.js").on;
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const src = l => K.source(l.src) || G.get(l.src);
const shown = () => K.LINES.filter(l => G.found(l.src, l.terms));
const urgentNums = () => K.URGENT.filter(u => G.found(u.src, u.terms));
const evidence = () => Object.fromEntries(shown().filter(l => l.use !== "urgent").map(l => { const s = src(l); return [l.key, { key: l.key, text: l.text, place: l.place, limit: l.limit, url: s.read || s.url, title: s.title, publisher: s.publisher, year: s.year, kind: s.kind || "Report", turns: !!l.turns }]; }));
function sols() {
  const S = require("./solution-records.js"), all = new Map([...S.published(), ...S.sxPublished()].map(s => [s.id, s.name])), o = {};
  R.OPTIONS.forEach(x => { if (!x.sol) return; if (!all.has(x.sol)) throw new Error(`what is changing: option "${x.id}" names a solution the library does not publish (${x.sol}); choose another in tools/what-is-changing-rules.js`); o[x.sol] = all.get(x.sol); });
  return o;
}
// Indian cities the land and water guide has assessed; null when that guide is missing, and the page then asks locally
function places() {
  try { const D = require("./build-land-water.js").load(), M = require("./land-water.js"), cs = JSON.parse(fs.readFileSync(path.join(ROOT, "data/core/LIVE_CITIES.json"), "utf8")); return D.places.map(p => ({ id: p.id, name: p.name, route: M.eligible(cs.find(c => c.id === p.id), D.places).route })).sort((a, b) => a.name.localeCompare(b.name)); } catch (e) { return null; }
}
// the rules as the browser needs them: evidence keys that did not pass are dropped, and the line says so
function rules(ev) { return Object.assign({}, R, { LINKS: R.LINKS.map(l => Object.assign({}, l, { ev: l.ev.filter(k => ev[k]) })) }); }

// ---- made-up conversations, run through the same engine as the page ----
const play = (steps, s = C.fresh()) => steps.reduce((st, [f, ...a]) => C[f](R, st, ...a), s);
const STORIES = [
  { id: "study", h: "Less time for homework", say: "“My daughter does her homework late now. She fetches water after school.”", a: [["toggle", "study"], ["answer", "study-hard", "time"], ["answer", "study-change", "water"]], fix: "“No, her brother gets the water. It’s the bus. They changed the times.”", b: [["verdict", "water-study", "no"], ["answer", "study-change", "water"], ["answer", "study-change", "travel"]] },
  { id: "work", h: "More work, less money", say: "“I work longer, but I bring home less. It’s so hot by noon that I stop.”", a: [["toggle", "work"], ["answer", "work-change", "hours"], ["answer", "when", "hot"]], fix: "“Wait, that was last year. This year the buyer cut the price.”", b: [["verdict", "heat-hours", "no"], ["answer", "work-change", "hours"], ["answer", "work-change", "rate"], ["answer", "work-who", "buyer"]] },
  { id: "well", h: "The well and the cattle", say: "“The well ran dry a month early. And the cows give less milk in this heat.”", a: [["toggle", "well"], ["toggle", "animals"], ["answer", "well-seen", "early"], ["answer", "animals-seen", "milk"], ["answer", "animals-when", "hot"], ["closest", "animals"]], fix: "“The milk dropped in the cool months too. We changed the feed.”", b: [["verdict", "heat-milk", "no"], ["answer", "animals-when", "hot"], ["answer", "animals-when", "feed"]] },
  { id: "home", h: "Bad nights in a rented room", say: "“Nobody sleeps. The room stays hot and the bill went up.”", a: [["toggle", "sleep"], ["toggle", "energy"], ["answer", "sleep-room", "hot"], ["answer", "energy-what", "use"]], fix: "“It’s one meter for four families. The owner sends the bill, and I can’t touch the roof.”", b: [["closest", "energy"], ["answer", "energy-what", "use"], ["answer", "energy-who", "shared"], ["answer", "sleep-block", "owner"]] },
  { id: "food", h: "Food going off, waste piling up", say: "“Vegetables go off in a day, and the rubbish isn’t collected any more.”", a: [["toggle", "food"], ["toggle", "waste"], ["answer", "food-change", "place"], ["answer", "waste-change", "late"]], fix: "“The food is fine now. We moved it. The rubbish is still there.”", b: [["toggle", "food"], ["answer", "waste-who", "council"]] },
  { id: "unsure", h: "“I don’t know. Everything costs more.”", say: "“I don’t know what changed. There’s just less left at the end.”", a: [["toggle", "unsure"], ["answer", "unsure-cost", "dk"]], fix: "“Maybe it’s the travel. The fare went up twice.”", b: [["answer", "unsure-cost", "travel"]] }
];
function story(x) {
  const one = s => { const v = C.view(R, s); return { v, might: v.now.map(l => l.might), ask: v.question, opts: v.options.map(o => o.text) }; }, a = play(x.a), b = play(x.b, a); return { a: one(a), b: one(b), state: b };
}
const sideHtml = (h, x) => `<div><h4>${h}</h4>${x.might.length ? `<ul>${x.might.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : `<p>${esc(T.EX.none)}</p>`}<p><b>${T.EX.ask}:</b> ${esc(x.ask)}</p>${x.opts.length ? `<p><b>${T.EX.tryit}:</b> ${esc(x.opts[0])}</p>` : ""}</div>`;

// ---- the read-aloud guide: the same questions and checks, with nothing to fill in ----
const talkFor = c => { const L = R.LINKS.filter(l => [...(l.when.all || []), ...(l.when.any || [])].some(t => t === "c:" + c.id || c.qs.some(q => t.startsWith(q + "=")))); return { qs: c.qs.map(q => R.Q[q]), links: L.slice(0, 5) }; };
const talkHtml = c => { const t = talkFor(c); return `<details class="wic-fold" id="talk-${c.id}"><summary>${esc(c.label)}</summary>${t.qs.map(q => `<p><b>${esc(q.q)}</b> ${esc(q.o.map(o => o[1]).join(" · "))}</p>`).join("")}${t.links.length ? `<ul>${t.links.map(l => `<li>${esc(l.might)} ${T.EV.limit}: it may also be something else. ${esc(l.alt)}<br><b>${esc(l.check[0])}</b> <span class="wic-hint">${T.TALK.who}: ${esc(lower(l.check[1]))}.</span></li>`).join("")}</ul>` : ""}<p><b>${esc(c.ask)}</b></p></details>`; };

// The words come first: the conversation's two scripts load once the page has, so they never slow it down on a weak
// signal. A press made before they arrive is kept and counts; if they can't arrive, the read-aloud guide is offered.
const starter = () => `<script>(function(){var r=document.getElementById("wic"),b=["wic-go","wic-direct","wic-together"];r.classList.add("wic--js");window.CS_WIC_WAIT="";b.forEach(function(i){document.getElementById(i).addEventListener("click",function(){if(window.CS_WIC_WAIT!==null){window.CS_WIC_WAIT=i;document.getElementById("wic-status").textContent=${JSON.stringify(T.PAGE.loading)}}})});function no(){window.CS_WIC_WAIT=null;r.classList.remove("wic--js");document.getElementById("wic-status").textContent=${JSON.stringify(T.PAGE.failed)}}function get(f,then){var s=document.createElement("script");s.src=f;s.onload=then;s.onerror=no;document.head.appendChild(s)}function go(){get("/what-is-changing/core.js?v=${V()}",function(){get("/what-is-changing/guide.js?v=${V()}")})}if(document.readyState==="complete")go();else window.addEventListener("load",go)})()</script>`;
function body() {
  const P = T.PAGE, ev = evidence(), U = T.URGENT, nums = urgentNums(), stroke = shown().find(l => l.use === "urgent"), Q = T.TALK;
  const data = JSON.stringify({ rules: rules(ev), sol: sols(), places: places(), ui: T.UI, urgentLink: P.urgentLink }).replace(/</g, "\\u003c");
  const evLi = l => `<li data-ev="${l.key}">${esc(l.text)} <span class="wic-src">Studied in: ${esc(l.place)}. ${T.EV.limit}: ${esc(l.limit)} ${esc(l.kind)}, ${l.year}. ${ext(l.url, `${l.publisher}, ${l.title}`)}</span></li>`;
  return `<article class="container br wic" id="wic">
  <header class="cs-opening"><p class="cs-eyebrow"><a href="/act/">Act</a> · ${esc(P.eyebrow)}</p><h1>${esc(P.title)}</h1><p class="cs-lede">${esc(P.lede)}</p></header>
  <div class="wic-start" id="wic-start">
    <p class="wic-start__b"><button type="button" class="wic-btn wic-btn--go" id="wic-go">${esc(P.go)}</button><button type="button" class="wic-btn" id="wic-direct">${esc(P.direct)}</button><button type="button" class="wic-btn" id="wic-together">${esc(P.together)}</button></p>
    <p class="wic-nojs">${esc(P.nojs)} <a href="#talk">${esc(P.nojsLink)}</a></p>
    <p class="wic-links"><a href="#urgent">${esc(P.urgentLink)}</a> <a href="/print/${T.SHEETS.blank.slug}/">${esc(P.blank)}</a> <a href="/print/${T.SHEETS.example.slug}/">${esc(P.example)}</a></p>
    <p class="wic-hint">${esc(P.keep)} <a href="#privacy">${esc(T.PRIVACY.h)}</a></p>
  </div>
  ${starter()}
  <div class="wic-app" id="wic-app" hidden role="region" aria-label="Your conversation"><ol class="wic-steps" id="wic-steps"></ol><div id="wic-panel"></div>
    <div class="wic-bar"><button type="button" class="wic-btn" id="wic-undo" hidden>${T.UI.undo}</button><button type="button" class="wic-btn" id="wic-share" aria-pressed="false">${T.UI.together}</button><button type="button" class="wic-btn" id="wic-clear">${T.UI.clear}</button></div>
    <p class="wic-sure" id="wic-sure" hidden>${T.UI.clearAsk} <button type="button" class="wic-btn" id="wic-yes">${T.UI.clearYes}</button> <button type="button" class="wic-btn" id="wic-no">${T.UI.clearNo}</button></p></div>
  <p class="wic-status" id="wic-status" role="status"></p><div class="wic-paper" id="wic-paper"></div>
  <section id="urgent" aria-labelledby="urgent-h"><h2 id="urgent-h">${esc(U.h)}</h2>${U.p.map(t => `<p>${esc(t)}</p>`).join("")}${stroke ? `<p>${esc(stroke.text)} <span class="wic-src">Source: ${ext(src(stroke).url, `${src(stroke).publisher}, ${src(stroke).title}`)}</span></p>` : ""}
    ${nums.length ? `<h3>${esc(U.nums)}</h3><p>${esc(U.numsNote)}</p><ul class="wic-num">${nums.map(n => `<li><b>${esc(n.c)}: <a href="tel:${n.n}">${n.n}</a></b> <span class="wic-src">Read in December 2026: ${ext(K.source(n.src).url, `${K.source(n.src).publisher}, ${K.source(n.src).title}`)}</span></li>`).join("")}</ul>` : ""}<p>${esc(U.none)}</p><p>${esc(U.safe)}</p></section>
  <section id="talk" aria-labelledby="talk-h"><h2 id="talk-h">${esc(Q.h)}</h2><p>${esc(Q.lede)}</p><p class="wic-big">“${esc(Q.open)}”</p><ul>${Q.rules.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
    <ol>${Q.steps.map(([a, b]) => `<li><b>${esc(a)}.</b> ${esc(b)}</li>`).join("")}</ol><h3>${esc(Q.by)}</h3>${R.CONCERNS.map(talkHtml).join("")}${R.DRY ? `<details class="wic-fold" id="season"><summary>${esc(T.DRY.h)}</summary><p>${esc(T.DRY.lede)}</p><p class="wic-big">“${esc(T.DRY.first)}”</p><ul>${T.DRY.rows.map(([a, b]) => `<li><b>${esc(a)}.</b> ${esc(b)}</li>`).join("")}</ul><p class="wic-big">“${esc(T.DRY.end)}”</p><p>${esc(T.DRY.note)}</p></details>` : ""}
    <p><a href="/print/${T.SHEETS.guide.slug}/">Print the conversation guide</a></p></section>
  <section id="examples" aria-labelledby="examples-h"><h2 id="examples-h">${esc(T.EX.h)}</h2><p>${esc(T.EX.lede)}</p>${STORIES.map(x => { const s = story(x); return `<details class="wic-fold" id="example-${x.id}"><summary>${esc(x.h)}</summary><p>${esc(x.say)}</p><div class="wic-two">${sideHtml(T.EX.first, s.a)}<div><h4>${T.EX.then}</h4><p>${esc(x.fix)}</p></div>${sideHtml(T.EX.after, s.b)}</div></details>`; }).join("")}</section>
  <section id="evidence" aria-labelledby="evidence-h"><h2 id="evidence-h">${esc(T.EV.h)}</h2><p>${esc(T.EV.lede)}</p><details class="wic-fold"><summary>Read the lines and their limits</summary><ul>${Object.values(ev).filter(l => !l.turns).map(evLi).join("")}</ul><h3>${esc(T.EV.turns)}</h3><ul>${Object.values(ev).filter(l => l.turns).map(evLi).join("")}</ul><p>${esc(T.EV.gaps)}</p></details></section>
  <section id="privacy" aria-labelledby="privacy-h"><h2 id="privacy-h">${esc(T.PRIVACY.h)}</h2><ul>${T.PRIVACY.lines.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
  <script type="application/json" id="wic-data">${data}</script>
</article>`;
}
function page({ page: pg, write }) {
  const slug = "what-is-changing";
  if (!on()) {   // only what this builder wrote goes; the scripts stay, unlinked
    fs.rmSync(path.join(ROOT, slug, "index.html"), { force: true }); fs.rmSync(path.join(ROOT, slug, "index.md"), { force: true });
    Object.values(T.SHEETS).forEach(s => fs.rmSync(path.join(ROOT, "print", s.slug), { recursive: true, force: true }));
    return console.log("what is changing for you: switched off in data/site/what-is-changing.json; the page and its sheets are not published");
  }
  const v = V(), head = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/what-is-changing/guide.css?v=${v}">`;
  write(slug, pg(slug, T.PAGE.title, T.PAGE.desc, body(), head));
  const held = K.LINES.filter(l => !G.found(l.src, l.terms)).map(l => l.key), hn = K.URGENT.filter(u => !G.found(u.src, u.terms)).map(u => u.c);
  console.log(`what is changing for you: ${R.CONCERNS.length} starting points, ${R.LINKS.length} possible connections, ${R.OPTIONS.length} things to try or raise, ${shown().length} evidence lines${held.length ? `; held: ${held.join(", ")}` : ""}${hn.length ? `; numbers held: ${hn.join(", ")}` : ""}`);
}
const invite = () => on() ? { href: T.URL, t: T.PAGE.title, p: "Start with something you’ve noticed, even if you’re unsure why." } : null;

// ---- the sheets ----
const row = (q, inner) => `<div style="break-inside:avoid;border-top:1px solid #C9CDD2;padding:3px 0"><b>${q}</b>${inner}</div>`, gap = h => `<div style="height:${h}px"></div>`;
const ticks = `<div>${T.UI.followL.map(l => "☐ " + esc(l)).join(" &nbsp; ")}</div>`;
function sheets() {
  if (!on()) return [];
  const W = T.UI, S = T.SHEETS, end = `<p>${esc(C.END)}</p>`;
  const blank = [["What I want to understand (one question)", 60], ["What has changed, and since when", 60], ["What helps already, and what it costs in money, time or rest", 48], ["What might connect these? What else could it be?", 56], ["One thing worth checking, and who could answer", 48], ["Next: I can try · For someone else to act on · We could raise this together", 56], ["Who will ask, and when to look again (a role is enough)", 34]].map(([q, h], i) => row(`${i + 1}. ${q}`, gap(h))).join("") + row(W.follow, ticks) + end;
  let s = story(STORIES[0]).state; s = C.verdict(R, s, "travel-study", "fits"); s = C.pick(R, s, "bus-time"); s = C.note(s, "who", "Her aunt, with two other parents"); s = C.note(s, "review", "After the school holiday");
  const example = `<p><b>Made up to show the sheet in use.</b></p>` + C.view(R, s).paper.map(p => row(esc(p.h), p.lines.map(l => `<div>${esc(l)}</div>`).join(""))).join("") + row(W.follow, ticks) + end;
  const guide = `<p><b>“${esc(T.TALK.open)}”</b></p><ul>${T.TALK.rules.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` + T.TALK.steps.map(([a, b], i) => row(`${i + 1}. ${esc(a)}`, ` ${esc(b)}`)).join("") + `<h2>${esc(T.TALK.by)}</h2>` + R.CONCERNS.map(c => { const t = talkFor(c); return row(esc(c.label), `<div>${esc([...t.qs.map(q => q.q), ...t.links.slice(0, 2).map(l => l.check[0]), t.links.length ? "" : c.ask].filter(Boolean).join(" "))}</div>`); }).join("") + (R.DRY ? row(esc(T.DRY.h), `<div>${esc([T.DRY.first, ...T.DRY.rows.map(r => r[1]), T.DRY.end].join(" "))}</div>`) : "") + `<p><b>${esc(T.URGENT.h)}.</b> ${esc(T.URGENT.p[0])} ${esc(T.URGENT.p[1])}</p>` + end;
  return [Object.assign({ body: blank, live: T.URL }, S.blank), Object.assign({ body: example, live: T.URL + "#examples" }, S.example), Object.assign({ body: guide, live: T.URL + "#talk", pages: 2 }, S.guide)];
}
function md(site) {
  if (!on()) return "";
  const ev = Object.values(evidence());
  return `## ${T.PAGE.title}\n\n${T.PAGE.lede}\n\nPage: ${site}${T.URL} · Blank sheet: ${site}/print/${T.SHEETS.blank.slug}/ · Conversation guide to read aloud: ${site}/print/${T.SHEETS.guide.slug}/\n\nA reader starts with something they have noticed and leaves with one question to ask. ${T.PRIVACY.lines[0]} The connections are possibilities written by people, not findings, scores or a diagnosis, and every one can be turned down.\n\n${R.CONCERNS.filter(c => c.qs.length).map(c => `- ${c.label}: ${talkFor(c).links.slice(0, 3).map(l => l.check[0]).join(" ") || c.ask}`).join("\n")}\n\n### ${T.EV.h}\n\n${ev.map(l => `- ${l.text} Studied in: ${l.place}. Keep in mind: ${l.limit} (${l.kind}, ${l.year}; ${l.publisher}: ${l.url})`).join("\n")}\n- ${T.EV.gaps}`;
}
module.exports = { on, page, sheets, md, invite, evidence, rules, places, sols, STORIES, story, play, urgentNums };
