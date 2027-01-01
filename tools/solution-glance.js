// "At a glance" on a solution's own page: what the label means, what was found and where, what that does not show, and how
// fresh the record is, before the full card. Every line is the record's own field; nothing is written here but the row names.
"use strict";
const GAP = require("./gap-words.js").NOT_DOC;
const ORDER = ["evaluated", "measured", "reported", "guidance", "test", "concept"];
const W = { h: "The evidence at a glance", kind: "Strongest evidence", found: "What was found", not: "What it does not show", cost: "Price", costSee: "On file, with its year and limits, under “Rough cost”.", src: "Source", date: "Date of the evidence", noDate: "Not stated in this record. Check the source itself.", cite: "To cite", citeNote: "Quote the source itself; it may say more than this record.", seen: `Read through Common Shade, ${require("./site-origin.js").HOST}`, fresh: "Record last checked", labels: "What the labels mean", lead: "Before you quote this", size: "The finding here gives no figure for this measure on its own. The label says what kind of evidence there is, not how well the measure works." };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = d => /^\d{4}-\d{2}-\d{2}/.test(d || "") ? `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : "";
// the first statement of a cost note; the rest is on the card
const first = n => n ? n.split(/;|\. /)[0].replace(/\.$/, "") + "." : "";
// a record's own date words, tidied; a note that only says where to look counts as no date
const when = d => !d || /^(not reported|see |dates? not|checked)/i.test(d) ? "" : d.replace(/([A-Za-z])(\d)/g, "$1 $2").replace(/(\d);(\d)/g, "$1; $2");
// the line a reader can rest on: the record's first stated effect, or, where it has none of its own, the strongest evidence entry
function rest(r, live) {
  const ok = x => x && x.source && x.source.url && live(x.source.url), ef = (r.effect || []).find(e => ok(e) && e.result && !/^Documented mechanism/.test(e.result));
  if (ef) return { text: ef.result, where: ef.place || "", date: when(ef.date), not: ef.limitations || "", src: ef.source, sized: ef.value != null || /\d/.test(ef.result) };
  const ev = (r.evidence || []).filter(ok).sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status))[0], g = (r.effect || [])[0];
  return ev ? { text: ev.text, where: "", not: (g && g.limitations) || (r.uncertainty || {}).uncertain || "", src: ev.source, sized: /\d/.test(ev.text) } : null;
}
// words run together in the older import ("around200", "duringApril") get their space back; names such as PM2.5 and CO2 are left alone
const M3 = MON.join("|"), tidy = t => String(t || "").replace(/([a-z]{3})(\d)/g, "$1 $2").replace(new RegExp(`([a-z])(?=(?:${M3})(?![a-z]))`, "g"), "$1 ").replace(/\b(may)(?=\d)/gi, "$1 ");
// a record added later holds claims, each tied to a source with its title, publisher and year: what changed comes before what was done
function restClaims(shown, sources, limits) {
  const ok = c => sources[c.s] && sources[c.s].url, c = ["outcome", "implemented", "guidance", "does"].map(k => shown.find(x => x.k === k && ok(x))).find(Boolean);
  if (!c) return null; const s = sources[c.s];
  return { text: c.t, where: c.place || s.place || "", date: s.year ? `Published ${s.year}` : "", not: limits || "", src: { label: s.title, url: s.url, by: [s.publisher, s.year].filter(Boolean).join(", ") }, sized: c.k !== "outcome" || /\d/.test(c.t) };
}
function html(r, { esc, ext, tag, live, STATUS, best, priced, claims }) {
  const x = claims || rest(r, live); if (!x || !STATUS[best]) return "";
  const row = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>` : "";
  return `<section class="sgl" aria-labelledby="sgl-h"><h2 class="sgl__h" id="sgl-h">${esc(W.h)}</h2><dl>${x.sized ? "" : row(W.lead, `<b>${esc(W.size)}</b>`)}${row(W.kind, `${tag(best)} ${esc(STATUS[best].text)}`)}${row(W.found, `${esc(tidy(x.text))}${x.where ? ` <span class="sgl__n">${esc(tidy(x.where))}.</span>` : ""}`)}${row(W.not, esc(tidy(x.not) || GAP))}${row(W.cost, esc(priced ? W.costSee : tidy(first((r.cost || {}).note)) || GAP))}${row(W.date, esc(tidy(x.date) || W.noDate))}${row(W.src, ext(x.src.url, x.src.label))}${row(W.fresh, esc(day(r.last_checked)))}${row(W.cite, `<span class="sgl__c">${esc(x.src.label.replace(/\.$/, ""))}. ${x.src.by ? `${esc(x.src.by)}. ` : ""}${esc(x.src.url)}. ${esc(day(r.last_checked) ? `${W.seen}, record checked ${day(r.last_checked)}` : W.seen)}.</span> <span class="sgl__n">${esc(W.citeNote)}</span>`)}</dl>
<details class="sgl__l"><summary>${esc(W.labels)}</summary><ul>${ORDER.filter(s => STATUS[s]).map(s => `<li>${tag(s)} ${esc(STATUS[s].text)}</li>`).join("")}</ul></details></section>`;
}
module.exports = { html, rest, restClaims, tidy, W };
