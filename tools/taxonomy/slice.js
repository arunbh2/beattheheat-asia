// The Prompt 02 end-to-end slice: source record -> adapter -> taxonomy -> validator -> local preview -> JSON extract.
// Three records: a market measure (public shade structures), a finance scheme (VimoSEWA's revised heat policy) and a study
// (street market shades in Pathum Thani). The preview is local only (research/taxonomy-preview/, git-ignored); the JSON
// extract is data/taxonomy/extracts/slice.json, deterministic, with approved concepts only and drafts named as such.
// Run: node tools/taxonomy/slice.js
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), A = require("./adapters.js");
const G = require(path.join(L.ROOT, "tools", "source-gate.js"));

function extract() {
  const T = L.load(), E = L.validateAll(T, { found: G.found });
  if (E.length) throw new Error("validator: " + E.length + " errors; the slice is not extracted\n" + E.join("\n"));
  const by = new Map([...T.approved, ...T.candidates].map(c => [c.id, c])), pub = new Set(T.approved.map(c => c.id));
  const name = id => by.has(id) ? { id, label: by.get(id).label, status: pub.has(id) ? "approved" : "draft (not public)", uri: L.conceptUri(id) } : { id };
  const records = T.entities.filter(e => A.ADAPTERS[e.collection]).map(e => {  // the pilot slice: records read through an adapter (cohort records are classified, not part of the slice)
    const original = A.denormalise(e);
    const tags = T.assignments.filter(a => a.record === e.id);
    const explicit = tags.map(a => a.concept);
    return {
      id: e.id, originalId: e.originalId, collection: e.collection, label: e.label, source: e.source,
      originalUnchanged: JSON.stringify(original) === JSON.stringify(A.normalise(e.collection, e.originalId).rec),
      tags: tags.map(a => ({ concept: name(a.concept), field: a.field, quote: a.quote, status: a.status })),
      inferredAncestors: L.expand([...T.approved, ...T.candidates], explicit).map(name),
      relationships: T.assertions.filter(r => r.subject === e.id || r.object === e.id).map(r => ({ subject: r.subject, predicate: r.predicate, object: by.has(r.object) ? name(r.object) : r.object, certainty: r.certainty, limitation: r.limitation, status: r.status })),
      notTagged: e.collection === "insurance-product" ? ["Trigger: the record says 'not disclosed'.", "Risk carrier: the record says 'not found'."] : []
    };
  });
  const lookups = ["trigger", "protection", "enabling", "hawkers", "UHI", "heat dome"].map(t => ({ term: t, ...L.lookup(T, t) }));
  return { _meta: { what: "Prompt 02 slice extract. Tags and relationships are drafts; no concept here is published until Prompt 03 builds the reviewed public view.", version: T.config.version, integration: T.config.integration }, records, lookups };
}
module.exports = { extract };

if (require.main === module) {
  const x = extract();
  const out = path.join(L.DATA, "extracts", "slice.json"); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, L.ser(x));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Taxonomy slice preview (local)</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:52rem;margin:0 auto;padding:16px;color:#1a1a1a}h2{font-size:1.25rem;margin-top:2rem}li{margin:.25rem 0}.d{color:#6b4e00}code{font-size:.9em}</style>
<p><strong>Local preview, not published.</strong> Draft tags and relationships for three records; nothing here is on the site.</p>
${x.records.map(r => `<h2>${esc(r.label)}</h2><p><code>${esc(r.id)}</code> from <code>${esc(r.source.file)}</code>; original record unchanged: ${r.originalUnchanged ? "yes" : "NO"}</p>
<ul>${r.tags.map(t => `<li>${esc(t.concept.label)} <span class="d">(${esc(t.concept.status)})</span>: “${esc(t.quote)}” in <code>${esc(t.field)}</code></li>`).join("")}</ul>
${r.inferredAncestors.length ? `<p>Inferred from the hierarchy, not tagged: ${r.inferredAncestors.map(a => esc(a.label)).join(", ")}</p>` : ""}
${r.relationships.length ? `<ul>${r.relationships.map(a => `<li>${esc(a.predicate)} → ${esc(a.object.label || a.object)} (${esc(a.certainty)}; ${esc(a.limitation)})</li>`).join("")}</ul>` : ""}
${r.notTagged.length ? `<p>Not tagged: ${r.notTagged.map(esc).join(" ")}</p>` : ""}`).join("\n")}
<h2>Lookups</h2><ul>${x.lookups.map(l => `<li><strong>${esc(l.term)}</strong>: ${esc(l.state)}${l.senses ? " - " + l.senses.map(s => esc(s.sense)).join(" | ") : l.concept ? " - " + esc(l.concept) : ""}</li>`).join("")}</ul></html>\n`;
  const prev = path.join(L.ROOT, "research", "taxonomy-preview", "slice.html"); fs.mkdirSync(path.dirname(prev), { recursive: true }); fs.writeFileSync(prev, html);
  console.log(`slice: ${x.records.length} records -> data/taxonomy/extracts/slice.json; preview research/taxonomy-preview/slice.html`);
}
