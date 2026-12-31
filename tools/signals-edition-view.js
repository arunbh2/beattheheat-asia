// Common Shade: how a monthly heat briefing reads, from one edition file (tools/signals-edition.js). The same words feed the
// opening of /signals/, the permanent page /signals/<YYYY-MM>/, its text download (briefing.md), the calendar file for the
// dates ahead and llms-full.txt. Rows come from the edition's snapshot, never from the live records.
"use strict";
const ED = require("./signals-edition.js"), SM = require("./signals-model.js"), NAME = require("./signals-context.js").NAME;
const SITE = require("./site-origin.js").SITE;
const PLACES = Object.assign({ global: "Global", region: "Asia and the Pacific" }, NAME);
const place = r => (r.places || []).map(p => (PLACES[p] || p).replace(/^the /, "")).join(", ") || r.where;
const CUE = { confirmed: ["✓", "Original source"], reported: ["◐", "News reports"], unverified: ["○", "Not verified"] };
const publisher = l => String(l || "").replace(/, (?:19|20)\d{2}: [\s\S]*$/, "").replace(/, n\.d\.: [\s\S]*$/, "");
const url = E => `/signals/${E.id}/`;
const short = d => ED.dayMonth(d);
const count = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
const W = {
  eyebrow: "Common Shade / Signals",
  dates: m => `${m} in dates`,
  datesNote: "A step is listed on the day it happened, or on the day its report gives, never on the day it was added here.",
  empty: m => `No dated step in ${m} has been confirmed yet. Earlier developments stay in the records below; none is moved here to fill the month.`,
  changed: "What changed", whom: "For whom", decision: "The decision it touches", unproven: "What remains unproven",
  unconfirmed: "What we still cannot confirm", connections: "What connects them", synthesis: "The month in short", items: "Reported this month",
  questions: "Questions Common Shade is asking", questionsNote: "These are open questions, not announced events. No source has promised an answer by a date.",
  scheduled: "Dates the issuers have announced", asks: "One question to carry forward", since: "Since this edition",
  sinceNote: "Read from the current records. The edition above stays as it was when it was checked."
};
const words = E => [E.deck].concat(E.lead ? E.lead.text : [], E.synthesis, E.items.flatMap(i => [i.h, i.changed, i.whom, i.decision, i.unproven]), E.connections, E.unconfirmed, E.ahead.questions).join(" ").split(/\s+/).length;
const minutes = E => Math.max(1, Math.round(words(E) / 200));

const HOME_ROWS = 6;   // on /signals/ the first steps of the month show, and a link opens the rest on the month's own page, which shows them all
// opt.home: on /signals/ (record links stay on the page); D: the live records, for source labels only
function view(E, D, esc, opt = {}) {
  const e = s => esc(s).replace(/ °C/g, "\u00a0°C"), S = ED.status(E, opt.today), rows = E.snapshot.rows, t = ED.totals(rows), month = S.name.split(" ")[0];
  const at = a => `${opt.home ? "" : "/signals/"}#${a}`, byId = new Map(D.signals.map(s => [s.id, s]));
  const time = (d, txt) => `<time datetime="${e(d)}">${e(txt || SM.date(d))}</time>`;
  const ext = (u, l, full) => `<a href="${e(u)}" target="_blank" rel="noopener"${full ? ` title="${e(full)}"` : ""}>${e(l)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const src = list => { const x = list.map(([r, k]) => (byId.get(r) || { sources: [] }).sources.find(q => q.id === k)).filter(Boolean);
    return `<p class="sge-src"><b>${x.length > 1 ? "Sources" : "Source"}</b> ${x.map(q => `${ext(q.url, publisher(q.label), q.label)} <span class="sge-kind">${q.type === "original" ? "original" : "report"}</span>`).join(", ")}</p>`; };
  const cue = r => { const [m, l] = CUE[r.evidence] || CUE.unverified; return `<span class="sge-ev sge-ev--${e(r.evidence)}"><span aria-hidden="true">${m}</span> ${l}</span>`; };
  const byDate = list => { const m = new Map(); list.forEach(x => m.set(x.date, (m.get(x.date) || []).concat([x]))); return [...m]; };

  const check = `<p class="sge-check"><b>${e(S.label)}</b> · ${e(S.range)}. Sources last checked ${time(E.checked)}.</p>`;
  const nav = links => `<nav class="sge-nav" aria-label="On this page">${links.map(([u, l]) => `<a href="${e(u)}">${e(l)}</a>`).join("")}</nav>`;
  const header = links => `<header class="pg-hero sge-head"><div class="container"><p class="eyebrow">${e(W.eyebrow)}</p><h1 class="pg-h1">${e(E.title)}</h1><p class="pg-lede">${e(E.deck)}</p>${check}${nav(links)}</div></header>`;
  const lead = !E.lead ? `<article class="sge-lead"><h2 class="sge-lead__h" id="edition-h">${e(`Nothing dated in ${month} has been confirmed yet`)}</h2><p>${e(W.empty(month))}</p>${opt.home ? `<p class="sge-more"><a href="#moved">The last 45 days</a> <a href="#records">Every record</a></p>` : ""}</article>` : `<article class="sge-lead"><p class="sge-k">${time(rows.find(r => r.anchor === E.lead.anchor).date)} · ${e(place(byId.get(E.lead.record)))}</p>
      <h2 class="sge-lead__h" id="edition-h">${e(E.lead.h)}</h2>${E.lead.text.map(p => `<p>${e(p)}</p>`).join("")}
      ${src(E.lead.src)}
      <p class="sge-q"><span class="sge-k">Common Shade's question</span>${e(E.lead.question)}</p>
      <p class="sge-more"><a href="${at(E.lead.anchor)}">The record, step by step</a>${opt.home ? ` <span><a href="${url(E)}">Read the full briefing</a> <span class="sge-kind">${minutes(E)} minutes</span></span>` : ""}</p></article>`;
  const also = !E.items.length ? "" : `<section class="sge-also" aria-labelledby="sge-also-h"><h3 class="sge-k" id="sge-also-h">Also this month</h3><ul>${E.items.map(i => `<li><a href="${opt.home ? url(E) : ""}#${e(i.id)}">${e(i.h)}</a> <span class="sge-kind">${e(i.place)}</span></li>`).join("")}</ul></section>`;
  const aheadBox = `<section class="sge-ahead" id="ahead" aria-labelledby="ahead-h"><h3 class="sge-k" id="ahead-h">${e(E.ahead.month.split(" ")[0])} watch</h3>${E.ahead.dates.length ? byDate(E.ahead.dates).map(([d, xs]) => `<p class="sge-date">${time(d)}</p><ul>${xs.map(x => `<li><a href="${at(x.record)}">${e(x.what)}</a> <span class="sge-kind">${e(x.issuer)}, ${e(x.place.toLowerCase())}</span></li>`).join("")}</ul>`).join("") + `<p class="sge-more"><a href="${url(E)}ahead.ics" type="text/calendar">Add ${E.ahead.dates.length > 1 ? "these dates" : "this date"} to a calendar</a></p>` : `<p>No date announced by an issuer was found for ${e(E.ahead.month)}.</p>`}</section>`;
  const opening = `<section class="sge-top" id="edition" aria-labelledby="edition-h"><div class="container sge-grid">${lead}${opt.home ? aheadBox : ""}${also}</div></section>`;

  const list = rs => `<ol class="sge-list">${rs.map(r => `<li><p class="sge-when">${time(r.date, short(r.date))}</p><p class="sge-where"><b>${e(place(r))}</b><span>${e(r.what)}</span>${cue(r)}</p>
      <div class="sge-what"><h3><a href="${at(r.anchor)}">${e(r.title)}</a></h3><p>${e(E.notes[r.anchor])}</p></div>
      ${r.source ? `<p class="sge-go">${ext(r.source.url, publisher(r.source.label), r.source.label)}</p>` : ""}</li>`).join("")}</ol>`;
  const chron = `<section class="sge-dates" id="dates" aria-labelledby="dates-h"><div class="container">
    <h2 class="sg-h2" id="dates-h">${e(W.dates(month))}</h2>
    ${rows.length ? `<p class="sg-small">${count(t.steps, "dated step")} on ${count(t.initiatives, "initiative")}, ${e(S.range)}. ${e(W.datesNote)}</p>
    ${list(opt.home ? rows.slice(0, HOME_ROWS) : rows)}${opt.home && rows.length > HOME_ROWS ? `<p class="sge-rest"><a href="${url(E)}#dates">${count(rows.length - HOME_ROWS, "more step")}, ${e(short(rows[HOME_ROWS].date))} to ${e(short(rows[rows.length - 1].date))}</a></p>` : ""}` : `<p class="sge-none">${e(W.empty(month))}</p>`}
    ${opt.home ? `<p class="sge-more"><a href="${url(E)}">The full ${e(month)} briefing</a> <a href="#moved">The last 45 days, whichever month they fall in</a></p>` : `<details class="sge-tab"><summary>The same dates as a compact table</summary><div class="fo-tablewrap" role="region" aria-label="${e(W.dates(month))}, as a table" tabindex="0"><table class="fo-table"><thead><tr><th scope="col">Date</th><th scope="col">Place</th><th scope="col">Step</th><th scope="col">Development</th><th scope="col">Evidence</th></tr></thead><tbody>${rows.map(r => `<tr><td>${time(r.date, short(r.date))}</td><td>${e(place(r))}</td><td>${e(r.what)}</td><th scope="row"><a href="${at(r.anchor)}">${e(r.title)}</a></th><td>${e((CUE[r.evidence] || CUE.unverified)[1])}</td></tr>`).join("")}</tbody></table></div></details>`}
  </div></section>`;

  const item = i => `<article class="sge-item" id="${e(i.id)}" aria-labelledby="${e(i.id)}-h"><p class="sge-k">${e(i.place)}</p><h3 class="sge-item__h" id="${e(i.id)}-h">${e(i.h)}</h3>
      <dl>${["changed", "whom", "decision", "unproven"].map(k => `<div><dt>${e(W[k])}</dt><dd>${e(i[k])}</dd></div>`).join("")}</dl>${src(i.src)}
      <p class="sge-more">${[...new Set(i.src.map(x => x[0]).concat(i.record))].map((r, n, a) => `<a href="${at(r)}">The record${a.length > 1 ? `: ${e(place(byId.get(r)))}` : ""}</a>`).join(" ")}</p></article>`;
  const sec = (id, h, body) => `<section class="sge-sec" id="${id}" aria-labelledby="${id}-h"><div class="container"><h2 class="sg-h2" id="${id}-h">${e(h)}</h2>${body}</div></section>`;
  const N = opt.since || { late: [], changed: [], later: [] };
  const sinceList = [...N.late.map(r => `<li>${time(r.date)}: <a href="${at(r.anchor)}">${e(r.title)}</a>, ${e(r.what.toLowerCase())}. Dated in ${e(month)}, recorded after the check.</li>`),
    ...N.changed.map(x => `<li><a href="${at(x.was.record)}">${e(x.was.title)}</a>: ${x.now ? `the record now gives ${e(SM.date(x.now.date))} and ${e((CUE[x.now.evidence] || CUE.unverified)[1].toLowerCase())}` : "this step is no longer in the record"}.</li>`),
    ...N.later.map(r => `<li>${time(r.date)}: <a href="${at(r.anchor)}">${e(r.item)}</a>, ${e(r.what.toLowerCase())}.</li>`)];
  const more = [
    E.synthesis.length ? sec("month", W.synthesis, E.synthesis.map(p => `<p class="sge-p">${e(p)}</p>`).join("")) : "",
    E.items.length ? sec("reported", W.items, E.items.map(item).join("")) : "",
    E.connections.length ? sec("connections", W.connections, E.connections.map(p => `<p class="sge-p">${e(p)}</p>`).join("")) : "",
    sec("unconfirmed", W.unconfirmed, `<ul class="sge-ul">${E.unconfirmed.map(x => `<li>${e(x)}</li>`).join("")}</ul>`),
    sec("ahead", `What to watch in ${E.ahead.month}`, `<h3 class="sg-h3">${e(W.scheduled)}</h3>${E.ahead.dates.length ? `<ol class="sge-sched">${E.ahead.dates.map(x => `<li>${time(x.date)}<div><p><b>${e(x.what)}</b>. ${e(x.issuer)}, ${e(x.place.toLowerCase())}.</p><p>${e(x.use)} <a href="${at(x.record)}">The record</a></p></div></li>`).join("")}</ol><p class="sge-more"><a href="${url(E)}ahead.ics" type="text/calendar">Add these dates to a calendar</a></p>` : `<p>None was found.</p>`}
      <h3 class="sg-h3">${e(W.questions)}</h3><p class="sg-small">${e(W.questionsNote)}</p><ul class="sge-ul">${E.ahead.questions.map(q => `<li>${e(q)}</li>`).join("")}</ul>`)
  ].join("\n  ");
  const about = sec("about", "About this briefing", `<p class="sge-p">${e(S.note)} It covers developments by the date they happened in the place that issued them. It is a selection of what passed a source check, not a census of the region.</p>
      ${(E.revisions || []).length ? `<h3 class="sg-h3">Corrections and revisions</h3><ul class="sge-ul">${E.revisions.map(r => `<li>${time(r.date)}: ${e(r.note)}</li>`).join("")}</ul>` : ""}
      ${sinceList.length ? `<h3 class="sg-h3" id="since">${e(W.since)}</h3><p class="sg-small">${e(W.sinceNote)}</p><ul class="sge-ul">${sinceList.join("")}</ul>` : ""}
      <p class="sge-take"><button type="button" data-sge-print hidden>Print this briefing</button> <a href="${url(E)}briefing.md" download="common-shade-heat-briefing-${E.id}.md">Download as text</a> <a href="${url(E)}ahead.ics" type="text/calendar">Calendar</a> <a href="/signals/">Signals today</a></p>
      ${(opt.others || []).length ? `<p class="sg-small">Other months: ${opt.others.map(o => `<a href="${url(o)}">${e(ED.monthName(o.id))}</a>`).join(", ")}</p>` : ""}`);
  return { header, opening, chron, more, about, status: S, ahead: aheadBox };
}
// the permanent page
function pageBody(E, D, esc, opt) {
  const v = view(E, D, esc, opt), m = v.status.name.split(" ")[0];
  return [v.header([["#edition", `${m} highlights`], ...(E.items.length ? [["#reported", "Reported this month"]] : []), ["#dates", W.dates(m)], ["#unconfirmed", "Not confirmed"], ["#ahead", `${E.ahead.month.split(" ")[0]} watch`], ["/signals/#records", "All records"]]), v.opening, v.more.replace(/(<section class="sge-sec" id="unconfirmed")/, () => v.chron + "\n  " + '<section class="sge-sec" id="unconfirmed"'), v.about].join("\n  ");
}
function markdown(E, D, today) {
  const S = ED.status(E, today), rows = E.snapshot.rows, t = ED.totals(rows), byId = new Map(D.signals.map(s => [s.id, s])), m = S.name.split(" ")[0];
  const src = l => l.map(([r, k]) => (byId.get(r) || { sources: [] }).sources.find(q => q.id === k)).filter(Boolean).map(q => `[${publisher(q.label)}](${q.url}) (${q.type === "original" ? "original" : "report"})`).join("; ");
  const rec = id => `${SITE}/signals/#${id}`, L = [`# ${E.title}`, "", `Common Shade, Signals. ${S.label}: ${S.range}. Sources last checked ${SM.date(E.checked)}. ${S.note}`, "", E.deck, "", ...(E.lead ? [`## ${E.lead.h}`, "", ...E.lead.text.flatMap(p => [p, ""]), `Source: ${src(E.lead.src)}. Record: ${rec(E.lead.anchor)}`, "", `Common Shade's question: ${E.lead.question}`, ""] : [W.empty(m), ""]), `## ${W.synthesis}`, "", ...E.synthesis.flatMap(p => [p, ""]), `## ${W.items}`, ""];
  E.items.forEach(i => L.push(`### ${i.h}`, "", `${i.place}.`, "", ...["changed", "whom", "decision", "unproven"].map(k => `- ${W[k]}: ${i[k]}`), `- Sources: ${src(i.src)}`, `- Record: ${rec(i.record)}`, ""));
  if (E.connections.length) L.push(`## ${W.connections}`, "", ...E.connections.flatMap(p => [p, ""]));
  L.push(`## ${W.dates(m)}`, "", rows.length ? `${count(t.steps, "dated step")} on ${count(t.initiatives, "initiative")}. ${W.datesNote}` : W.empty(m), "", ...rows.map(r => `- ${short(r.date)}, ${place(r)}, ${r.what.toLowerCase()}: ${r.title}. ${E.notes[r.anchor]} ${(CUE[r.evidence] || CUE.unverified)[1]}${r.source ? `: [${publisher(r.source.label)}](${r.source.url})` : ""}.`), "",
    `## ${W.unconfirmed}`, "", ...E.unconfirmed.map(x => `- ${x}`), "", `## What to watch in ${E.ahead.month}`, "", `${W.scheduled}:`, "", ...(E.ahead.dates.length ? E.ahead.dates.map(x => `- ${SM.date(x.date)}: ${x.what}. ${x.issuer}, ${x.place.toLowerCase()}. ${x.use}`) : ["- None was found."]), "", `${W.questions}. ${W.questionsNote}`, "", ...E.ahead.questions.map(q => `- ${q}`), "");
  if ((E.revisions || []).length) L.push("## Corrections and revisions", "", ...E.revisions.map(r => `- ${SM.date(r.date)}: ${r.note}`), "");
  L.push(`Permanent address: ${SITE}${url(E)}. Text: CC BY 4.0.`);
  return L.join("\n") + "\n";
}
module.exports = { view, pageBody, markdown, W, url, publisher, place, minutes, words, CUE };
