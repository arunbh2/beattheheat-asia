// Common Shade: seven printable heat checks, each on the page where its question comes up, between <!--hc-<id>--> markers
// (a second run changes nothing). Words: tools/heat-checks-text.js. Rules: heat-checks/checks-core.js. Page script:
// heat-checks/checks.js. Styles: urban-heat-risk/uhr.css, plus heat-checks/checks.css.
//   plan/investment/compare/          when the electricity fails, and six measures side by side
//   plan/investment/warnings/         a warning, link by link
//   rest-without-losing-income/       a break without losing pay
//   plan/field-check/                 waiting in the sun, and sites compared on one sheet
//   understand/food-and-agriculture/  one decision through one hot season
//   paying-when-heat-strikes/         follow the payment, and five questions before anyone signs
//   fund/public-finance/              a budget traced to heat, and where four public trails end
// Evidence lines (research/2026-12/phase-63/claims.js) and table rows show only when found() confirms their terms.
// Each check also has a blank sheet at /print/<slug>/ (sheets(), read by tools/build-print.js).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), G = require("./source-gate.js"), T = require("./heat-checks-text.js"), CORE = require("../heat-checks/checks-core.js");
const C = require("../research/2026-12/phase-63/claims.js"), IH = require("./institutional-heat-text.js");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- the gate ----
const shown = k => { const l = C.line(k); if (!l) throw new Error(`heat checks: no line ${k}`); return G.found(l.src, l.terms); };
const linesOf = c => c.lines.filter(shown).map(k => C.line(k));
const source = id => { const s = C.source(id); if (s) return s; const d = Object.values(IH.DOCS).find(x => x.id === id); if (!d) throw new Error(`heat checks: no source ${id}`); return d; };
const srcLink = (id, short) => { const s = source(id); return `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(short ? s.publisher : `${s.publisher}, ${s.title}`)}${s.year ? ` (${s.year})` : ""}<span class="visually-hidden"> (opens in a new tab)</span></a>`; };
const measures = () => T.MEASURES.rows.map(r => Object.assign({}, r, { shown: shown(r.ev), src: C.line(r.ev).src }));
const evals = () => T.EVALS.rows.map(r => Object.assign({}, r, { shown: shown(r.ev), src: C.line(r.ev).src }));
const trail = () => T.TRAIL.rows.map(r => Object.assign({}, r, { shown: r.rests.every(([s, t]) => G.found(s, t)) }));

// ---- the form ----
const control = (f, v, label) => {
  const a = label ? ` aria-label="${esc(label)}"` : "";
  if (f.type === "select") return `<select name="${f.name}"${a}>${f.opts.map(([k, t]) => `<option value="${k}"${(v == null ? "" : String(v)) === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  return `<input name="${f.name}" type="text"${f.type === "number" ? ' inputmode="decimal"' : f.type === "time" ? ' inputmode="numeric" placeholder="13:30"' : ""}${a} maxlength="200" value="${esc(v)}">`;
};
const field = (f, v) => `<label class="hx-f${f.wide ? " uhr-span" : ""}"${f.only ? ` data-only="${f.only}"` : ""}><span>${esc(f.label)}</span>${control(f, v)}</label>`;
const table = (label, cols, rows, cls) => `<div class="uhr-wrap" role="region" aria-label="${esc(label)}" tabindex="0"><table class="uhr-tbl${cls || ""}"><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
function form(c) {
  const E = c.example, L = T.LABELS;
  const top = c.top ? `<div class="hx-form" data-top>${c.top.map(f => field(f, E[f.name])).join("")}</div>` : "";
  const steps = c.steps ? `<div class="uhr-steps-in">${c.steps.map((s, i) => `<fieldset class="uhr-step" data-step="${s.id}" data-name="${esc(s.name)}"${s.ask ? ` data-ask="${esc(s.ask)}"` : ""}><legend>${i + 1}. ${esc(s.name)}</legend>${c.stepFields.map(f => field(f, (E.steps[s.id] || {})[f.name])).join("")}</fieldset>`).join("")}</div>` : "";
  const rows = c.rows ? table(c.h, c.rows.cols.map(f => f.label), E.rows.map((r, i) => `<tr data-row>${c.rows.cols.map(f => `<td>${control(f, r[f.name], `Row ${i + 1}: ${f.label}`)}</td>`).join("")}</tr>`), " uhr-in").replace("<tbody>", "<tbody data-rows>") : "";
  const b = (d, t) => `<button type="button" class="hx-btn" ${d}>${esc(t)}</button>`;
  const looks = c.looks ? `<p><strong>${esc(c.looks.h)}.</strong> ${esc(c.looks.lede)}</p>${table(c.looks.h, c.looks.cols.map(f => f.label), E.looks.map((r, i) => `<tr data-look>${c.looks.cols.map(f => `<td>${control(f, r[f.name], `Look ${i + 1}: ${f.label}`)}</td>`).join("")}</tr>`), " uhr-in")}` : "";
  return `<form class="uhr-form" novalidate>${c.looks ? top : ""}${rows}${looks}${steps}${c.looks ? "" : top}<p class="hx-actions hc-act">${b("data-run", L.done)} ${c.rows ? b("data-add", L.add) + " " : ""}${b("data-clear", L.clear)} ${b("data-reset", L.reset)} ${b("data-print", L.print)}</p></form>`;
}
// the example as the form gives it to the rules
const answers = c => Object.assign({}, c.example, { steps: (c.steps || []).map(s => Object.assign({ id: s.id, name: s.name, ask: s.ask || "" }, (c.example.steps || {})[s.id])), rows: c.example.rows || [], looks: c.example.looks || [] });
const say = (id, a) => CORE.SAY[id](CORE.RUN[id](a));
const sayHtml = s => s.map(([k, v]) => `<p><strong>${esc(CORE.lead(k))}</strong> ${esc(v)}</p>`).join("");

function extra(c) {
  if (c.id === "outage") {
    const rows = measures().filter(r => r.shown), M = T.MEASURES;
    return rows.length ? `<h3 id="${M.id}">${esc(M.h)}</h3><p>${esc(M.lede)}</p>${table(M.h, M.cols, rows.map(r => `<tr><th scope="row">${esc(r.m)}</th><td>${esc(r.who)}</td><td>${esc(r.evText)}. ${srcLink(r.src, true)}</td><td>${esc(r.dep)}</td><td>${esc(r.cost)}</td><td>${esc(r.measure)}</td></tr>`))}` : "";
  }
  if (c.id === "warning") {
    const V = T.EVALS, rows = evals().filter(r => r.shown), after = V.after.filter(shown).map(k => C.line(k));
    return rows.length ? `<h3 id="${V.id}">${esc(V.h)}</h3><p>${esc(V.lede)}</p>${table(V.h, V.cols, rows.map(r => `<tr><th scope="row">${esc(r.where)}</th><td>${esc(r.how)}</td><td>${esc(r.found)}. ${srcLink(r.src, true)}</td><td>${esc(r.open)}</td></tr>`).map(x => x.replace(/\.\. /g, ". ")))}<p class="uhr-limit">${esc(rows.length === V.rows.length ? V.note : V.note.replace(/^[^.]*\. /, ""))}</p>${after.map(l => `<p>${esc(l.text)} ${srcLink(l.src, true)}</p>`).join("")}` : "";
  }
  if (c.id === "sun") return `<h3>${esc(c.sites.h)}</h3><p>${esc(c.sites.lede)}</p>${table(c.sites.h, ["What to write down", ...c.sites.cols], c.sites.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(x => `<td>${esc(x)}</td>`).join("")}</tr>`))}`;
  if (c.id === "season") return `<h3>${esc(c.missing.h)}</h3>${table(c.missing.h, c.missing.cols, c.missing.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(x => `<td>${esc(x)}</td>`).join("")}</tr>`))}<p class="uhr-limit">${esc(c.missing.note)}</p>`;
  if (c.id === "payment") return `<h3>${esc(c.buyer.h)}</h3><p>${esc(c.buyer.lede)}</p><ol class="uhr-steps">${c.buyer.items.map(([a, q]) => `<li><strong>${esc(a)}.</strong> ${esc(q)}</li>`).join("")}</ol>`;
  if (c.id === "budget") {
    const R = T.TRAIL, rows = trail().filter(r => r.shown);
    return rows.length ? `<h3 id="${R.id}">${esc(R.h)}</h3><p>${esc(R.lede)}</p>${table(R.h, R.cols, rows.map(r => `<tr><th scope="row">${esc(r.name)}<br>${srcLink(r.src, true)}</th><td>${esc(r.says)}</td><td>${esc(r.amount)}</td><td>${esc(r.record)}</td><td>${esc(r.gap)}</td></tr>`))}<p class="uhr-limit">${esc(R.note)}</p>` : "";
  }
  return "";
}
function section(c) {
  const L = T.LABELS, ls = linesOf(c);
  return `<section class="${c.cls} uhr hc" id="${c.sec}" aria-labelledby="${c.sec}-h" data-hc="${c.id}"><h2${c.hcls ? ` class="${c.hcls}"` : ""} id="${c.sec}-h">${esc(c.h)}</h2><p>${esc(c.lede)}</p>
<div class="cs-card hc-out"><p class="cs-note__label" data-outlabel>${esc(L.example)}</p><p data-example>${esc(c.exampleNote)}</p><div class="hx-out" data-out aria-live="polite">${sayHtml(say(c.id, answers(c)))}</div></div>
<details class="hc-form"><summary>Try it with your own answers</summary>${form(c)}<p class="uhr-limit">${esc(T.PRIVACY)}</p></details>
<ul class="uhr-rules">${c.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>
${ls.length ? `<h3>${esc(c.linesH || L.evidence)}</h3><ul class="uhr-lines">${ls.map(l => `<li class="uhr-line"><p>${esc(l.text)}</p><p class="uhr-src">Source: ${srcLink(l.src)}</p></li>`).join("")}</ul>` : ""}
${extra(c)}
<p class="hc-go"><a href="/print/${c.slug}/">${esc(L.sheet)}</a>${c.link ? ` · <a href="${c.link[1]}">${esc(c.link[0])}</a>` : ""}</p></section>`;
}

// ---- insertion ----
function place(rel, name, anchor, inner) {
  const f = path.join(ROOT, rel); if (!fs.existsSync(f)) throw new Error(`heat checks: ${rel} not built`);
  let h = fs.readFileSync(f, "utf8"); const a = `<!--hc-${name}-->`, b = `<!--/hc-${name}-->`;
  if (!h.includes(a)) { const i = h.indexOf(anchor); if (i < 0) throw new Error(`heat checks: anchor for ${name} not found in ${rel}`); h = h.slice(0, i) + a + b + "\n" + h.slice(i); }
  const i = h.indexOf(a), j = h.indexOf(b); fs.writeFileSync(f, h.slice(0, i + a.length) + inner + h.slice(j));
}
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const assets = v => `<link rel="stylesheet" href="/urban-heat-risk/uhr.css?v=${v}"><link rel="stylesheet" href="/heat-checks/checks.css?v=${v}"><script src="/heat-checks/checks-core.js?v=${v}" defer></script><script src="/heat-checks/checks.js?v=${v}" defer></script>`;
function build() {
  const v = V();
  for (const c of T.CHECKS) place(`${c.page}/index.html`, c.id, c.anchor, assets(v) + section(c));
  const all = T.CHECKS.flatMap(c => c.lines), held = all.filter(k => !shown(k)), th = trail().filter(r => !r.shown).map(r => r.id), mh = measures().concat(evals()).filter(r => !r.shown).map(r => r.ev);
  console.log(`heat checks: ${T.CHECKS.length} checks, ${all.length - held.length} of ${all.length} evidence lines shown${held.length ? `; held until their terms are found: ${held.join(", ")}` : ""}${th.length ? `; projects held: ${th.join(", ")}` : ""}${mh.length ? `; measures held: ${mh.join(", ")}` : ""}`);
}

// ---- blank sheets to print and fill in ----
const line = (label, wide) => `<div class="hc-l"${wide ? ' style="grid-column:1/-1"' : ""}><b>${esc(label)}</b><i style="display:block;border-bottom:1px solid #8A8F96;height:19px"></i></div>`;
const choice = f => `<div style="break-inside:avoid;margin:0 0 6px"><b>${esc(f.label)}</b><br>${f.opts.filter(o => o[0]).map(([, t]) => `<span style="white-space:nowrap">&#9744; ${esc(t)}</span>`).join(" &nbsp; ")}</div>`;
function sheetBody(c) {
  const parts = [];
  const fl = fs_ => { const t = fs_.filter(f => f.type !== "select"), s = fs_.filter(f => f.type === "select"); return `${s.map(choice).join("")}<div class="cols" style="gap:4px 7mm">${t.map(f => line(f.label, f.wide)).join("")}</div>`; };
  if (c.steps) parts.push(c.steps.map((s, i) => `<div class="box" style="break-inside:avoid;margin:0 0 7px"><b>${i + 1}. ${esc(s.name)}</b>${fl(c.stepFields)}${s.ask ? `<p style="font-size:8pt;color:#5E6570;margin:3px 0 0">${esc(s.ask)}</p>` : ""}</div>`).join(""));
  if (c.rows) parts.push(`<table><thead><tr>${c.rows.cols.map(f => `<th>${esc(f.label)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: 7 }, () => `<tr>${c.rows.cols.map(() => `<td style="height:20px"></td>`).join("")}</tr>`).join("")}</tbody></table><p style="font-size:8pt;color:#5E6570">${esc(c.rows.cols.filter(f => f.type === "select").map(f => `${f.label}: ${f.opts.map(o => o[1].toLowerCase()).join(", ")}`).join(". "))}.</p>`);
  if (c.top) parts.push(fl(c.top));
  if (c.looks) parts.push(`<h2>${esc(c.looks.h)}</h2><table><thead><tr>${c.looks.cols.map(f => `<th>${esc(f.label)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: 4 }, () => `<tr>${c.looks.cols.map(() => `<td style="height:20px"></td>`).join("")}</tr>`).join("")}</tbody></table><p style="font-size:8pt;color:#5E6570">A snapshot of people, not minutes in sunlight, unique daily patients or a health outcome.</p>`);
  if (c.sites) parts.push(`<h2>${esc(c.sites.h)}</h2><table><thead><tr><th style="width:26%">What to write down</th><th>Site A</th><th>Site B</th><th>Site C</th></tr></thead><tbody>${c.sites.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td style="height:26px"></td><td></td><td></td></tr>`).join("")}</tbody></table>`);
  if (c.buyer) parts.push(`<h2>${esc(c.buyer.h)}</h2><ul class="check">${c.buyer.items.map(([a, q]) => `<li style="break-inside:avoid"><b>${esc(a)}.</b> ${esc(q)}</li>`).join("")}</ul>`);
  const last = { outage: "First gap to close, and by when", warning: "First link without evidence, and who takes it on", break: "One change to try before the next hot week", sun: "The site we go back to, and when", season: "What we do differently next season", payment: "First missing record, and who we ask", budget: "The question we take to the meeting" }[c.id];
  parts.push(`<h2>Before you leave the room</h2>${line(last, true)}${line("Filled in by (a group or role), and the date", true)}`);
  parts.push(`<h2>Good to know</h2><ul class="tight">${c.notes.map(n => `<li>${esc(n)}</li>`).join("")}<li>Leave out names and anything that could point to one person or home.</li></ul>`);
  const ls = linesOf(c); if (ls.length) parts.push(`<h2>${esc(c.linesH || T.LABELS.evidence)}</h2><ol class="tight">${ls.map(l => `<li style="break-inside:avoid">${esc(l.text)} <b>[${sheetSources(c).findIndex(s => s.url === source(l.src).url) + 1}]</b></li>`).join("")}</ol>`);
  return parts.join("\n  ");
}
const sheetSources = c => { const o = []; linesOf(c).forEach(l => { const s = source(l.src); if (!o.some(x => x.url === s.url)) o.push({ label: `${s.publisher}, ${s.title}${s.year ? ` (${s.year})` : ""}`, url: s.url }); }); return o; };
const sheets = () => T.CHECKS.map(c => ({ slug: c.slug, title: c.h, lede: c.lede, for: c.who, body: sheetBody(c), live: `/${c.page}/#${c.sec}`, sources: sheetSources(c) }));

// ---- llms-full.txt ----
function md(site) {
  const out = ["## Seven printable heat checks\n\nEach sits on the page where its question comes up, with a worked example, a form that keeps answers in the browser tab, and a blank sheet to print. Examples are invented. No check gives a score or a verdict."];
  for (const c of T.CHECKS) {
    const ls = linesOf(c);
    out.push(`### ${c.h}\n\n${c.lede}\n\nPage: ${site}/${c.page}/#${c.sec} · Sheet: ${site}/print/${c.slug}/\n\n${c.notes.map(n => `- ${n}`).join("\n")}${ls.length ? `\n\nWhat the documents say:\n${ls.map(l => `- ${l.text} (${source(l.src).publisher}: ${source(l.src).url})`).join("\n")}` : ""}${c.buyer ? `\n\n${c.buyer.h}:\n${c.buyer.items.map(([a, q]) => `- ${a}: ${q}`).join("\n")}` : ""}`);
  }
  const M = T.MEASURES, mr = measures().filter(r => r.shown), R = T.TRAIL, tr = trail().filter(r => r.shown);
  if (mr.length) out.push(`### ${M.h}\n\n${M.lede}\n\n${mr.map(r => `- ${r.m}. Protects: ${r.who}. Evidence: ${r.evText} (${source(r.src).url}). Depends on: ${r.dep} Cost: ${r.cost}. Measure: ${r.measure}.`).join("\n")}`);
  const V = T.EVALS, ev = evals().filter(r => r.shown);
  if (ev.length) out.push(`### ${V.h}\n\n${V.lede}\n\n${ev.map(r => `- ${r.where}. Compared: ${r.how}. Found: ${r.found.replace(/\.$/, "")}. Open: ${r.open}. (${source(r.src).url})`).join("\n")}\n\n${V.note}${V.after.filter(shown).map(k => `\n\n${C.line(k).text} (${source(C.line(k).src).url})`).join("")}`);
  if (tr.length) out.push(`### ${R.h}\n\n${R.lede}\n\n${tr.map(r => `- ${r.name}. Heat: ${r.says}. Amount: ${r.amount}. Record: ${r.record}. Not found in the documents read: ${r.gap}. (${source(r.src).url})`).join("\n")}\n\n${R.note}`);
  return out.join("\n\n");
}
module.exports = { build, md, sheets, section, answers, say, shown, measures, trail, evals, linesOf };
if (require.main === module) build();
