// Common Shade: one wording for a field the sources read do not cover, shared by the solution cards
// (tools/build-solutions.js) and the funding programme cards (tools/build-funding.js), so every section
// says the same thing about what it does not know. It describes the sources read, never the world:
// "not documented" is not "none", "no" or "not published".
"use strict";
const NOT_DOC = "Not documented in the sources read.";
// an action (/actions/) with no side effect documented for itself: said on the page, in llms-full.txt and in the partner API
const NO_WATCH = { text: "No side effect is documented for this action itself in the sources read so far.", see: "What could stop it, its limits and its trade-offs are recorded on the cards of the linked solutions:", more: n => `and ${n} more in the solutions library` };
module.exports = { NOT_DOC, NO_WATCH, gap: cls => `<p class="${cls || "sol-na"}">${NOT_DOC}</p>` };
