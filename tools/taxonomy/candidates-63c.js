// Candidate statements from the reading on heat and health (Phase 6.3C). Nothing here is approved and nothing here is
// published: data/taxonomy/proposals/health-63c.json waits for the Phase 6.4 intake and a named decision.
//   node tools/taxonomy/candidates-63c.js            check every candidate with the graph validators and the source gate
//   node tools/taxonomy/candidates-63c.js --write    refresh the fingerprints and the result of the checks
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..", ".."), FILE = path.join(ROOT, "data/taxonomy/proposals/health-63c.json");
const G = require("./graph-schema-62a.js"), { found } = require("../source-gate.js"), CL = require("../../research/2026-12/phase-63/claims.js").LINES;
const sha = o => crypto.createHash("sha256").update(JSON.stringify(o)).digest("hex").slice(0, 16);
function assess(doc, concepts) {
  concepts = concepts || new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "data/taxonomy/concepts/approved.json"), "utf8")).concepts.map(c => [c.id, c]));
  return doc.statements.map(s => {
    const out = [], c = CL.find(x => x.key === s.evidence);
    if (!c) out.push("no claim with the id " + s.evidence); else if (!found(c.src, c.terms)) out.push("the claim's words were not found by the source check");
    if (c && s.object.id !== "study:" + c.src && s.predicate === "studiedIn") out.push("the study named is not the one the claim rests on");
    if (/^CS-C-/.test(s.subject.id) && !concepts.has(s.subject.id)) out.push(s.subject.id + " is not an approved term");
    if (/^CS-C-/.test(s.object.id) && !concepts.has(s.object.id)) out.push(s.object.id + " is not an approved term");
    if (s.state !== "candidate" || s.decision) out.push("a candidate carries no decision");
    out.push(...G.validate(Object.assign({}, s, { refs: c ? [{ sourceId: c.src, locator: s.locator }] : [] })));
    return { id: s.id, fingerprint: sha([s.subject, s.predicate, s.object, s.claim, s.scope, s.time, s.limitation, c && c.terms]), problems: out };
  });
}
module.exports = { assess, FILE };
if (require.main === module) {
  const doc = JSON.parse(fs.readFileSync(FILE, "utf8")), r = assess(doc); let bad = 0;
  for (const x of r) { if (x.problems.length) bad++; console.log((x.problems.length ? "HELD  " : "ready ") + x.id + (x.problems.length ? ": " + x.problems.join("; ") : "")); }
  if (process.argv.includes("--write")) { doc.statements.forEach((s, i) => { s.fingerprint = r[i].fingerprint; }); fs.writeFileSync(FILE, JSON.stringify(doc, null, 1) + "\n"); }
  console.log(`${r.length} candidates, ${bad} held, 0 approved; ${doc.missing_terms.length} missing terms proposed`); process.exitCode = bad ? 1 : 0;
}
