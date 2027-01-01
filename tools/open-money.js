// "Open to organisations now" on /fund/: the calls and prizes on /opportunities/ that carry money or support, are checked as
// open, and take an organisation. Read from the same records and the same rules (opportunities/hub-core.js), so the two pages never
// differ. Unpaid calls for papers stay on /opportunities/. A row leaves the page on its closing day even between builds.
"use strict";
const B = require("./build-opportunities.js"), H = require("../opportunities/hub-core.js"), C = require("../heat-economy/funding-core.js");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const W = { h: "Open to organisations now", p: "Calls connected to heat, sorted by what they pay for. Each was checked on its official page.", terms: "Terms to check first",
  groups: { work: "Support for new or growing work", done: "Prizes for work already delivered", national: "Reached through a national body" },
  noCity: "None of the open calls for new work lists city or local government as an applicant today.", cityGo: "Programmes a city can reach", cityTo: "/heat-economy/money/#landscape", who: "Who can apply", much: "Amount", where: "Where", closes: "Closes", rolling: "Any time; advised by", none: "Nothing is checked as open today. New calls are added as they are found.",
  noAmount: "Amount not published", all: "All calls and tenders, with terms to compare", note: "An open call is not an offer. Terms can change, so the official page decides.", checked: "Checked" };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = d => `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
const WHO = Object.fromEntries((C.APPLICANTS || []));
const first = s => String(s || "").split(/(?<=[.;])\s+/)[0].replace(/[.;]$/, "").replace(/\s*\(.*$/, "");
function rows(now) {
  return B.items().filter(i => i.who === "organisation" && i.rel !== "network" && i.purpose !== "unpaid" && !H.isArchived(i, now) && H.verifiedOpen(i, now) && i.deadline && i.deadline.date).sort((a, b) => a.deadline.date.localeCompare(b.deadline.date));
}
const money = i => /^not published$/i.test(i.comp_text || "") || !i.comp_text ? W.noAmount : i.comp_text;
const whoOf = i => (i.applicants || []).map(a => WHO[a]).filter(Boolean).join(", ") || first(i.elig_text);
// what a call pays for, read from its own record: only a national or accredited body can apply; the record calls it recognition; or support for work
const group = i => (i.applicants || []).length && i.applicants.every(a => a === "national-gov" || a === "accredited") ? "national" : /\brecogni[sz]/i.test(i.summary + " " + i.rel_why) ? "done" : "work";
const row = i => `<li data-until="${esc(i.deadline.date)}"><h4><a href="/opportunities/${esc(i.id)}/">${esc(i.title)}</a></h4><p class="om__d"><b>${esc(i.stated_status === "rolling" ? W.rolling : W.closes)} ${esc(day(i.deadline.date))}</b> · <b>${esc(money(i))}</b></p><p>${esc(first(i.summary))}.</p><dl><div><dt>${esc(W.who)}</dt><dd>${esc(whoOf(i))}</dd></div><div><dt>${esc(W.where)}</dt><dd>${esc(first(i.geo_text))}</dd></div></dl><details class="om__t"><summary>${esc(W.terms)}</summary><p>${esc(i.eligibility_geo || i.elig_text)}</p></details><p class="om__c">${esc(W.checked)} ${esc(day(i.check.checked))}</p></li>`;
function html(now) {
  const r = rows(now), city = r.some(i => group(i) === "work" && (i.applicants || []).includes("municipality"));
  return `<section class="om" id="open-money" aria-labelledby="om-h"><h2 class="hub-h" id="om-h">${esc(W.h)}</h2><p class="hub-p">${esc(W.p)}</p>
${Object.keys(W.groups).map(g => { const l = r.filter(i => group(i) === g); return l.length ? `<h3 class="om__g">${esc(W.groups[g])}</h3><ul class="om__l">${l.map(row).join("")}</ul>${g === "work" && !city ? `<p class="om__f">${esc(W.noCity)} <a href="${W.cityTo}">${esc(W.cityGo)}</a></p>` : ""}` : ""; }).join("")}
<p class="om__none"${r.length ? " hidden" : ""}>${esc(W.none)}</p><p class="om__f">${esc(W.note)} <a href="/opportunities/?view=funding">${esc(W.all)}</a></p></section><script>(function(){var d=new Date(),t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2),l=document.querySelectorAll(".om__l [data-until]"),n=0,i;for(i=0;i<l.length;i++){if(l[i].getAttribute("data-until")<t){l[i].hidden=true;if(!l[i].parentNode.querySelector("li:not([hidden])"))l[i].parentNode.hidden=l[i].parentNode.previousElementSibling.hidden=true}else n++}if(!n)document.querySelector(".om__none").hidden=false})()</script>`;
}
const md = (site, now) => `## ${W.h}\n\n${site}/fund/#open-money: ${W.p} ${W.note}\n\n${rows(now).map(i => `- ${W.groups[group(i)]}: ${i.title} (${site}/opportunities/${i.id}/). ${i.stated_status === "rolling" ? W.rolling : W.closes} ${day(i.deadline.date)}. ${money(i)}. ${W.who}: ${whoOf(i)}. ${W.where}: ${first(i.geo_text)}.`).join("\n") || W.none}`;
module.exports = { rows, html, md, W };
