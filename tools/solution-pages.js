// Common Shade: the solutions library's built cards, for the checks and the API bundle. Since Phase 5.25 each
// record has its own page (/solutions/<id>/) and the landing page shows summaries; the card on a record page sits
// between <!--card--> markers. cardsHtml() joins every card in the library's order (solutions/index.json), so a check
// that once read the one long page reads exactly what the record pages show. Reads built files only.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
function index() { const f = path.join(ROOT, "solutions", "index.json"); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : { items: [] }; }
function card(id) {
  const f = path.join(ROOT, "solutions", id, "index.html"); if (!fs.existsSync(f)) return "";
  const m = fs.readFileSync(f, "utf8").match(/<!--card-->([\s\S]*?)<!--\/card-->/); return m ? m[1].replace(/^<details class="sol" open/, '<details class="sol"') : "";
}
const cardsHtml = () => index().items.map(e => card(e.id)).join("\n");
module.exports = { index, card, cardsHtml };
