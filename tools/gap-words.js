// Common Shade: one wording for a field the sources read do not cover, shared by the solution cards
// (tools/build-solutions.js) and the funding programme cards (tools/build-funding.js), so every section
// says the same thing about what it does not know. It describes the sources read, never the world:
// "not documented" is not "none", "no" or "not published".
"use strict";
const NOT_DOC = "Not documented in the sources read.";
module.exports = { NOT_DOC, gap: cls => `<p class="${cls || "sol-na"}">${NOT_DOC}</p>` };
