// Common Shade: Phase 5.8, "Who protects people before, during and after a hot day?", read into pages already built.
// No new hub: each part goes where a reader already looks, between <!--uhr-*--> markers (a second run changes nothing).
//   plan/field-check/                       the shade tool (before summer)
//   plan/investment/warnings/               the timeline tool (before the hottest day)
//   paying-when-heat-strikes/insurance/tools/  the payout tool (after a loss)
//   paying-when-heat-strikes/insurance/     reinsurers and heat (six questions per group) and the SEWA policy years
//   paying-when-heat-strikes/               "Who carries the heat risk?" and Red Cross Red Crescent operations by country
//   fund/public-finance/                    the AMRUT 2.0 pilot, stage by stage
//   cities/delhi/                           Delhi's heat map, read claim by claim
// A line shows only when found() in tools/source-gate.js confirms its terms (batch 2026-12-urban-heat-risk); a row or
// cell resting on a held line drops out. Words: tools/urban-heat-risk-text.js. Lines: research/2026-12/urban-heat-risk/.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), G = require("./source-gate.js"), T = require("./urban-heat-risk-text.js");
const C = require("../research/2026-12/urban-heat-risk/claims.js"), CORE = require("../urban-heat-risk/uhr-core.js");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SITE = require("./site-origin.js").SITE;

// ---- the gate ----
const shown = k => { const l = C.line(k); if (!l) throw new Error(`urban heat risk: no line ${k}`); return G.found(l.src, l.terms); };
const lines = () => C.LINES.map(l => Object.assign({}, l, { shown: G.found(l.src, l.terms), source: C.source(l.src) }));
const allShown = ks => ks.every(shown);
const srcLink = id => { const s = C.source(id); return `<a href="${esc(s.read || s.url)}" target="_blank" rel="noopener">${esc(s.publisher)}, ${esc(s.title)}<span class="visually-hidden"> (opens in a new tab)</span></a>`; };
function lineHtml(k, opts) {
  const l = C.line(k); if (!shown(k)) return "";
  opts = opts || {};
  return `<li class="uhr-line"><p><span class="uhr-kind">${esc(C.KINDS[l.kind])}</span> ${esc(l.text)}</p>${l.limit ? `<p class="uhr-limit"><strong>What it does not show.</strong> ${esc(l.limit)}</p>` : ""}${l.contrary && !opts.noContrary ? `<p class="uhr-limit"><strong>Read beside it.</strong> ${esc(l.contrary)}</p>` : ""}<p class="uhr-src">Source: ${srcLink(l.src)}${l.locator && l.locator !== "not stated" ? `, ${esc(l.locator)}` : ""}.</p></li>`;
}
const list = ks => { const h = ks.map(k => lineHtml(k)).join(""); return h ? `<ul class="uhr-lines">${h}</ul>` : ""; };
const table = (label, cols, rows, id) => `<div class="uhr-wrap" role="region" aria-label="${esc(label)}" tabindex="0"><table class="uhr-tbl"${id ? ` id="${id}"` : ""}><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;

// ---- insertion ----
const between = (html, a, b, inner) => { const i = html.indexOf(a), j = html.indexOf(b); if (i < 0 || j < i) throw new Error(`urban heat risk: markers ${a} not found`); return html.slice(0, i + a.length) + inner + html.slice(j); };
function place(rel, name, anchor, inner, after) {
  const f = path.join(ROOT, rel); if (!fs.existsSync(f)) throw new Error(`urban heat risk: ${rel} not built`);
  let h = fs.readFileSync(f, "utf8"); const a = `<!--uhr-${name}-->`, b = `<!--/uhr-${name}-->`;
  if (!h.includes(a)) {
    let i = h.indexOf(anchor); if (i < 0) throw new Error(`urban heat risk: anchor for ${name} not found in ${rel}`);
    if (after) { i = h.indexOf(after, i); if (i < 0) throw new Error(`urban heat risk: anchor end for ${name} not found in ${rel}`); i += after.length; }
    h = h.slice(0, i) + a + b + "\n" + h.slice(i);
  }
  fs.writeFileSync(f, between(h, a, b, inner));
}
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const assets = v => `<link rel="stylesheet" href="/urban-heat-risk/uhr.css?v=${v}"><script src="/urban-heat-risk/uhr-core.js?v=${v}" defer></script><script src="/urban-heat-risk/uhr.js?v=${v}" defer></script>`;

// the passage, the same on all three tool pages, with this page's tool marked
function passage(here) {
  const P = T.PASSAGE;
  return `<div class="cs-note cs-note--example uhr-passage"><p class="cs-note__label">${esc(P.h)}</p><p>${esc(P.lede)}</p><ol class="uhr-steps">${P.steps.map(s => `<li${s.k === here ? ' aria-current="step"' : ""}><strong>${esc(s.when)}.</strong> ${esc(s.what)} ${s.k === here ? `<span class="uhr-here">(this page)</span>` : `<a href="${s.href}">${esc(s.tool)}</a>`}</li>`).join("")}</ol><p>${esc(P.note)}</p></div>`;
}
const rules = r => `<ul class="uhr-rules">${r.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
const syn = `<p class="cs-note__label hx-syn">Synthetic data: invented figures to show how the rules behave. Nothing is saved or sent; the figures stay on this page.</p>`;
const actions = (extra) => `<p class="hx-actions"><button type="button" class="hx-btn" data-run>Work it out</button>${extra || ""} <button type="button" class="hx-btn" data-print>Print</button> <button type="button" class="hx-btn" data-reset>Back to the example</button></p>`;

// ---- A. shade (plan/field-check) ----
function shadeResult(r) {
  const o = r.byKind.observed;
  if (r.status === "invalid") return `<p>Not worked out: ${esc(r.invalid.map(x => `interval ${x.interval}: ${x.problems.join(", ")}`).join("; "))}.</p>`;
  const parts = Object.values(r.byKind).map(k => `<p><strong>${esc(k.label)}:</strong> ${k.status === "ok" ? `${CORE.pct(k.coverage)} of person-time in shade (${k.numerator} of ${k.denominator} person-minutes)` : esc(k.reason)}${k.minutesMissing ? `; ${k.minutesMissing} minutes with a blank count left out` : ""}.</p>`);
  if (r.observation) parts.push(`<p><strong>Observation coverage:</strong> ${r.observation.counted} of ${r.observation.minutes} minutes in the window were counted (${CORE.pct(r.observation.share)}). This is how much of the window was watched, not how much was shaded.</p>`);
  return parts.join("") + (o ? "" : "");
}
function shadeSection() {
  const S = T.TOOLS.shade, E = CORE.EXAMPLES.shade, r = CORE.shade(E.intervals, { window: E.window });
  const row = (x, i) => `<tr data-row><td><input aria-label="Interval ${i + 1} starts" name="start" type="text" inputmode="numeric" value="${esc(x.start)}" placeholder="11:00"></td><td><input aria-label="Interval ${i + 1} ends" name="end" type="text" inputmode="numeric" value="${esc(x.end)}" placeholder="11:30"></td><td><input aria-label="Interval ${i + 1}: people counted" name="total" type="number" inputmode="numeric" min="0" step="1" value="${x.total}"></td><td><input aria-label="Interval ${i + 1}: people in shade" name="shaded" type="number" inputmode="numeric" min="0" step="1" value="${x.shaded}"></td><td><select aria-label="Interval ${i + 1}: kind" name="kind">${Object.entries(CORE.KIND).map(([k, v]) => `<option value="${k}"${k === x.kind ? " selected" : ""}>${v}</option>`).join("")}</select></td></tr>`;
  return `<section class="fc-sec uhr" id="${S.id}" aria-labelledby="${S.id}-h" data-uhr="shade"><h2 id="${S.id}-h">${esc(S.h)}</h2><p>${esc(S.lede)}</p>${passage("shade")}${rules(S.rules)}${syn}
<form class="uhr-form" novalidate><div class="uhr-wrap" role="region" aria-label="Intervals counted" tabindex="0"><table class="uhr-tbl uhr-in"><thead><tr><th scope="col">Starts</th><th scope="col">Ends</th><th scope="col">People counted</th><th scope="col">People in shade</th><th scope="col">Kind</th></tr></thead><tbody data-rows>${E.intervals.map(row).join("")}</tbody></table></div>
<div class="hx-form"><label class="hx-f"><span>Window starts (for observation coverage)</span><input name="wstart" type="text" inputmode="numeric" value="${E.window.start}"></label><label class="hx-f"><span>Window ends</span><input name="wend" type="text" inputmode="numeric" value="${E.window.end}"></label>${actions(` <button type="button" class="hx-btn" data-add>Add an interval</button>`)}</div></form>
<div class="hx-out" data-out aria-live="polite">${shadeResult(r)}<p>${esc(S.example)}</p></div>
<p><strong>Before and after.</strong> ${esc(S.plan)}</p><p><strong>Using it elsewhere.</strong> ${esc(S.transfer)}</p><p class="uhr-limit">${esc(S.limit)}</p></section>`;
}

// ---- B. payout (paying-when-heat-strikes/insurance/tools) ----
function paySection() {
  const S = T.TOOLS.pay, E = CORE.EXAMPLES.trigger, r = CORE.trigger(E);
  const vals = E.series.map(d => `${d.date} ${d.value == null ? "" : d.value}`).join("\n");
  const static_ = `<p><strong>Worked example:</strong> values 40, 41 and 40 against a rule of at or above 40 for 3 consecutive days: ${r.status === "triggered" ? `triggered on ${r.firstDate}` : r.status}. With payment ${E.delayDays} days later, the money arrives on ${r.payDate}, ${r.daysAfterLoss} days after the loss.</p>${r.cases.map(c => `<p>${esc(c.text)}</p>`).join("")}<p>Change one value to 39 and the rule fails; leave the middle day blank and the answer is indeterminate.</p>`;
  return `<section class="cty-s cs-card uhr" id="${S.id}" aria-labelledby="${S.id}-h" data-uhr="pay"><h2 id="${S.id}-h">${esc(S.h)}</h2><p>${esc(S.lede)}</p>${passage("pay")}${rules(S.rules)}${syn}
<form class="uhr-form" novalidate><div class="hx-form"><label class="hx-f"><span>Threshold</span><input name="threshold" type="number" inputmode="decimal" step="0.1" value="${E.threshold}"></label><label class="hx-f"><span>A day counts when it is</span><select name="inclusive"><option value="1" selected>at or above the threshold (inclusive)</option><option value="0">above the threshold (strict)</option></select></label><label class="hx-f"><span>Consecutive days needed</span><input name="days" type="number" inputmode="numeric" min="1" step="1" value="${E.days}"></label>
<label class="hx-f hx-f--wide uhr-span"><span>Daily values, one a line: date and value (leave the value blank for a missing day)</span><textarea name="series" rows="6" spellcheck="false">${esc(vals)}</textarea></label>
<label class="hx-f"><span>Date of the loss (YYYY-MM-DD; blank if none)</span><input name="lossDate" type="text" inputmode="numeric" value="${E.lossDate}"></label><label class="hx-f"><span>Loss amount (any currency, optional)</span><input name="lossAmount" type="number" inputmode="decimal" min="0"></label><label class="hx-f"><span>Payout amount if triggered (same currency, optional)</span><input name="payout" type="number" inputmode="decimal" min="0"></label><label class="hx-f"><span>Days from trigger to payment</span><input name="delayDays" type="number" inputmode="numeric" min="0" step="1" value="${E.delayDays}"></label><label class="hx-f"><span>Days within which money is needed (optional)</span><input name="needWithinDays" type="number" inputmode="numeric" min="0" step="1" value="${E.needWithinDays}"></label>${actions()}</div></form>
<div class="hx-out" data-out aria-live="polite">${static_}</div>
<p><strong>Four ways the payment and the loss part.</strong></p>${rules(S.cases)}<p><strong>Basis risk.</strong> ${esc(S.basis)} See <a href="/glossary/#basisrisk">basis risk</a> and <a href="/glossary/#trigger">trigger</a> in the glossary.</p><p class="uhr-limit">${esc(S.limit)}</p></section>`;
}

// ---- C. timeline (plan/investment/warnings) ----
const OFFS = ["+05:00", "+05:30", "+05:45", "+06:00", "+06:30", "+07:00", "+08:00"];
function timeSection() {
  const S = T.TOOLS.time, E = CORE.EXAMPLES.timeline, r = CORE.timeline(E), r6 = CORE.timeline(Object.assign({}, E, { delay: 6 }));
  const off = (name, v) => `<select name="${name}">${OFFS.map(o => `<option value="${o}"${o === v ? " selected" : ""}>UTC${o}</option>`).join("")}</select>`;
  const step = s => `<fieldset class="uhr-step" data-step="${s.id}"><legend>${esc(s.label)}</legend><label class="hx-f"><span>Hours</span><input name="hours" type="number" inputmode="decimal" min="0" step="0.5" value="${s.hours}"></label><label class="hx-f"><span>Who does it</span><input name="who" type="text" value="${esc(s.who)}"></label></fieldset>`;
  return `<section class="br-s uhr" id="${S.id}" aria-labelledby="${S.id}-h" data-uhr="time"><h2 id="${S.id}-h">${esc(S.h)}</h2><p>${esc(S.lede)}</p>${passage("time")}${rules(S.rules)}${syn}
<form class="uhr-form" novalidate><div class="hx-form"><label class="hx-f"><span>Forecast issued (local time)</span><input name="issue" type="datetime-local" value="${E.issue}"></label><label class="hx-f"><span>Time zone of the forecast</span>${off("issueOffset", E.issueOffset)}</label><label class="hx-f"><span>Heat expected (local time)</span><input name="onset" type="datetime-local" value="${E.onset}"></label><label class="hx-f"><span>Time zone of the place</span>${off("onsetOffset", E.onsetOffset)}</label></div>
<div class="uhr-steps-in">${E.steps.map(step).join("")}</div>
<div class="hx-form"><label class="hx-f uhr-check"><input name="parallel" type="checkbox"> <span>Release and the last step run at the same time</span></label><label class="hx-f"><span>Extra delay (hours)</span><input name="delay" type="number" inputmode="decimal" min="0" step="0.5" value="0"></label><label class="hx-f"><span>Who checks that delivery happened</span><input name="verify" type="text" value="${esc(E.verify)}"></label>${actions()}</div></form>
<div class="hx-out" data-out aria-live="polite"><p><strong>Worked example:</strong> ${r.available} hours available, ${r.needed} hours needed, a margin of ${CORE.fmtH(r.margin)}. With a 6-hour delay: ${r6.status === "late" ? `delivery comes ${CORE.fmtH(-r6.margin)} after the heat arrives` : CORE.fmtH(r6.margin)}.</p><p>${esc(S.example)}</p></div>
<p class="uhr-limit">${esc(S.limit)}</p></section>`;
}

// ---- reinsurers and SEWA (paying-when-heat-strikes/insurance) ----
function answer(a) {
  if (typeof a === "string") return a === T.NONE ? `<span class="uhr-none">${esc(a)}</span>` : esc(a);
  return shown(a.k) ? esc(a.t) : esc(T.NYE);
}
function rankingSection() {
  const R = T.RANKING, Y = T.YEARS;
  if (!allShown(R.keys)) return "";
  const rows = T.GROUPS.map(g => `<tr><th scope="row">${esc(g.name)}</th><td>${esc(g.list)}</td>${g.a.map(x => `<td>${answer(x)}</td>`).join("")}</tr>`);
  const yrs = Y.rows.filter(r => shown(r.k)).map(r => `<tr>${r.c.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`);
  return `<section class="cty-s uhr" id="${R.id}" aria-labelledby="${R.id}-h"><h2 id="${R.id}-h">${esc(R.h)}</h2><p>${esc(R.lede)}</p>${list(R.keys)}
${table("Six questions for each reinsurance group", ["Group", "AM Best list"].concat(T.QUESTIONS), rows)}<p class="uhr-limit">${esc(R.note)}</p>
${yrs.length ? `<h3 id="${Y.id}">${esc(Y.h)}</h3><p>${esc(Y.lede)}</p>${table("The SEWA heat cover by policy year", Y.cols, yrs)}${list(Y.keys)}<p class="uhr-limit">${esc(Y.note)}</p>` : ""}
<p class="uhr-src">Search the comparison of every mechanism in <a href="/paying-when-heat-strikes/#who-carries-heat-risk">Who carries the heat risk?</a>, or work through a trigger in <a href="/paying-when-heat-strikes/insurance/tools/#pay-when">Would the protection pay when the loss occurs?</a> To write down what one household received, use <a href="/paying-when-heat-strikes/#follow-the-payment">Follow the payment</a>.</p></section>`;
}

// ---- comparison and humanitarian (paying-when-heat-strikes) ----
const rowsShown = () => T.ROWS.filter(r => allShown(r.keys));
function compareSection() {
  const M = T.COMPARE, H = T.HUMANITARIAN, R = rowsShown();
  const tr = r => `<tr data-kind="${r.kind}"><th scope="row">${esc(r.what)}</th><td>${esc(T.KIND[r.kind])}</td><td>${esc(r.decides)}</td><td>${esc(r.pays)}</td><td>${esc(r.delivers)}</td><td>${esc(r.verifies)}</td><td>${esc(r.carrier)}</td><td>${esc(r.money)}</td><td>${esc(r.status)}</td></tr>`;
  const kinds = [...new Set(R.map(r => r.kind))];
  const co = T.COUNTRIES.map(c => {
    const ops = (T.OPS[c] || []).filter(o => allShown(o.keys));
    return `<li><strong>${esc(c)}.</strong> ${ops.length ? ops.map(o => `${esc(o.code)}, ${esc(o.kind)}: ${esc(o.status)}.`).join(" ") : esc(H.none)}</li>`;
  });
  const opLines = T.COUNTRIES.flatMap(c => (T.OPS[c] || []).filter(o => allShown(o.keys)).flatMap(o => o.keys));
  return `<section class="container rf-sec uhr" id="${M.id}" aria-labelledby="${M.id}-h" data-uhr="compare"><p class="eyebrow">Before, during and after</p><h2 class="hub-h" id="${M.id}-h">${esc(M.h)}</h2><p class="hub-p">${esc(M.lede)}</p>
<div class="hx-form uhr-filter" hidden data-filter><label class="hx-f"><span>${esc(M.search)}</span><input type="search" name="q" autocomplete="off"></label><label class="hx-f"><span>Kind of protection</span><select name="kind"><option value="">${esc(M.all)}</option>${kinds.map(k => `<option value="${k}">${esc(T.KIND[k])}</option>`).join("")}</select></label><p class="uhr-count" aria-live="polite" data-count></p></div>
${table("Who carries the heat risk", M.cols, R.map(tr), "uhr-compare")}<p class="uhr-empty" hidden data-empty>${esc(M.empty)}</p><p class="uhr-limit">${esc(M.note)}</p>
<p>Download the rows: <a href="/data/static/who-carries-heat-risk.csv" download>CSV</a> · <a href="/data/static/who-carries-heat-risk.json" download>JSON</a> (with the sources and what each row does not show).</p>
${allShown(H.keys) ? `<h3 id="${H.id}">${esc(H.h)}</h3><p>${esc(H.lede)}</p><ul class="uhr-co">${co.join("")}</ul>${list(H.keys.concat(opLines))}<p class="uhr-limit">${esc(H.note)} ${esc(H.others)}</p>` : ""}</section>`;
}

// ---- the pilot (fund/public-finance) ----
function pilotSection() {
  const P = T.PILOT; if (!shown("p-pilot")) return "";
  const cell = (city, st) => {
    if (P.found[st] && P.found[st].all && shown(P.found[st].all)) return `<td class="uhr-yes">Found (ministry release)</td>`;
    if (st === "Sanctioned" && P.reported[city] && shown(P.reported[city].line)) return `<td>${esc(P.reported[city].text)}</td>`;
    return `<td class="uhr-nf">${esc(T.NF)}</td>`;
  };
  const rows = P.cities.map(c => `<tr><th scope="row">${esc(c)}</th>${P.stages.map(s => cell(c, s)).join("")}</tr>`);
  return `<section class="br-s uhr" id="${P.id}" aria-labelledby="${P.id}-h"><h2 id="${P.id}-h">${esc(P.h)}</h2><p>${esc(P.lede)}</p>${table("The heat resilient cities pilot by stage", ["City"].concat(P.stages), rows)}<p class="uhr-limit">${esc(P.note)}</p>${list(P.keys)}</section>`;
}

// ---- Delhi (cities/delhi) ----
function delhiSection() {
  const D = T.DELHI; const items = list(D.keys); if (!items) return "";
  return `<section class="dz-sec uhr" id="${D.id}" data-dz="${esc(D.dz)}" aria-labelledby="${D.id}-h"><h2 id="${D.id}-h">${esc(D.h)}</h2><p>${esc(D.lede)}</p>${items}<p class="uhr-limit">${esc(D.note)} Terms: <a href="/glossary/#lst">land surface temperature</a>, <a href="/glossary/#airtemp">air temperature</a>, <a href="/glossary/#hotspot">recurrent hotspot</a>.</p><p>Count shade at your own market in <a href="/plan/field-check/#shade-time">Where does the shade fall when people need it?</a></p></section>`;
}

// ---- open data ----
function openData() {
  const L = lines().filter(l => l.shown);
  const used = new Set(L.map(l => l.src));
  const body = { _meta: { title: "Who carries the heat risk?", publisher: "Common Shade", licence: "CC BY 4.0 (Common Shade's own fields; quoted figures belong to their sources)", as_of: T.AS_OF, url: `${SITE}/paying-when-heat-strikes/#who-carries-heat-risk`, maintenance: T.OPEN.note, kinds: C.KINDS },
    sources: C.SOURCES.filter(s => used.has(s.id)).map(s => ({ id: s.id, publisher: s.publisher, title: s.title, date: s.date, kind: s.kind, url: s.read || s.url })),
    mechanisms: rowsShown().map(r => ({ what: r.what, kind: r.kind, kind_label: T.KIND[r.kind], decides: r.decides, pays: r.pays, delivers: r.delivers, verifies: r.verifies, risk_carrier: r.carrier, money_as_stated: r.money, furthest_step: r.status, lines: r.keys })),
    reinsurers: { edition: "AM Best, World's 50 Largest Reinsurers, 2026 (financial year 2025)", denominator: 50, named_in_open_sources: T.GROUPS.filter(g => g.list !== "Not in the open lists").length, questions: T.QUESTIONS,
      groups: T.GROUPS.map(g => ({ name: g.name, list: g.list, answers: g.a.map(x => typeof x === "string" ? x : (shown(x.k) ? x.t : T.NYE)) })) },
    humanitarian: T.COUNTRIES.map(c => ({ country: c, operations: (T.OPS[c] || []).filter(o => allShown(o.keys)).map(o => ({ code: o.code, kind: o.kind, status: o.status, lines: o.keys })), note: (T.OPS[c] || []).length ? "" : T.HUMANITARIAN.none })),
    pilot: { cities: T.PILOT.cities, stages: T.PILOT.stages, found: shown("p-pilot") ? { Named: "all 12 (ministry release, 20 July 2026)" } : {}, reported: shown("l-ludhiana") ? { Ludhiana: T.PILOT.reported.Ludhiana.text } : {}, other_cells: T.NF },
    lines: L.map(l => ({ key: l.key, stream: l.stream, entity: l.entity, statement: l.text, kind: l.kind, place: l.place, population: l.population, period: l.period, method: l.method, measure: l.measure, numerator: l.num, denominator: l.den, units: l.units, baseline: l.baseline, threshold: l.threshold, source: l.src, locator: l.locator, contrary: l.contrary, limitation: l.limit, destinations: l.dest })) };
  const dir = path.join(ROOT, "data", "static");
  fs.writeFileSync(path.join(dir, "who-carries-heat-risk.json"), JSON.stringify(body, null, 1) + "\n");
  const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const head = ["what", "kind", "decides", "pays", "delivers", "verifies", "risk_carrier", "money_as_stated", "furthest_step", "lines"];
  const csv = [head.join(",")].concat(body.mechanisms.map(m => head.map(h => q(h === "lines" ? m.lines.join(" ") : m[h])).join(","))).join("\n") + "\n";
  fs.writeFileSync(path.join(dir, "who-carries-heat-risk.csv"), csv);
  return body;
}

// ---- llms-full.txt ----
function md(site) {
  const P = T.PASSAGE, out = [`## ${P.h}`, "", P.lede, ""];
  P.steps.forEach(s => out.push(`- ${s.when}: ${s.what} Tool: [${s.tool}](${site}${s.href})`));
  out.push("", P.note, "");
  for (const k of ["shade", "time", "pay"]) { const S = T.TOOLS[k]; out.push(`### ${S.h}`, "", S.lede, ""); S.rules.forEach(r => out.push(`- ${r}`)); out.push("", S.limit, ""); }
  const L = lines().filter(l => l.shown), byKey = Object.fromEntries(L.map(l => [l.key, l]));
  const ls = ks => ks.filter(k => byKey[k]).map(k => `- (${C.KINDS[byKey[k].kind]}) ${byKey[k].text} Not shown: ${byKey[k].limit || "see the source"} Source: ${byKey[k].source.publisher}, ${byKey[k].source.title} (${byKey[k].source.read || byKey[k].source.url}).`);
  out.push(`### ${T.DELHI.h}`, "", T.DELHI.lede, "", ...ls(T.DELHI.keys), "", T.DELHI.note, "");
  out.push(`### ${T.PILOT.h}`, "", T.PILOT.lede, "", `- Named: all 12 cities (${T.PILOT.cities.join(", ")}).`, `- Ludhiana: ${T.PILOT.reported.Ludhiana.text}.`, `- Every other stage, for every city: ${T.NF}.`, "", T.PILOT.note, "");
  out.push(`### ${T.RANKING.h}`, "", T.RANKING.lede, "", ...ls(T.RANKING.keys), "");
  T.GROUPS.forEach(g => out.push(`- ${g.name} (${g.list}): ` + T.QUESTIONS.map((q, i) => { const a = g.a[i]; return `${q} ${typeof a === "string" ? a : (shown(a.k) ? a.t : T.NYE)}`; }).join(" ")));
  out.push("", T.RANKING.note, "", `### ${T.YEARS.h}`, "", T.YEARS.lede, "");
  T.YEARS.rows.filter(r => shown(r.k)).forEach(r => out.push(`- ${r.c.map((c, i) => `${T.YEARS.cols[i]}: ${c}`).join("; ")}.`));
  out.push("", T.YEARS.note, "", `### ${T.COMPARE.h}`, "", T.COMPARE.lede, "");
  rowsShown().forEach(r => out.push(`- ${r.what} (${T.KIND[r.kind]}): decides ${r.decides}; pays ${r.pays}; delivers ${r.delivers}; checks ${r.verifies}; risk carrier ${r.carrier}; money ${r.money}; furthest step ${r.status}.`));
  out.push("", T.COMPARE.note, "", `### ${T.HUMANITARIAN.h}`, "", T.HUMANITARIAN.lede, "");
  T.COUNTRIES.forEach(c => { const ops = (T.OPS[c] || []).filter(o => allShown(o.keys)); out.push(`- ${c}: ${ops.length ? ops.map(o => `${o.code}, ${o.kind}: ${o.status}.`).join(" ") : T.HUMANITARIAN.none}`); });
  out.push("", T.HUMANITARIAN.note, " " + T.HUMANITARIAN.others, "", `Open data: ${site}/data/static/who-carries-heat-risk.json and .csv`, "");
  return out.join("\n");
}

function build() {
  const v = V();
  place("plan/field-check/index.html", "shade", '<section class="fc-sec" id="after"', assets(v) + shadeSection());
  place("plan/investment/warnings/index.html", "time", '<section class="br-s" aria-labelledby="hia-w-4"', assets(v) + timeSection());
  place("paying-when-heat-strikes/insurance/tools/index.html", "pay", '<section class="cty-s cs-card" id="basis"', assets(v) + paySection());
  place("paying-when-heat-strikes/insurance/index.html", "rank", '<section class="cty-s" id="landscape"', `<link rel="stylesheet" href="/urban-heat-risk/uhr.css?v=${v}">` + rankingSection(), "</section>");
  place("paying-when-heat-strikes/index.html", "compare", '<section class="container rf-sec" id="countries"', assets(v) + compareSection());
  place("fund/public-finance/index.html", "pilot", '<section class="br-s" id="procurement"', `<link rel="stylesheet" href="/urban-heat-risk/uhr.css?v=${v}">` + pilotSection());
  place("cities/delhi/index.html", "delhi", '<section class="dz-sec" id="cycles"', `<link rel="stylesheet" href="/urban-heat-risk/uhr.css?v=${v}">` + delhiSection());
  const d = openData();
  const held = lines().filter(l => !l.shown).map(l => l.key);
  console.log(`urban heat risk: ${lines().length - held.length} of ${lines().length} lines shown, ${d.mechanisms.length} mechanisms${held.length ? `; held until their terms are found: ${held.join(", ")}` : ""}`);
}
module.exports = { build, md, lines, shown, rowsShown, openData, shadeSection, paySection, timeSection };
if (require.main === module) build();
