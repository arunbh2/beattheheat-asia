// API fields check: a record an AI assistant receives from the partner API never says less than the page a person
// reads. Rebuilds the bundle (tools/build-api-bundle.js; it is git-ignored, so CI has none), then, for every solution
// card on /solutions/, confirms that each word a card field shows is held by the API record (in the matching structured
// field or in page_fields), and for every action on /actions/ that each "Watch for" line, example, measure and
// practical guide is held by its break point. Words are compared, not markup (tools/api-page-fields.js), so a field the
// bundle builder cannot read, a dropped field or a card heading with no API field fails with its id and the words
// missing. The partner API serves other records (cities, Signals, plans) from the same files as their pages; this check
// covers the two pages whose cards render structure the API once flattened.   node tools/check-api-fields.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), PF = require("./api-page-fields.js");
const bad = [], say = (id, what, miss) => bad.push(`${id}: ${what} shows words the API record does not hold (${miss.slice(0, 8).join(", ")}${miss.length > 8 ? `, and ${miss.length - 8} more` : ""}). Carry them in tools/build-api-bundle.js.`);
cp.execFileSync(process.execPath, [path.join(__dirname, "build-api-bundle.js")], { stdio: ["ignore", "ignore", "inherit"] });
const B = JSON.parse(fs.readFileSync(path.join(ROOT, "workers/api/src/data/bundle.json"), "utf8"));

// a card field is held when its words are in the API's matching field plus any page_fields entry with its label
function solution(id, fields, rec) {
  if (!rec) return bad.push(`solution ${id}: on /solutions/ but not in the API bundle`);
  for (const f of fields) {
    if (!f.text) continue;
    const held = [rec[PF.SOLUTION_FIELD[f.label]], (rec.page_fields || []).filter(p => p.label === f.label)];
    const miss = PF.lost(f.text, held); if (miss.length) say(`solution ${id}`, `"${f.label}"`, miss);
  }
}
const cards = PF.solutionCards(require("./solution-pages.js").cardsHtml());
const solById = Object.fromEntries(B.solutions.map(s => [s.id, s]));
const ids = Object.keys(cards);
if (!ids.length) bad.push("solutions: no cards found on the record pages (solutions/<id>/index.html); the card markup changed, update tools/api-page-fields.js");
ids.forEach(id => solution(id, cards[id], solById[id]));

// actions: each break point's section on /actions/, from its h2 to the next
const act = fs.readFileSync(path.join(ROOT, "actions/index.html"), "utf8");
let levSeen = 0;
for (const v of B.levers) {
  const i = act.indexOf(`<h2 id="${v.id}">`); if (i < 0) { bad.push(`break point ${v.id}: in the API bundle but has no section on /actions/`); continue; }
  levSeen++;
  const sec = act.slice(i, (j => j < 0 ? undefined : j)(act.indexOf("<h2 ", i + 5))).replace(/<figure[\s\S]*?<\/figure>/g, "");
  const paras = lead => [...sec.matchAll(new RegExp(`<p><strong>${lead}:<\\/strong>([\\s\\S]*?)<\\/p>`, "g"))].map(m => PF.strip(m[1]));
  const watchHeld = [v.watch_for, v.watch_for_note];
  paras("Watch for").forEach(t => { const miss = PF.lost(t.replace(/\band \d+ more in the solutions library\b/, ""), watchHeld); if (miss.length) say(`break point ${v.id}`, `"Watch for"`, miss); });
  paras("In practice").forEach(t => { const miss = PF.lost(t, v.example); if (miss.length) say(`break point ${v.id}`, `"In practice"`, miss); });
  const meas = (sec.match(/How to track it: ([^<]*?)\.<\/p>/) || [])[1];
  if (meas) { const miss = PF.lost(PF.strip(meas), v.measure); if (miss.length) say(`break point ${v.id}`, `"How to track it"`, miss); }
  const g = (sec.match(/<h3>Practical guides<\/h3><ul>([\s\S]*?)<\/ul>/) || [])[1];
  if (g) { const miss = PF.lost(PF.strip(g), v.guides); if (miss.length) say(`break point ${v.id}`, `"Practical guides"`, miss); }
}

// fixtures: the comparison itself
const n = bad.length;
solution("fx-a", [{ label: "Who pays", text: "The city budget" }], { page_fields: [] });
solution("fx-b", [{ label: "Who pays", text: "The city budget" }], { page_fields: [{ label: "Who pays", text: "The city budget" }] });
solution("fx-c", [{ label: "How it works", text: "Shade cools a street" }], { how_it_works: "Shade cools a street", page_fields: [] });
solution("fx-d", [{ label: "Fairness and risks", text: "Questions to review: tenure" }], { equity_and_risks: null, page_fields: [] });
const fx = bad.splice(n).map(b => b.split(":")[0]);
if (fx.join() !== "solution fx-a,solution fx-d") bad.push(`fixtures: the comparison misread a fixture (flagged ${fx.join(", ") || "none"}; expected fx-a and fx-d)`);

if (bad.length) { bad.forEach(b => console.error("FAIL", b)); console.error(`api fields check: ${bad.length} problems`); process.exit(1); }
console.log(`api fields check passed: ${ids.length} solution cards and ${levSeen} actions say nothing the partner API record leaves out`);
