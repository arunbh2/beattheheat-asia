// Common Shade: how public money can reach a heat action, for the national workbook (/plan/national/), the country
// pages' "Heat resilience, stage by stage", the print sheets, llms-full.txt and the partner API. The brief is
// briefs/national-workbook-100x-prompt.md (Phases 1 and 2).
//   country(slug)  the country's lines from data/national/money.json, each gated through tools/source-gate.js found():
//                  a line shows only when every term it names was found; the rest are held and named
//   cofog()        Common Shade's COFOG reading per lever, shown only once Eurostat's manual passed with its names
//   pefa()         the PEFA climate questions, shown only once the framework passed with its indicator names
//   costs(slug)    the unit-cost library for a country (data/static/heat-unit-costs-<slug>.json), shown only once
//                  every registry entry it reads from passed with its licence
//   fixtures       cases the check replays (a fund not naming heat, a held line)
// Nothing here ranks, scores or compares countries, and no figure is filled in for a team.
"use strict";
const fs = require("fs"), path = require("path");
const G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");
const FILE = path.join(ROOT, "data", "national", "money.json");
const KINDS = {
  fund: "Where money sits",
  law: "As the law reads",
  calendar: "When the budget is made",
  code: "Where it sits in the accounts",
  recurrent: "Running costs"
};
const HEAT = { named: "Heat named in the rules read", "not-named": "Heat is not named in the rules read" };
const NONE = "Not found in the sources read.";

const load = () => JSON.parse(fs.readFileSync(FILE, "utf8"));
const shown = l => l.sources.every(s => G.found(s.id, s.terms));
const src = s => { const g = G.get(s.id) || {}; return { id: s.id, title: g.title || "", publisher: g.publisher || "", year: g.year || "", url: g.read || g.url || "" }; };

function gate(lines) {
  const out = [], held = [];
  for (const l of lines || []) (shown(l) ? out : held).push(l);
  return { lines: out.map(l => ({ kind: l.kind, heat: l.heat || "", recurrent: l.recurrent || "", text: l.text, sources: l.sources.map(src) })), held: held.map(l => l.text.slice(0, 70)) };
}
function country(slug, data) {
  const D = data || load(), g = gate((D.countries || {})[slug]);
  const by = {}; for (const k of Object.keys(KINDS)) by[k] = g.lines.filter(l => l.kind === k);
  return { slug, examined: D.examined, lines: g.lines, by, held: g.held };
}
function cofog(data) {
  const D = (data || load()).cofog;
  const s = G.get(D.source);
  if (!s || !s.ok) return null;
  return { about: D.about, levers: D.levers, source: src({ id: D.source }) };
}
function pefa(data) {
  const D = (data || load()).pefa;
  const qs = D.questions.filter(q => G.found(D.source, [q.term]));    // each question shows once its indicator's words were found
  if (!qs.length) return null;
  return { about: D.about, questions: qs.map(q => ({ indicator: q.label, q: q.q })), held: D.questions.length - qs.length, source: src({ id: D.source }) };
}
function costs(slug) {
  const f = path.join(ROOT, "data", "static", `heat-unit-costs-${slug}.json`);
  if (!fs.existsSync(f)) return null;
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  const ok = d.feeds.every(x => { const s = G.get(x.source); return s && s.ok; });
  return ok ? d : { held: true, feeds: d.feeds.map(x => x.source) };
}
const HELD_COSTS = slug => { const c = costs(slug); return c && c.held ? c.feeds : []; };

// replayed by tools/check-national-scaffold.js; never published
const fixtures = {
  fundNotNamingHeat: { kind: "fund", heat: "not-named", text: "A fixture fund that lists floods and drought only.", sources: [] },
  heldLine: { kind: "fund", text: "A fixture line whose term was never found.", sources: [{ id: "nw-in-fc16", terms: ["a term no source holds, for the fixture"] }] }
};

module.exports = { KINDS, HEAT, NONE, FILE, load, country, cofog, pefa, costs, HELD_COSTS, gate, fixtures };
