// Common Shade: "Will it work here?" (/plan/will-it-work-here/) and its two printed sheets. Words, checks and made-up
// examples: will-it-work-text.js. Rules: plan/will-it-work-here/core.js, whose one function view() feeds the page, the
// comparison, the note, the copy and the print. Evidence lines: research/2026-12/will-it-work/claims.js (and, as
// "rain:<key>", research/2026-12/rains-fail/claims.js), shown only while found() confirms their words. A line never sets
// an answer. When an official source is held, its check stays as a planning question and claims nothing official.
//   on()  the switch, data/site/will-it-work-here.json   problems()  what is wrong with the words, said so it can be fixed
//   page()  build-pages.js   sheets()  build-print.js   md()  llms-full.txt
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), T = require("./will-it-work-text.js"), C = require("../plan/will-it-work-here/core.js"), K = require("../research/2026-12/will-it-work/claims.js"), R = require("../research/2026-12/rains-fail/claims.js"), G = require("./source-gate.js"), ND = require("./nav-data.js");
const ID = "will-it-work-here", DIR = "plan/" + ID;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const on = () => ND.on(ID), low = s => s.charAt(0).toLowerCase() + s.slice(1), U = T.UI;
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const from = k => k.startsWith("rain:") ? [R, k.slice(5)] : [K, k], line = k => { const [M, x] = from(k); return M.line(x); };
const src = k => { const [M] = from(k), l = line(k); return M.source(l.src) || G.get(l.src); }, ok = k => { const l = line(k); return !!l && G.found(l.src, l.terms); };
const anchor = k => "ev-" + k.replace(":", "-");
const options = (gate = ok) => T.OPTIONS.map(o => Object.assign({}, o, { checks: o.checks.map(c => C.settle(c, gate)) }));
const OPT = { tank: "tank", fodder: "fodder", process: "food", solar: "solar" };

function problems(X = T) {
  const out = [], ids = new Set();
  X.OPTIONS.forEach(o => {
    if (ids.has(o.id)) out.push(`two options are called ${o.id}`); ids.add(o.id);
    if (Object.keys(o.alts).join() !== "less,wait") out.push(`${o.id} needs a cheaper step ("less") and a reason to wait ("wait")`);
    if (!o.checks[0].core) out.push(`${o.id}: the first question must be one the option can't work without`);
    ["safety|permission", "left out", "harm"].forEach(g => { if (!o.checks.some(c => c.gate && new RegExp(g).test(c.gate))) out.push(`${o.id} has no "${g}" check`); });
    ["keep", "second"].forEach(k => { if (o.checks.filter(c => c[k]).length !== 1) out.push(`${o.id} needs exactly one "${k}" check`); });
    const seen = new Set(); o.checks.forEach(c => { if (seen.has(c.id)) out.push(`${o.id}: two checks called ${c.id}`); seen.add(c.id); ["q", "ok", "no", "need", "who"].forEach(k => { if (!c[k]) out.push(`${o.id}/${c.id} has no "${k}"`); }); (c.ev || []).forEach(k => { if (!line(k)) out.push(`${o.id}/${c.id}: no evidence line called "${k}"`); }); if (c.rule && !(c.ev || []).includes(c.rule)) out.push(`${o.id}/${c.id}: its rule "${c.rule}" isn't among its evidence`); if (c.rule && line(c.rule) && line(c.rule).side !== "rule") out.push(`${o.id}/${c.id}: "${c.rule}" isn't an official rule`); });
    ["self", "less", "wait"].forEach(k => X.ROWS.forEach(([r]) => { if (!o.cmp[k] || !o.cmp[k][r]) out.push(`${o.id}: the comparison has no "${r}" for "${k}"`); }));
    Object.keys(o.ex).forEach(k => { if (!seen.has(k)) out.push(`${o.id}: the example answers "${k}", which isn't a check`); });
    o.sol.forEach(([id]) => { if (!fs.existsSync(path.join(ROOT, "solutions", id, "index.html"))) out.push(`${o.id} links a solution the library doesn't publish (${id})`); });
  });
  const reads = new Set(X.VILLAGE.reads.map(r => r.id)), saw = new Set(X.VILLAGE.saw.map(r => r.id));
  X.VILLAGE.reads.forEach(r => { if (!saw.has(r.from)) out.push(`reading ${r.id} rests on ${r.from}, which nobody saw`); if (!r.ask) out.push(`reading ${r.id} has no question to ask instead`); });
  X.VILLAGE.then.forEach(t => t.on.forEach(o => { if (!reads.has(o)) out.push(`plan ${t.id} rests on ${o}, which isn't a reading`); }));
  if (X.OTHER.rows.length !== 14) out.push("the list of other kinds of help has fourteen rows");
  X.OTHER.rows.forEach(r => { r[4].forEach(k => { if (!line(k)) out.push(`"${r[0]}": no evidence line called "${k}"`); }); if (r[3] && r[3][0].startsWith("/solutions/") && !fs.existsSync(path.join(ROOT, r[3][0], "index.html"))) out.push(`"${r[0]}" links ${r[3][0]}, which isn't published`); });
  return out;
}
function load() { const p = problems(); if (p.length) throw new Error("will it work here: " + p.join("; ") + ". Fix tools/will-it-work-text.js"); return options(); }

// ---- pieces ----
// a finding the drought guide already shows in full is linked there, one copy each; with the guide switched off it is shown here
const GUIDE = { "": ["hydro", "social", "later", "lag", "milk"], "making-a-living/": ["care", "ntfp", "advance", "korchi", "fra", "tendu", "migrate", "planned"], "maharashtra/": ["crida"] };
const guide = k => { const at = k.startsWith("rain:") && Object.keys(GUIDE).find(p => GUIDE[p].includes(k.slice(5))), u = "/when-the-rains-fail/" + (at || ""); return typeof at === "string" && ND.shows(u) ? `${u}#ev-${k.slice(5)}` : ""; };
let placed = new Set();   // findings already shown in full on the page being written
// a plan's own findings are listed under it, so a question there only points to them; any other is shown in full, with its limit, where it first comes up
const cite = ev => ev.map(k => own(k) || placed.has(k) || guide(k) ? `<p class="wtr-ev">${esc(line(k).text)} <a href="${guide(k) || "#" + anchor(k)}">Source and limit</a></p>` : (placed.add(k), evs([k]))).join("");
const evItem = k => { const l = line(k), s = src(k); return `<li id="${anchor(k)}">${esc(l.text)} <span class="wtr-src">About: ${esc(l.place)}. What it can’t show: ${esc(l.limit)} ${esc(s.kind || "Report")}, ${s.year}. ${ext(s.read || s.url, `${s.publisher}, ${s.title}`)}</span></li>`; };
const evs = keys => `<ul class="wtr-evs">${keys.map(evItem).join("")}</ul>`;
const sec = (id, h, inner, lede, cls = "") => `<section id="${id}"${cls ? ` class="${cls}"` : ""} aria-labelledby="${id}-h"><h2 id="${id}-h">${esc(h)}</h2>${lede ? `<p>${esc(lede)}</p>` : ""}${inner}</section>`;
const tag = c => (c.gate ? U.settleT : c.second ? U.secondT : c.core ? U.coreT : U.riskT) + (c.gate ? { safety: ": safety", permission: ": permission", "left out": ": who’s left out", harm: ": who’s harmed" }[c.gate] : "") + ". " + (c.again ? U.again : c.rule ? U.rule + "." : U.plan + ".");
const check = (o, c) => `<li id="${o.id}-${c.id}" data-wq="${c.id}"${c.second ? ' data-second=""' : ""}><h4>${esc(c.q)}</h4><p class="wtr-src">${esc(tag(c))}</p><div data-ctl></div><details class="wtr-fold"><summary>What would show it<span class="visually-hidden">: ${esc(c.q)}</span></summary><p data-t="need">${esc(c.need)}</p><p><b>Who could say:</b> <span data-t="who">${esc(low(c.who))}</span>.</p><p><b>${esc(U.okH)}:</b> ${esc(low(c.ok))}</p><p><b>${esc(U.noH)}:</b> <span data-t="no">${esc(c.no)}</span></p>${cite(c.ev)}</details></li>`;
const compare = o => `<div class="wtr-scroll" role="region" aria-label="${esc(o.name)}: ${esc(low(U.cmpH))}" tabindex="0"><table><thead><tr><th scope="col">Question</th><th scope="col">${esc(o.name)}</th><th scope="col">${esc(o.alts.less)}</th><th scope="col">${esc(o.alts.wait)}</th></tr></thead><tbody>${T.ROWS.map(([k, h]) => `<tr><th scope="row">${esc(h)}</th>${["self", "less", "wait"].map(a => `<td>${esc(o.cmp[a][k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ledger = () => { const L = T.LEDGER; return `<div class="wiw-led"><h3 id="count">${esc(L.h)}</h3><p>${esc(L.lede)}</p><form class="wtr-js" id="wiw-led" autocomplete="off" hidden><div class="wtr-ctl"><label>${esc(L.unit)} <input type="text" name="unit" maxlength="20" value="quintals"></label><label>${esc(L.from)} <input type="date" name="from"></label><label>${esc(L.to)} <input type="date" name="to"></label>${L.f.map(([k, t]) => `<label>${esc(t)} <input type="text" inputmode="decimal" name="${k}" maxlength="12"></label>`).join("")}</div><p class="wtr-status" id="wiw-led-st" role="status"></p></form><p class="wtr-src">${esc(L.ex)} ${esc(L.note)}</p></div>`; };
const option = o => sec(o.id, o.name, `<div class="wiw-now" data-now></div>
    <ol class="wiw-checks">${o.checks.map(c => check(o, c)).join("")}</ol>
    ${o.id === "fodder" ? ledger() : ""}
    <h3>${esc(U.cmpH)}</h3>${compare(o)}
    <p>In the solutions library: ${o.sol.map(([id, t]) => `<a href="/solutions/${id}/">${esc(t)}</a>`).join(" · ")}</p>
    ${optEvidence(o)}`, o.say, "wiw-opt");
const village = () => { const X = T.VILLAGE; return sec("disagree", X.h, `<h3>${esc(X.sawH)}</h3><ul>${X.saw.map(s => `<li data-saw="${s.id}">${esc(s.t)}</li>`).join("")}</ul>
    <h3>${esc(X.readH)}</h3><ul class="wtr-deps">${X.reads.map(r => `<li data-read="${r.id}"><p><b>${esc(r.t)}</b> ${esc(r.by)}</p><p class="wtr-js" hidden><button type="button" class="wtr-chip" aria-pressed="false">${esc(X.off)}<span class="visually-hidden">: ${esc(r.t)}</span></button></p><p data-ask><b>${esc(X.askH)}:</b> ${esc(r.ask)}</p></li>`).join("")}</ul>
    <h3>${esc(X.thenH)}</h3><ul id="wiw-then">${X.then.map(t => `<li data-then="${t.id}">${esc(t.t)}</li>`).join("")}</ul><p id="wiw-none" hidden>${esc(X.none)}</p>`, X.lede); };
const fair = () => { const F = T.FAIR; return sec("fair", F.h, `<ol class="wtr-steps">${F.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol><p><b>${esc(F.notH)}.</b> ${esc(F.not)}</p><details class="wtr-fold"><summary>${esc(F.specH)}</summary><p>${esc(F.spec)}</p><dl>${F.specRows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></details><p><a href="/print/${T.SHEETS.fair.slug}/">Print the community review</a></p>`, F.lede); };
const other = () => { const O = T.OTHER; return sec("other", O.h, `<ol class="wtr-steps">${O.rows.map(([h, q, s, to, ev]) => `<li><h3>${esc(h)}</h3><p><b>${esc(O.ask)}:</b> ${esc(q)}</p><p><b>${esc(O.small)}:</b> ${esc(s)}</p>${to ? `<p><a href="${to[0]}">${esc(to[1])}</a></p>` : ""}${cite(ev.filter(ok))}</li>`).join("")}</ol>`, O.lede); };
// each plan carries its own findings, once, so a study and its limit are read beside the questions they bear on
const own = k => !k.startsWith("rain:") && OPT[line(k).opt], keysOf = (id, side) => K.LINES.map(l => l.key).filter(k => ok(k) && own(k) === id && (!side || line(k).side === side));
const optEvidence = o => { const grp = (h, side) => { const keys = keysOf(o.id, side); return keys.length ? `<h4>${esc(h)}</h4>${evs(keys)}` : ""; };
  return keysOf(o.id).length ? `<details class="wtr-fold"><summary>${esc(U.evH)}<span class="visually-hidden">: ${esc(o.name)}</span></summary><p>${esc(U.evP)}</p>${grp(U.evHelp, "help")}${grp(U.evLimit, "limit")}${grp(U.evRule, "rule")}</details>` : ""; };
function evidence() {
  const rest = K.LINES.map(l => l.key).filter(k => !own(k) && ok(k) && !placed.has(k));
  return rest.length ? sec("evidence", U.evOther, evs(rest)) : "";
}
function body(O, v) {
  placed = new Set();
  const P = T.PAGE, rain = ND.shows("/when-the-rains-fail/"), D = {
    ui: { st: U.st, note: U.note, naNote: U.naNote, on: U.on, why: U.why, changeH: U.changeH, changeNone: U.changeNone, changeTo: U.changeTo, changeGo: U.changeGo, undo: U.undo, copied: U.copied, copyNo: U.copyNo, exOn: U.exOn, noteH: U.noteH, off: T.VILLAGE.off, back: T.VILLAGE.back },
    note: T.NOTE, led: { left: T.LEDGER.left, short: T.LEDGER.short, enough: T.LEDGER.enough, blank: T.LEDGER.blank, number: T.LEDGER.number, dates: T.LEDGER.dates, over: T.LEDGER.over }, village: { saw: T.VILLAGE.saw.map(s => s.id), reads: T.VILLAGE.reads.map(r => ({ id: r.id })), then: T.VILLAGE.then.map(t => ({ id: t.id, on: t.on })) },
    options: O.map(o => ({ id: o.id, name: o.name, alts: o.alts, ex: o.ex, checks: o.checks.map(c => ({ id: c.id, gate: c.gate, core: c.core, to: c.to, fresh: c.fresh, keep: c.keep, second: c.second })) })) };
  return `<article class="container br wtr wiw" id="wiw">
  <header class="cs-opening"><p class="cs-eyebrow"><a href="/act/">Act</a> · ${rain ? `<a href="/when-the-rains-fail/">When the rains fail</a>` : "Before you build or buy"}</p><h1>${esc(P.title)}</h1><p class="cs-lede">${esc(P.lede)}</p></header>
  <p>${esc(P.not)}</p>
  ${sec("start", P.taskH, `<ul class="wtr-steps">${P.tasks.map(t => `<li><h3>${esc(t.t)}</h3><p>${esc(t.p)}</p><p><a href="${t.to}">${esc(t.l)}</a></p></li>`).join("")}</ul>`)}
  <div id="wiw-tool" class="wtr-js" hidden><p id="wiw-pl"><b>${esc(U.pick)}</b></p><p class="wiw-pick" role="group" aria-labelledby="wiw-pl">${O.map(o => `<button type="button" class="wtr-chip" data-o="${o.id}" aria-pressed="false">${esc(o.short)}</button>`).join("")}</p><p class="wtr-src">${esc(P.priv)}</p>
    <p class="wtr-said"><label><input type="checkbox" id="wiw-2" autocomplete="off"><span>${esc(U.second)}</span></label><label><input type="checkbox" id="wiw-away" autocomplete="off"><span>${esc(U.away)}</span></label></p>
    <p class="wtr-go"><button type="button" class="wtr-btn" id="wiw-ex">${esc(U.example)}</button><button type="button" class="wtr-btn" id="wiw-clear">${esc(U.clear)}</button></p><p class="wtr-status" id="wiw-st" role="status"></p></div>
  ${O.map(option).join("\n  ")}
  <section id="wiw-note" class="wiw-note" aria-labelledby="wiw-note-h" hidden><h2 id="wiw-note-h">${esc(U.noteH)}</h2><div id="wiw-note-b"></div><p class="wtr-go"><button type="button" class="wtr-btn wtr-btn--go" id="wiw-print">${esc(U.print)}</button><button type="button" class="wtr-btn" id="wiw-copy">${esc(U.copy)}</button></p><p class="wtr-status" id="wiw-copy-st" role="status"></p></section>
  <p><a href="/print/${T.SHEETS.blank.slug}/">Print a blank sheet</a> to fill in by hand.</p>
  ${village()}
  ${fair()}
  ${other()}
  ${sec("limits", T.LIMIT.h, `<ul>${T.LIMIT.p.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`)}
  ${evidence()}
  <script type="application/json" id="wiw-data">${JSON.stringify(D).replace(/</g, "\\u003c")}</script>
</article><script src="/${DIR}/core.js?v=${v}" defer></script><script src="/${DIR}/tool.js?v=${v}" defer></script>`;
}
function page({ page: pg, write }) {
  if (!on()) { ["index.html", "index.md"].forEach(f => fs.rmSync(path.join(ROOT, DIR, f), { force: true })); Object.values(T.SHEETS).forEach(s => fs.rmSync(path.join(ROOT, "print", s.slug), { recursive: true, force: true })); return console.log(`will it work here: switched off in data/site/${ID}.json; its page and sheets are not published`); }
  const O = load(), v = V();
  write(DIR, pg(DIR, T.PAGE.title, T.PAGE.desc, body(O, v), `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/when-the-rains-fail/guide.css?v=${v}"><link rel="stylesheet" href="/${DIR}/tool.css?v=${v}">`));
  const held = K.LINES.filter(l => !ok(l.key)).map(l => l.key);
  console.log(`will it work here: ${O.length} options, ${O.reduce((n, o) => n + o.checks.length, 0)} checks, ${K.LINES.length - held.length} evidence lines${held.length ? `; held: ${held.join(", ")}` : ""}`);
}

// ---- the sheets ----
const row = (q, h, sub) => `<div style="break-inside:avoid;border-top:1px solid #C9CDD2;padding:3px 0"><b>${esc(q)}</b>${sub ? ` ${esc(sub)}` : ""}<div style="height:${h}px"></div></div>`, box = t => `<span style="display:inline-block;margin-right:3mm">☐ ${esc(t)}</span>`;
const said = (h, t) => `<div style="border:1px solid #C9CDD2;border-radius:4px;padding:6px 8px;margin:0 0 6px;break-inside:avoid"><b>${esc(h)}.</b> ${esc(t)}</div>`;
function sheets() {
  if (!on()) return [];
  const states = ["documented", "constraint", "disputed", "unknown", "na"].map(k => box(U.st[k])).join(" "), S = T.SHEETS, W = T.REVIEW;
  const Q = [["Without this it can’t work. What’s the one thing it depends on?", 24, true], ["Is it safe? Who qualified has looked, and when?", 20, true], ["Who has to say yes, and have they said it in writing?", 20, true], ["Who might be left out? Were they asked in their own place?", 24, true], ["Who could be worse off?", 20, true], ["Who looks after it each year, and who pays?", 20, true], ["What would be left after a second dry year?", 20, true], ["Is there something cheaper to try first?", 20], ["Where do people disagree? Write both.", 26], ["What one answer would change our minds? Who could find out?", 24], ["How will people in every hamlet know it helped?", 18]];
  const blank = `<p>${esc(T.NOTE.not)} No names, please.</p>` + row("The idea, and what it’s meant to make easier", 22) + Q.map(([q, h, st]) => `<div style="break-inside:avoid;border-top:1px solid #C9CDD2;padding:3px 0"><b>${esc(q)}</b>${st ? `<div style="font-size:.86em">${states}</div>` : ""}<div style="height:${h}px"></div></div>`).join("") + `<p>${box("Look closer")}${box("Try the cheaper step")}${box("Ask for advice")}${box("Wait")}${box("Don’t do it")} We look again on: ____________</p>`;
  const review = said(W.startH, W.start) + W.rows.map(([q, h]) => row(q, h)).join("") + said(W.endH, W.end) + `<p>${esc(W.foot)}</p>`;
  return [Object.assign({ body: blank, live: T.URL, kind: T.PAGE.title }, S.blank), Object.assign({ body: review, live: T.URL + "#fair", kind: T.PAGE.title }, S.fair)];
}
function md(site) {
  if (!on()) return "";
  const O = options(), li = k => { const l = line(k), s = src(k); return `- ${l.text} About: ${l.place}. Limit: ${l.limit} (${s.publisher}, ${s.year}: ${s.url})`; };
  return `## ${T.PAGE.title}\n\n${T.PAGE.lede} ${T.PAGE.not}\n\nPage: ${site}${T.URL}\nSheets: ${Object.values(T.SHEETS).map(s => `${site}/print/${s.slug}/`).join(" · ")}\n\nThe village and its answers are made up. The page scores nothing. Anything about safety, permission, who is left out or who is harmed is settled first, and not knowing is never read as no.\n\n${O.map(o => `### ${o.name}\n\n${o.say} Cheaper step: ${low(o.alts.less)}. Or: ${low(o.alts.wait)}.\n\n${o.checks.map(c => `- ${c.q} (${tag(c)}) If there’s a problem: ${c.no}`).join("\n")}`).join("\n\n")}\n\n### ${T.FAIR.h}\n\n${T.FAIR.steps.map(([h, p]) => `- ${h}: ${p}`).join("\n")}\n\n${T.FAIR.not}\n\n### ${T.OTHER.h}\n\n${T.OTHER.rows.map(r => `- ${r[0]}: ${r[1]} ${T.OTHER.small}: ${low(r[2])}`).join("\n")}\n\n### ${U.evH}\n\n${K.LINES.map(l => l.key).filter(ok).map(li).join("\n")}\n\n### ${T.LIMIT.h}\n\n${T.LIMIT.p.map(p => `- ${p}`).join("\n")}\n`;
}
// "What happened elsewhere" beside five solution records (words: BESIDE). Not part of the record: no label, count or evidence of its own.
const MARK = /<!--wiw-ctx-->[\s\S]*?<!--\/wiw-ctx-->/g;
function context() {
  let n = 0;
  for (const [id, [q, keys]] of Object.entries(T.BESIDE.on)) {
    const f = path.join(ROOT, "solutions", id, "index.html"); if (!fs.existsSync(f)) throw new Error(`will it work here: BESIDE names ${id}, which the library doesn't publish`);
    const h = fs.readFileSync(f, "utf8").replace(MARK, ""), good = keys.filter(ok), at = h.indexOf("<!--/card-->");
    if (at < 0) throw new Error(`will it work here: no card on ${id}`);
    const block = on() && good.length ? `<!--wiw-ctx--><section class="cs-note cs-note--watch" id="elsewhere" aria-labelledby="elsewhere-h"><h2 class="cs-note__label" id="elsewhere-h">${esc(T.BESIDE.h)}</h2><p><b>${esc(q)}</b></p><ul>${good.map(k => { const l = line(k), s = src(k); return `<li>${esc(l.text)} About: ${esc(l.place)}. ${esc(l.limit)} ${ext(s.read || s.url, `${s.publisher}, ${s.year}`)}</li>`; }).join("")}</ul><p>${esc(T.BESIDE.lede)} <a href="${T.URL}">Will it work here?</a></p></section><!--/wiw-ctx-->` : "";
    fs.writeFileSync(f, h.slice(0, at + 12) + block + h.slice(at + 12)); if (block) n++;
  }
  if (n) console.log(`will it work here: findings beside ${n} solution pages`);
}
module.exports = { context, on, problems, options, load, page, sheets, md, ok, line, ID, DIR, body };
