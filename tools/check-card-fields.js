// Card fields check: a card never hides what its record holds. For every solution card (/solutions/) and funding
// programme card (/heat-economy/money/), each field the record has content for must appear on the built card with
// that content, not missing and not "Not documented in the sources read." (tools/gap-words.js). A record stored in a
// shape the card builder cannot read is the failure this catches: 42 policy cards once hid "Who pays" and "Fairness
// and risks" that way. Fields filtered by a live-source rule (what it has done, where it has been tried, evidence) are
// left out on purpose: there an empty field can be right.   node tools/check-card-fields.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), { NOT_DOC } = require("./gap-words.js");
const bad = [];
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
// any words a value holds, ignoring source bookkeeping (ids, links, labels, dates, flags)
const SKIP = /^(id|url|link|link_label|source|sources|source_id|source_ids|label|status|basis_id|last_checked|checked|src|term|confidence|unit)$/;
const words = v => v == null || typeof v === "boolean" || typeof v === "number" ? "" : typeof v === "string" ? v.trim()
  : Array.isArray(v) ? v.map(words).join(" ").trim() : Object.entries(v).filter(([k]) => !SKIP.test(k)).map(([, x]) => words(x)).join(" ").trim();
// the cards on a built page, by id, and one field's shown content on a card
const cards = (html, re) => { const out = {}; html.split(/(?=<details class="sol[ "])/).forEach(c => { const m = c.match(re); if (m) out[m[1]] = c; }); return out; };
const shown = (card, label) => { const i = card.indexOf(`<h4>${label}</h4>`); if (i < 0) return null;
  return card.slice(i + label.length + 9).split(/<div class="sol-f|<details class="sol-use|<p class="sol-go/)[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); };
function compare(where, id, card, rec, fields) {
  for (const [key, label] of fields) {
    if (!words(rec[key])) continue;
    const s = shown(card, label);
    if (s == null) bad.push(`${where} ${id}: the record holds "${key}" but the card has no "${label}" field. Render it in the card builder (a shape the builder cannot read shows nothing).`);
    else if (!s || s === NOT_DOC) bad.push(`${where} ${id}: the record holds "${key}" but the card's "${label}" reads ${s ? `"${NOT_DOC}"` : "empty"}. Render the record's shape in the card builder.`);
  }
}
// ---- solutions ----
const SOL = [["active", "active_solutions", "active"], ["passive", "passive_solutions", "passive"], ["policy_and_finance", "policy_and_finance_solutions", "policy"]];
const COMMON = [["mechanism", "How it works"], ["works_if", "What makes it work"], ["stops_it", "What could stop it"], ["cost", "Rough cost"], ["lifespan_and_upkeep", "Upkeep"],
  ["who_pays", "Who pays"], ["equity_and_risks", "Fairness and risks"], ["transferability", "Moving it elsewhere"]];
const BY_TYPE = {
  active: [["energy", "Energy"], ["emissions_and_refrigerant", "Refrigerant and emissions"], ["grid_dependence", "In a power cut"], ["cooling_trap", "The cooling-trap risk"], ["affordability_for_poorest", "For the poorest"]],
  passive: [],
  policy: [["institutional_owner", "Who owns it"], ["legal_basis", "Legal basis"], ["money_source", "Where the money comes from"], ["trigger", "What sets it off"], ["reach", "Who it reaches"]]
};
const solCards = cards(require("./solution-pages.js").cardsHtml(), /^<details class="sol" id="([^"]+)"/);
let solSeen = 0;
for (const [f, k, type] of SOL) for (const rec of JSON.parse(read(`research/2026-10/${f}_solutions.json`))[k]) {
  const card = solCards[rec.id]; if (!card) continue;                 // a card with nothing verifiable is left out by design
  solSeen++; compare("solution", rec.id, card, rec, [...COMMON, ...BY_TYPE[type]]);
}
if (!solSeen) bad.push("solutions: no cards found on the record pages (solutions/<id>/index.html); the page or its card markup changed, update this check");
// ---- funding programmes ----
const progCards = cards(read("heat-economy/money/index.html"), /^<details class="sol he-card fo-prog" id="fund-([^"]+)"/);
let progSeen = 0;
for (const rec of require(path.join(ROOT, "data/funding/programmes.json")).records) {
  const card = progCards[rec.id]; if (!card) continue;
  progSeen++; compare("programme", rec.id, card, rec, [["remit", "What it supports"], ["recipients", "Who can receive money"], ["instruments", "Kind of money"], ["geography", "Where"],
    ["activities", "What it could support"], ["past_support", "Past support (not money available now)"], ["limits_note", "Restrictions"]]);
}
if (!progSeen) bad.push("programmes: no cards found on heat-economy/money/index.html; the page or its card markup changed, update this check");
// ---- fixtures: the comparison itself ----
const fx = [];
const tmp = bad.length;
compare("fixture", "a", `<details class="sol"><div class="sol-f"><h4>Who pays</h4><p class="sol-na">${NOT_DOC}</p></div>`, { who_pays: { proposed: "x" } }, [["who_pays", "Who pays"]]);
fx.push(bad.length === tmp + 1);
compare("fixture", "b", `<details class="sol">`, { who_pays: "x" }, [["who_pays", "Who pays"]]);
fx.push(bad.length === tmp + 2);
compare("fixture", "c", `<details class="sol"><div class="sol-f"><h4>Who pays</h4><p>The city</p></div>`, { who_pays: "The city" }, [["who_pays", "Who pays"]]);
fx.push(bad.length === tmp + 2);
compare("fixture", "d", `<details class="sol">`, { who_pays: { sources: [{ url: "u" }] } }, [["who_pays", "Who pays"]]);
fx.push(bad.length === tmp + 2);
bad.length = tmp;
if (fx.some(x => !x)) bad.push(`fixtures: the field comparison misread a fixture (${fx.map(x => x ? "ok" : "wrong").join(", ")})`);
if (bad.length) { bad.forEach(b => console.error("FAIL", b)); console.error(`card fields check: ${bad.length} problems`); process.exit(1); }
console.log(`card fields check passed: ${solSeen} solution cards and ${progSeen} programme cards show every field their records hold`);
