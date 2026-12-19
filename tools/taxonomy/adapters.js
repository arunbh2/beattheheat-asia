// Adapters from the site's own record formats to the taxonomy's normalised entities, and back. Existing record ids stay
// authoritative: an entity id is "<collection>:<original id>", and denormalise() finds the original record again
// unchanged. Adapters read; they never write to a source file. A quoted passage must be found, word for word, in the
// field it names, or the adapter refuses the tag.
"use strict";
const fs = require("fs"), path = require("path");
const { ROOT } = require("./lib.js");
const G = require(path.join(ROOT, "tools", "source-gate.js"));
const readJSON = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const pick = (o, dotted) => dotted.split(".").reduce((x, k) => x == null ? x : x[k], o);

const ADAPTERS = {
  // A solution record in the October 2026 research files (the solutions library is built from these).
  solution: {
    files: ["research/2026-10/passive_solutions.json", "research/2026-10/active_solutions.json", "research/2026-10/policy_and_finance_solutions.json"],
    find(id) { for (const f of this.files) { const d = readJSON(f); const list = Object.values(d).find(v => Array.isArray(v) && v[0] && v[0].id) || []; const r = list.find(x => x.id === id); if (r) return { file: f, rec: r }; } return null; },
    entity: (id, { file, rec }) => ({ id: "solution:" + id, collection: "solution", type: "intervention", label: rec.name, originalId: id, source: { file, locator: "id=" + id } })
  },
  // A heat insurance product version (research/2026-12/heat-insurance waves).
  "insurance-product": {
    files: ["research/2026-12/heat-insurance/wave-a/records.json", "research/2026-12/heat-insurance/wave-b/records.json"],
    find(id) { for (const f of this.files) { if (!fs.existsSync(path.join(ROOT, f))) continue; const r = (readJSON(f).products || []).find(x => x.id === id); if (r) return { file: f, rec: r }; } return null; },
    entity: (id, { file, rec }) => ({ id: "insurance-product:" + id, collection: "insurance-product", type: "finance", label: rec.name, originalId: id, source: { file, locator: "products[id=" + id + "]" } })
  },
  // A study staged in a source batch. It counts only once the content check passed.
  study: {
    find(id) { const s = G.get(id); if (!s) return null; return { file: "data/inbox/" + (s.batch || s._batch || "?") + "/sources.json", rec: s }; },
    entity: (id, { file, rec }) => ({ id: "study:" + id, collection: "study", type: "study", label: rec.title, originalId: id, source: { file: batchFile(id) || file, locator: "id=" + id } })
  }
};
function batchFile(id) {
  const dir = path.join(ROOT, "data", "inbox");
  for (const b of fs.readdirSync(dir).sort()) { const f = path.join(dir, b, "sources.json"); if (fs.existsSync(f) && JSON.parse(fs.readFileSync(f, "utf8")).some(s => s.id === id)) return `data/inbox/${b}/sources.json`; }
  return null;
}

function normalise(collection, id) {
  const a = ADAPTERS[collection]; if (!a) throw new Error("no adapter for " + collection);
  const hit = a.find(id); if (!hit) throw new Error(`${collection}:${id} not found in its source files`);
  if (collection === "study" && !G.passed(id)) throw new Error(`study ${id} did not pass the content check`);
  return { entity: a.entity(id, hit), rec: hit.rec, file: hit.file };
}
// Round trip: from an entity back to the untouched original record.
function denormalise(entity) { const [collection, ...rest] = entity.id.split(":"); return ADAPTERS[collection].find(rest.join(":")).rec; }
// A tag rests on words in the record itself (or on a checked term of a staged study).
function quoteIn(collection, rec, field, quote) {
  if (collection === "study") return G.found(rec.id, [quote]);
  const v = pick(rec, field); const text = typeof v === "string" ? v : JSON.stringify(v ?? "");
  return text.toLowerCase().includes(quote.toLowerCase());
}
module.exports = { ADAPTERS, normalise, denormalise, quoteIn, pick };
