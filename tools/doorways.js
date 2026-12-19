"use strict";
// Doorways (Phases 6.1 and 6.2): one shared resolver for the next steps a page offers from its own content.
// Two kinds, kept apart and never counted as evidence or as classified records:
//   1. provenance links: a term of the heat taxonomy leads to the Common Shade page its own definition was drawn from
//      (its refs name a site file and, where there is one, a record id); the anchor is checked against the data here and
//      against the built page by tools/check-doorways.js;
//   2. editorial doorways: data/site/doorways.json names, page by page, one to three questions a reader may have next,
//      each with the page that answers it and why. They are navigation among pages already public.
// The switch is data/site/doorways.json "on": false (or a missing or unreadable file) removes every block, leaves the
// taxonomy itself public, and links to nothing that is not built.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const MANIFEST = path.join(ROOT, "data", "site", "doorways.json");
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const listOf = d => Array.isArray(d) ? d : Object.values(d).find(Array.isArray) || [];
const idsIn = f => { try { return new Set(listOf(read(f)).map(x => x && x.id).filter(Boolean)); } catch (e) { return new Set(); } };

// a site file a term was drawn from, and the public page that shows it; byId: the page has an anchor per record id
const SOURCES = {
  "data/core/GLOSSARY.json": { page: "/glossary/", byId: true, say: "the glossary entry" },
  "data/core/LOOPS.json": { page: "/loops/", byId: true, say: "the vicious cycle on the map" },
  "data/core/LEVERS.json": { page: "/actions/", byId: true, say: "the action and its break points" },
  "data/core/SYSTEMS.json": { page: "/the-web/", byId: true, say: "the system in the web of consequences" },
  "data/core/AT_RISK.json": { page: "/who-is-at-risk/", byId: true, say: "who is at risk, and why" },
  "data/core/ACTION_SETTINGS.json": { page: "/practical-actions/", byId: true, say: "practical actions in this setting" },
  "data/site/equity-taxonomy.json": { page: "/heat-health-and-equity/", byId: true, ids: f => { const d = read(f); return new Set(["people", "provisions", "status"].flatMap(k => listOf(d[k] || []).map(x => x.id))); }, fallback: "#taxonomy", say: "the health and equity definitions" },
  "data/site/signals.json": { page: "/signals/", say: "how Signals follows commitments step by step" },
  "data/heat-economy/protections.json": { page: "/heat-economy/who-keeps-it-running/", say: "who decides, pays and maintains a protection" },
  "tools/heat-economy.js": { page: "/heat-economy/where-costs-land/", say: "where heat's costs land" },
  "living-knowledge/lk-core.js": { page: "/living-knowledge/conditions/", say: "what lets people use a local practice" },
  "data/living-knowledge/practices.json": { page: "/living-knowledge/", say: "documented local practices" },
  "living-knowledge/index.html": { page: "/living-knowledge/", say: "documented local practices" },
  "research/2026-10/active_solutions.json": { page: "/solutions/", say: "the solutions library" },
  "research/2026-10/passive_solutions.json": { page: "/solutions/", say: "the solutions library" },
  "solutions/library-core.js": { page: "/solutions/", say: "the solutions library" },
  "data/site/heat-futures.json": { page: "/heat-futures/", say: "projected hot days and nights by city" },
  "wet-bulb-wall/wetbulb-core.js": { page: "/wet-bulb-wall/", say: "the wet-bulb wall" },
  "urban-heat-risk/uhr-core.js": { page: "/plan/field-check/", say: "the shade person-time exercise", fallback: "#shade-time" },
  "data/funding/README.md": { page: "/heat-economy/money/", say: "the funding landscape" },
  "data/national/money.json": { page: "/plan/national/", say: "the national heat plan workbook" },
  "data/evidence/README.md": { page: "/evidence-map/", say: "the evidence map" },
  "data/core/ORG_ROLES.json": { page: "/heat-network/", say: "who is working on heat" },
  "data/core/PLAN_CONTINUITY.json": { page: "/plan/", say: "planning a response" },
  "data/core/PLAN_PHASES.json": { page: "/plan/", say: "planning a response" },
  "data/core/PLAN_MECHANISMS.json": { page: "/plan/", say: "planning a response" },
  "data/core/ACTION_HORIZONS.json": { page: "/practical-actions/", say: "practical actions by time horizon" },
  "research/2026-12/kiln-heat/claims.json": { page: "/kiln-heat/", say: "the brick kiln guide" },
  "research/2026-12/urban-heat-risk/README.md": { page: "/paying-when-heat-strikes/", say: "who carries heat risk" }
};
// a term drawn from a page leads to that page itself
const pageOf = f => /(^|\/)index\.html$/.test(f) ? "/" + f.replace(/index\.html$/, "") : null;

function termLinks(c) {
  const out = [], seen = new Set();
  for (const r of c.refs || []) {
    const sid = r.sourceId || r.s || ""; if (!sid.startsWith("site:")) continue;
    const f = sid.slice(5), at = r.locator || r.at || "";
    let url = null, say = null;
    const direct = pageOf(f);
    if (direct) { url = direct; say = "the page this term comes from"; }
    else if (SOURCES[f]) {
      const S = SOURCES[f], id = (at.match(/^id=([\w-]+)$/) || [])[1];
      if (S.byId && id) { const ids = S.ids ? S.ids(f) : idsIn(f); url = ids.has(id) ? `${S.page}#${id}` : S.page + (S.fallback || ""); }
      else url = S.page + (S.fallback || "");
      say = S.say;
    }
    if (!url || seen.has(url.split("#")[0])) continue;
    seen.add(url.split("#")[0]); out.push({ url, say });
  }
  return out.slice(0, 3);
}

// the editorial manifest, with its switch
function manifest(file = MANIFEST) {
  let m; try { m = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return { on: false, why: "no readable data/site/doorways.json", pages: {} }; }
  if (m.on !== true) return { on: false, why: "the switch is off", pages: {} };
  return { on: true, pages: m.pages || {}, terms: m.terms !== false, rules: m.rules || [], adapters: m.adapters || {} };
}
// adapters: entries derived from a record's own fields, never guessed (the record names its country, domain or group)
const ADAPTERS = {
  "living-knowledge": cfg => {
    const out = {}, D = path.join(ROOT, "data", "living-knowledge");
    const list = f => { try { return listOf(JSON.parse(fs.readFileSync(path.join(D, f), "utf8"))); } catch (e) { return []; } };
    const dom = d => cfg.domains && cfg.domains[d] ? [Object.assign({ why: `The record's domain is ${d}; this page reads that domain across Common Shade.` }, cfg.domains[d])] : [];
    for (const p of list("practices.json")) {
      if (p.status !== "published") continue;
      const seen = new Set(), entries = [];
      for (const pl of p.places || []) { const c = cfg.countries && cfg.countries[pl.country]; if (!c || seen.has(c[0])) continue; seen.add(c[0]);
        entries.push({ ask: `What else is documented for heat in ${c[1]}?`, say: `Read the ${c[1].replace(/^the /, "")} heat snapshot`, to: `/countries/${c[0]}/`, why: `The record names a place in ${c[1]}.` }); }
      out[`living-knowledge/${p.id}`] = { entries: dom(p.domain).concat(entries), limit: cfg.limit };
    }
    for (const f of list("families.json")) out[`living-knowledge/family/${f.id}`] = { entries: dom(f.domain), limit: cfg.limit };
    for (const [g, e] of Object.entries(cfg.groups || {})) out[`living-knowledge/for/${g}`] = { entries: [Object.assign({ why: `A page for the reader group this view is written for.` }, e)], limit: cfg.limit };
    return out;
  }
};
// every page's candidate entries: its own, then matching rules, then adapters (resolve keeps at most three)
function plan(M) {
  const by = {};
  const add = (slug, cfg) => { const b = by[slug] = by[slug] || { entries: [], limit: null }; b.entries.push(...(cfg.entries || [])); b.limit = b.limit || cfg.limit || null; };
  Object.entries(M.pages || {}).forEach(([slug, cfg]) => add(slug, cfg));
  const rules = (M.rules || []).map(r => ({ re: new RegExp(r.match), r }));
  const adapted = {};
  Object.entries(M.adapters || {}).forEach(([k, cfg]) => { if (ADAPTERS[k]) Object.assign(adapted, ADAPTERS[k](cfg)); });
  return { by, rules, adapted, for(slug) {
    const own = by[slug] ? [by[slug]] : [], ruled = rules.filter(x => x.re.test(slug)).map(x => x.r), ad = adapted[slug] ? [adapted[slug]] : [];
    const all = own.concat(ruled, ad); if (!all.length) return null;
    return { entries: all.flatMap(c => c.entries || []), limit: (all.find(c => c.limit) || {}).limit || null };
  } };
}
// a page's doorways, with every rule applied; exists(url) says whether a page is built and public
function resolve(slug, entries, exists, ownLinks = new Set()) {
  const self = "/" + slug.replace(/^\/|\/$/g, "") + "/", kept = [], skipped = [], seen = new Set();
  for (const e of entries || []) {
    const base = String(e.to || "").split("#")[0].split("?")[0];
    const why = !e.ask || !e.to || !e.why ? "incomplete entry (needs ask, to and why)"
      : !base.startsWith("/") ? "not a page of the site"
      : base === self ? "links to itself"
      : seen.has(base) ? "duplicate target"
      : !exists(base) ? "target is not a built public page"
      : ownLinks.has(base) && !e.keep ? "the page already links there in its own words"
      : null;
    if (why) { skipped.push({ to: e.to, why }); continue; }
    seen.add(base); kept.push(e);
  }
  return { kept: kept.slice(0, 3), skipped: skipped.concat(kept.slice(3).map(e => ({ to: e.to, why: "more than three" }))) };
}
module.exports = { SOURCES, ADAPTERS, termLinks, manifest, plan, resolve, MANIFEST };
