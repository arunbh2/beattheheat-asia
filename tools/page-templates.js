// Common Shade: which of the five page templates each route uses (Phase 2, December 2026). See docs/design-system.md.
//
// Five templates, chosen by the reader's primary task:
//   editorial  read an argument                         (Anton title, Newsreader lead, a reading column with a contents rail)
//   dashboard  understand a place or a pattern now       (a place or question as title, status first, one local rail)
//   database   find or inspect a record                  (functional title, labelled search and count in the first screen)
//   tool       make a choice or produce an output        (functional title, the first decision in the first screen)
//   directory  decide which opportunity to pursue        (functional title, views and search near the title, listings)
// The four hubs (/understand/, /act/, /fund/, /evidence/) are navigation indexes with their own treatment, not a sixth
// template. Everything else is a named exception (the homepage, the story, maps, games, print sheets, hand-overs) or a
// route that belongs to a template and has not been moved to it yet ("planned").
//
// Rules are resolved specific route first, then families in order; a route matched by two families is an overlap and
// `node tools/check-page-templates.js` fails on it, as it does on an unmatched public page. A template is never
// inferred from a headline, a count, the DOM or the address at run time: it is read here, at build time, by
// tools/build-nav.js, which writes data-cs-template (and data-cs-variant) on <main> of every route marked "migrated".
//
//   node tools/page-templates.js            prints the inventory as a table
//   node tools/page-templates.js --write    writes it as JSON and Markdown to a temporary folder outside the site
"use strict";
const fs = require("fs"), path = require("path"), os = require("os");
const ROOT = path.join(__dirname, "..");

const TEMPLATES = ["editorial", "dashboard", "database", "tool", "directory"];

// status: "migrated" (built to its template this phase: the marker is written), "planned" (belongs to the template, still
// on the shared shell), "hub" (a navigation index), "exception" (keeps its own layout, with the reason).
// first: the first useful element on the page, as a selector, for the inventory and the browser check.
const ROUTES = {
  "/understand/cooling-trap/": { template: "editorial", variant: "lens", status: "migrated", builder: "tools/build-system-lenses.js", first: "main h1", ref: true },
  "/understand/food-and-agriculture/": { template: "editorial", variant: "lens", status: "migrated", builder: "tools/build-system-lenses.js", first: "main h1" },
  "/fund/public-finance/": { template: "editorial", variant: "lens", status: "migrated", builder: "tools/build-fund-lenses.js", first: "main h1" },
  "/fund/banks-regulators/": { template: "editorial", variant: "lens", status: "migrated", builder: "tools/build-fund-lenses.js", first: "main h1" },
  "/fund/private-capital/": { template: "editorial", variant: "lens", status: "migrated", builder: "tools/build-fund-lenses.js", first: "main h1" },
  "/signals/": { template: "dashboard", variant: "feed", status: "migrated", builder: "tools/build-signals.js", first: "#edition" },
  "/evidence-map/": { template: "dashboard", variant: "evidence", status: "migrated", builder: "tools/build-pages.js", first: "#evm-filter" },
  "/sources/": { template: "database", variant: "sources", status: "migrated", builder: "tools/build-sources.js", first: "#refs-search", ref: true },
  "/resources/heat-action-plans/india/": { template: "database", variant: "archive", status: "migrated", builder: "tools/build-hap-archive.js", first: "[data-hap-q]" },
  "/solutions/": { template: "database", variant: "intervention", status: "migrated", builder: "tools/build-solutions.js", first: "#sol-q" },
  "/heat-network/": { template: "database", variant: "organisation", status: "migrated", builder: "tools/build-heat-network.js", first: "[name=q]" },
  "/heat-tools/": { template: "tool", variant: "finder", status: "migrated", builder: "tools/build-heat-tools.js", first: "input[name=decision]", ref: true },
  "/my/": { template: "tool", variant: "workspace", status: "migrated", builder: "tools/build-my.js", first: "main h1" },
  "/plan/": { template: "tool", variant: "workbook", status: "migrated", builder: "plan/index.html (hand-written)", first: "[data-plan-start]" },
  "/opportunities/": { template: "directory", variant: "opportunities", status: "migrated", builder: "tools/build-opportunities.js", first: "[data-f=q]", ref: true },
  "/heat-economy/money/": { template: "directory", variant: "funding", status: "migrated", builder: "tools/build-economy.js", first: "[data-lf]" },
  "/understand/": { template: null, variant: "hub", status: "hub", builder: "tools/build-pages.js", first: "main h1", reason: "Navigation index for Understand (nav.json tier 2 list), not a sixth template" },
  "/act/": { template: null, variant: "hub", status: "hub", builder: "tools/build-pages.js", first: "main h1", reason: "Navigation index for Act" },
  "/fund/": { template: null, variant: "hub", status: "hub", builder: "tools/build-pages.js", first: "main h1", reason: "Navigation index for Fund" },
  "/evidence/": { template: null, variant: "hub", status: "hub", builder: "tools/build-pages.js", first: "main h1", reason: "Navigation index for Evidence" },
  "/": { template: null, status: "exception", builder: "tools/build-home.js", reason: "Homepage: map-first composition, Heat Clock and sector figures are protected" },
  "/story/": { template: null, status: "exception", builder: "tools/build-static.js", reason: "The five-act story and the interactive map, with its own opening type and deep links" },
  "/atlas/": { template: null, status: "exception", builder: "tools/build-pages.js", reason: "Full-screen map: the drawing area keeps its own layout" },
  "/heat-assembly/": { template: null, status: "exception", builder: "tools/build-pages.js", reason: "A game with its own stage" },
  "/intersections/": { template: null, status: "exception", builder: "tools/build-intersections.js", reason: "A simulation with its own stage" },
  "/wet-bulb-wall/": { template: null, status: "exception", builder: "tools/build-wet-bulb-wall.js", reason: "Interactive chart: the drawing area keeps its own layout" },
  "/heat-futures/": { template: null, status: "exception", builder: "tools/build-heat-futures.js", reason: "Interactive chart: the drawing area keeps its own layout" },
  "/how-heat-is-reported/": { template: null, status: "exception", builder: "tools/build-media.js", reason: "Its own explorer and language-specific typography (Arabic, Sinhala, Thai titles)" },
  "/print/": { template: "database", status: "planned", builder: "tools/build-print.js", first: "main h1" },
  "/cities/": { template: "database", variant: "places", status: "planned", builder: "tools/build-static.js", first: "main h1" },
  "/countries/": { template: "database", variant: "places", status: "planned", builder: "tools/build-static.js", first: "main h1" },
  "/heat-economy/businesses/": { template: "database", status: "planned", builder: "tools/build-heat-businesses.js", first: "main h1" },
  "/living-knowledge/": { template: "database", status: "planned", builder: "tools/build-living-knowledge.js", first: "main h1" },
  "/plan/national/": { template: "tool", variant: "workbook", status: "planned", builder: "tools/build-national-scaffold.js", first: "main h1" },
  "/heat-economy/work-it-through/": { template: "tool", status: "planned", builder: "tools/build-heat-economy.js", first: "main h1" },
  "/paying-when-heat-strikes/insurance/tools/": { template: "tool", status: "planned", builder: "tools/build-heat-insurance.js", first: "main h1" },
  "/opportunities/coverage/": { template: "editorial", status: "planned", builder: "tools/build-opportunities.js", first: "main h1" },
  "/signals/all/": { template: "database", variant: "feed", status: "planned", builder: "tools/build-signals.js", first: "main h1" },
  "/sources/open-data/": { template: "dashboard", status: "planned", builder: "tools/build-open-data.js", first: "main h1" },
  "/whats-new/": { template: "editorial", variant: "briefing", status: "planned", builder: "tools/build-sof.js", first: "main h1" },
  "/news/": { template: "dashboard", variant: "feed", status: "planned", builder: "news/index.html (hand-written)", first: "main h1" },
  "/glossary/": { template: "database", status: "planned", builder: "tools/build-pages.js", first: "main h1" },
  "/actions/": { template: "database", status: "planned", builder: "tools/build-pages.js", first: "main h1" },
  "/resources/": { template: "database", status: "planned", builder: "tools/build-pages.js", first: "main h1" },
  "/resources/heat-action-plans/": { template: "database", variant: "archive", status: "planned", builder: "tools/build-hap-archive.js", first: "main h1" },
  "/join/": { template: "tool", status: "planned", builder: "tools/build-pages.js", first: "main h1" },
  "/growing/": { template: "dashboard", status: "planned", builder: "tools/build-growing.js", first: "main h1" },
  "/paths/": { template: "editorial", variant: "path", status: "planned", builder: "tools/build-static.js", first: "main h1" },
};

// families, in order: the first that matches wins; a second match is reported as an overlap
const FAMILIES = [
  { name: "heat taxonomy", re: /^\/evidence\/heat-taxonomy\/(?:[a-z]+\/(?:[A-Za-z0-9-]+\/)?)?$/, template: "database", variant: "vocabulary", status: "planned", builder: "tools/build-heat-taxonomy.js", first: "main h1" },
  { name: "The Heat Finance Lab", re: /^\/fund\/heat-finance-lab\/(?:[a-z0-9-]+\/){0,2}$/, template: "tool", variant: "course", status: "migrated", builder: "tools/build-heat-finance-lab.js", first: "main h1" },
  { name: "land, water and heat guide", re: /^\/cities\/land-water-and-heat\/$/, template: "tool", variant: "assessment", status: "planned", builder: "tools/build-land-water.js", first: "main h1" },
  { name: "money in time and who can act", re: /^\/when-the-rains-fail\/(money-in-time|who-can-act)\/$/, template: "tool", status: "planned", builder: "tools/build-money-in-time.js", first: "main h1" },
  { name: "cluster plan and recovery", re: /^\/when-the-rains-fail\/(cluster-plan|recovery)\/$/, template: "tool", status: "planned", builder: "tools/build-cluster-plan.js", first: "main h1" },
  { name: "will it work here", re: /^\/plan\/will-it-work-here\/$/, template: "tool", status: "planned", builder: "tools/build-will-it-work.js", first: "main h1" },
  { name: "when the rains fail", re: /^\/when-the-rains-fail\/(making-a-living\/|maharashtra\/)?$/, template: "editorial", variant: "brief", status: "planned", builder: "tools/build-rains-fail.js", first: "main h1" },
  { name: "what is changing for you", re: /^\/what-is-changing\/$/, template: "tool", variant: "assessment", status: "planned", builder: "tools/build-what-is-changing.js", first: "main h1" },
  { name: "field check", re: /^\/plan\/field-check\/$/, template: "tool", variant: "assessment", status: "planned", builder: "tools/build-field-check.js", first: "main h1" },
  { name: "heat investment assessment", re: /^\/plan\/investment\/(?:[a-z-]+\/){0,2}$/, template: "tool", variant: "assessment", status: "planned", builder: "tools/build-heat-investment.js", first: "main h1" },
  { name: "city dossier", re: /^\/cities\/[a-z]+\/$/, template: "dashboard", variant: "city", status: "migrated", builder: "tools/build-static.js page() + tools/city-dossier.js", first: ".dz-pill" },
  { name: "city ecosystem profile", re: /^\/cities\/[a-z]+\/who-is-doing-what\/$/, template: "editorial", variant: "place", status: "planned", builder: "tools/build-city-ecosystem.js", first: "main h1" },
  { name: "opportunity detail", re: /^\/opportunities\/(?:car|opp)-[a-z0-9-]+\/$/, template: "directory", variant: "detail", status: "migrated", builder: "tools/build-opportunities.js", first: "main h1" },
  { name: "country snapshot", re: /^\/countries\/[a-z-]+\/$/, template: "dashboard", variant: "country", status: "planned", builder: "tools/build-static.js", first: "main h1" },
  { name: "India atlas", re: /^\/atlas\/india\//, template: null, status: "exception", builder: "tools/build-atlas-india.js", reason: "District map and tables: the drawing area keeps its own layout" },
  { name: "printable sheet", re: /^\/print\/[^/]+\/$/, template: null, status: "exception", builder: "tools/build-print.js and section builders", reason: "A4 sheet: print layout with its own footer, never application chrome" },
  { name: "printable worksheet", re: /^\/[a-z-]+\/(worksheet|check)\/$/, template: null, status: "exception", builder: "tools/setting-playbook.js, tools/build-disability-heat.js", reason: "A printable worksheet or check: print layout" },
  { name: "solution record", re: /^\/solutions\/(?:passive|active|nonphysical|system|sx)_[a-z0-9_]+\/$/, template: "database", variant: "record", status: "planned", builder: "tools/build-solutions.js", first: "main h1" },
  { name: "solutions pathways", re: /^\/solutions\/together\/$/, template: "database", variant: "directory", status: "planned", builder: "tools/build-solutions.js", first: "main h1" },
  { name: "solutions directory", re: /^\/solutions\/all\/(?:\d+\/)?$/, template: "database", variant: "directory", status: "planned", builder: "tools/build-solutions.js", first: "main h1" },
  { name: "tool profile", re: /^\/heat-tools\/[a-z0-9_]+\/$/, template: "database", variant: "record", status: "planned", builder: "tools/build-heat-tools.js", first: "main h1" },
  { name: "business profile", re: /^\/heat-economy\/businesses\/[^/]+\/$/, template: "database", variant: "record", status: "planned", builder: "tools/build-heat-businesses.js", first: "main h1" },
  { name: "heat economy tab", re: /^\/heat-economy\/[a-z-]+\/$/, template: "editorial", status: "planned", builder: "tools/build-economy.js and tab builders", first: "main h1" },
  { name: "heat economy money section", re: /^\/heat-economy\/money\/[a-z-]+\/$/, template: null, status: "exception", builder: "tools/moved.js", reason: "Hand-over to Heat Opportunities (noindex): no page of its own" },
  { name: "living knowledge page", re: /^\/living-knowledge\/.+\/$/, template: "editorial", variant: "practice", status: "planned", builder: "tools/build-living-knowledge.js", first: "main h1" },
  { name: "insurance hub page", re: /^\/paying-when-heat-strikes\/insurance\/(?:[a-z-]+\/)?$/, template: "editorial", status: "planned", builder: "tools/build-heat-insurance.js", first: "main h1" },
  { name: "Signals monthly briefing", re: /^\/signals\/\d{4}-\d{2}\/$/, template: "editorial", variant: "briefing", status: "planned", builder: "tools/build-signals.js", first: "main h1" },
  { name: "State of the field edition", re: /^\/whats-new\/\d{4}-\d{2}\/$/, template: "editorial", variant: "briefing", status: "planned", builder: "tools/build-sof.js", first: "main h1" },
  { name: "role path", re: /^\/paths\/[a-z]+\/$/, template: "editorial", variant: "path", status: "planned", builder: "tools/build-static.js", first: "main h1" },
  { name: "policy brief", re: /^\/briefs\/(?:[a-z-]+\/)?$/, template: "editorial", variant: "briefing", status: "planned", builder: "tools/build-brief-*.js", first: "main h1" },
  { name: "Understand or Act lens", re: /^\/(?:understand|act)\/[a-z-]+\/$/, template: "editorial", variant: "lens", status: "planned", builder: "tools/build-esg-workplace.js, tools/build-csr.js", first: "main h1" },
  { name: "setting guide", re: /^\/(?:factory|market|construction|kiln)-heat\/$/, template: "editorial", variant: "guide", status: "planned", builder: "tools/setting-playbook.js", first: "main h1" },
  { name: "decision page", re: /^\/(?:cooling-options|practical|practical-actions|worked-plans|build|heat-risk-assessment|community-cooling-spaces|heat-and-disability|use-with-ai)\/$/, template: "tool", status: "planned", builder: "section builders", first: "main h1" },
  { name: "reference page", re: /^\/(?:cite|approach|privacy|corrections|for-ai|brand|guide|together|loops|the-web)\/$/, template: "editorial", variant: "reference", status: "planned", builder: "section builders", first: "main h1" },
  { name: "editorial page", re: /^\/[a-z0-9-]+\/$/, template: "editorial", status: "planned", builder: "section builders", first: "main h1" },
];

// public routes: every index.html the site walkers count (tools/check-weight.js), plus the homepage and the story
function routes() {
  const out = [], moved = require("./moved.js");
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "research" || e.name === "tools" || e.name === "workers" || e.name === "kg") continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "index.html") {
        const rel = path.relative(ROOT, dir).split(path.sep).join("/");
        out.push({ route: rel ? `/${rel}/` : "/", file: path.relative(ROOT, p), moved: moved.isMoved(path.relative(ROOT, p)) });
      }
    }
  })(ROOT);
  return out.sort((a, b) => a.route.localeCompare(b.route));
}

// one route -> its rule, with any overlap among families named
function classify(route, moved) {
  if (moved) return { template: null, status: "exception", builder: "tools/moved.js", reason: "Hand-over to another address (noindex)", rule: "moved" };
  if (ROUTES[route]) return Object.assign({ rule: "route" }, ROUTES[route]);
  const hits = FAMILIES.filter(f => f.re.test(route));
  if (!hits.length) return null;
  const r = Object.assign({ rule: hits[0].name }, hits[0]);
  delete r.re;
  // the last family is a catch-all for one-level pages; a second hit on it is expected, not an overlap
  const others = hits.slice(1).filter(f => f.name !== "editorial page");
  if (others.length) r.overlap = others.map(f => f.name);
  return r;
}

const marker = (route) => {
  const r = ROUTES[route] || FAMILIES.find(f => f.re.test(route));
  if (!r || r.status !== "migrated" || !r.template) return null;
  return { template: r.template, variant: r.variant || "" };
};

function inventory() {
  return routes().map(({ route, file, moved }) => {
    const c = classify(route, moved) || { template: null, status: "unmatched" };
    return { route, file, builder: c.builder || "", template: c.template || "", variant: c.variant || "", status: c.status, first: c.first || "", rule: c.rule || "", reason: c.reason || "", overlap: c.overlap || [] };
  });
}

module.exports = { TEMPLATES, ROUTES, FAMILIES, routes, classify, marker, inventory };

if (require.main === module) {
  const inv = inventory(), by = {};
  for (const r of inv) { const k = r.status === "hub" ? "hub" : `${r.template || "-"}:${r.status}`; by[k] = (by[k] || 0) + 1; }
  if (process.argv.includes("--write")) {
    const dir = path.join(os.tmpdir(), "common-shade-design");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "inventory.json"), JSON.stringify(inv, null, 1));
    const md = ["# Route inventory (generated, local only)", "", "| Route | Builder | Template | Variant | First useful element | Status |", "|---|---|---|---|---|---|",
      ...inv.map(r => `| ${r.route} | ${r.builder} | ${r.template || "-"} | ${r.variant || "-"} | ${r.first || "-"} | ${r.status}${r.reason ? `: ${r.reason}` : ""} |`)].join("\n");
    fs.writeFileSync(path.join(dir, "inventory.md"), md + "\n");
    console.log(`inventory: ${inv.length} routes written to ${dir}`);
  } else for (const r of inv) console.log([r.route, r.template || "-", r.variant || "-", r.status].join("\t"));
  console.log(Object.entries(by).sort().map(([k, v]) => `${k} ${v}`).join(" · "));
}
