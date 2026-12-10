// Common Shade: what a person reads on a card, as plain text, so the partner API (tools/build-api-bundle.js) can carry
// the same words and tools/check-api-fields.js can confirm it never carries fewer. Shared by both, so the builder and
// the check read a card the same way. A word here is three or more letters or digits, lower-cased; source links,
// labels and notes on the card count, because a reader sees them.
"use strict";
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", rsquo: "'", lsquo: "'", nbsp: " ", rarr: "→", ndash: "–", mdash: "—" };
const strip = s => String(s).replace(/<[^>]+>/g, " ").replace(/&([a-z#0-9]+);/gi, (m, e) => ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : (/^#\d+$/.test(e) ? String.fromCodePoint(+e.slice(1)) : " ")).replace(/\s+/g, " ").trim();
const words = s => new Set((String(s).toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}\p{N}]{3,}/gu) || []));
// every value an API record holds, flattened to text (keys are not words a reader sees)
const flat = v => v == null ? "" : typeof v !== "object" ? String(v) : Array.isArray(v) ? v.map(flat).join(" ") : Object.values(v).map(flat).join(" ");
const lost = (pageText, apiValue) => { const have = words(flat(apiValue)); return [...words(pageText)].filter(w => !have.has(w)); };
const key = label => label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
// the solution cards on /solutions/: { id: [{ label, field, text }] } in card order
function solutionCards(html) {
  const out = {};
  String(html).split(/(?=<details class="sol[ "])/).forEach(c => {
    const m = c.match(/^<details class="sol" id="([^"]+)"/); if (!m) return;
    out[m[1]] = c.split("<h4>").slice(1).map(p => { const label = strip(p.slice(0, p.indexOf("</h4>")));
      return { label, field: key(label), text: strip(p.slice(p.indexOf("</h4>") + 5).split(/<div class="sol-f|<details class="sol-use|<p class="sol-go/)[0]) }; });
  });
  return out;
}
// the API field that already answers each card heading; headings not listed have no structured field
const SOLUTION_FIELD = { "How it works": "how_it_works", "What makes it work": "works_if", "What could stop it": "stops_it", "Fairness and risks": "equity_and_risks",
  "Rough cost": "cost", "What it has done": "evidence", "Evidence": "evidence", "Where it has been tried": "examples", "Known, inferred, uncertain": "uncertainty" };
module.exports = { strip, words, flat, lost, key, solutionCards, SOLUTION_FIELD };
