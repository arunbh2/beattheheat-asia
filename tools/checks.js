// Common Shade: every check a change runs, in order, as data. tools/check-all.js runs this list, `--list` prints it, and
// CLAUDE.md ("Every change", step 3) names only the runner, so the list lives in one place. A new tools/check-*.js file
// must be added here or to EXCLUDED with a reason, or check-all fails (so no check is silently never run).
//   name     short name for --only and the summary
//   cmd      the command, run from the repository root
//   server   needs the local server on port 8765 (check-all starts one if none answers)
//   slow     opens every page in a browser; left out by --fast
//   guards   what a failure means, in one line
"use strict";
const CHECKS = [
  { name: "voice", cmd: "node tools/check-voice.js", guards: "no instructing voice, no words that suggest wrongdoing, no em dashes, on every page" },
  { name: "data", cmd: "node tools/check-data.js", guards: "knowledge-base records keep their schema and sources" },
  { name: "build-data", cmd: "node tools/build-data.js --check", guards: "data.js matches data/core; no typed counts in the menu; homepage story rules" },
  { name: "hap", cmd: "node tools/check-hap-archive.js", guards: "the India heat action plan archive and its catalogue" },
  { name: "living-evidence", cmd: "node tools/living-evidence/check.js", guards: "the weekly evidence review's screen and records" },
  { name: "agent-files", cmd: "node tools/check-agent-files.js", guards: "the machine-readable files, Markdown twins and packs" },
  { name: "heat-tools", cmd: "node tools/check-heat-tools.js", guards: "the Heat Tool Finder's records, filters and pages" },
  { name: "heat-network", cmd: "node tools/check-heat-network.js", guards: "the heat network finder's facets and pages" },
  { name: "city-heat", cmd: "node tools/check-city-heat.js", guards: "the heat-stress formula, its copy and its checked source" },
  { name: "city-districts", cmd: "node tools/check-city-districts.js", guards: "the district picture and its geometry" },
  { name: "city-history", cmd: "node tools/check-city-history.js", guards: "heat over time: statistics and station rules" },
  { name: "signals", cmd: "node tools/check-signals.js", guards: "the Signals tracking model, cards and anchors" },
  { name: "enso", cmd: "node tools/check-enso.js", guards: "the El Niño pages: one outlook record, the same status sentences on every page, forecast periods, probabilities, anchors and the tools route" },
  { name: "nav-coverage", cmd: "node tools/check-nav-coverage.js", guards: "every top-level page is in the menu or footer, every menu link exists, and each section lists its further pages under More in" },
  { name: "city-ecosystem", cmd: "node tools/check-city-ecosystem.js", guards: "City heat ecosystem profiles: only confirmed claims, all founding members, no role from membership alone, honest tool buttons, no doubled money, working links, intact city routes" },
  { name: "setting-guides", cmd: "node tools/check-setting-guides.js", guards: "Guides by setting: each is linked from Plan a response, Practical actions, the Act hub and the Evidence map, with anchors that exist" },
  { name: "heat-insurance", cmd: "node tools/check-heat-insurance.js", guards: "Heat insurance: one record per product version, no zero for a missing value, no blanket promises, the hub, products, method, versioned JSON, corrected glossary and llms twin, the shared insurance functions on fixtures, How it works and the tools page" },
  { name: "trigger-records", cmd: "node tools/check-trigger-records.js", guards: "City trigger records: return-level arithmetic on fixtures, no level from too few years, no station with a daytime step change used, completeness shown, every city, the disclaimer and limits, the live filter count, CSV and JSON, and the llms twin" },
  { name: "open-data", cmd: "node tools/check-open-data.js", guards: "Open data feeds: _meta on every data/live file, no key or package, own years kept, keep-last-good on fixtures, the page (every feed, alphabetical countries, live warnings box), country blocks, llms twin and workflow" },
  { name: "api", cmd: "node tools/check-api.js", guards: "Partner API and MCP server (workers/api/): the bundle rebuilt from site data with counts equal to counts.json and under 2 MB, every record url and anchor exists, MCP tools and REST routes match /for-ai/, read-only, CORS and cache headers, the address shown only once a deploy is confirmed live, privacy names the host" },
  { name: "wb-heat", cmd: "node tools/check-wb-heat.js", guards: "The World Bank heat pages (/a-livable-future/, /heat-risk-assessment/): a line shows only when verify-sources.yml found its terms, studies only once their source passed, every link resolves, the same words in llms-full.txt, and both pages in the menu" },
  { name: "heat-security", cmd: "node tools/check-heat-security.js", guards: "/heat-and-security/: a line shows only when verify-sources.yml found its terms (batch 2026-12-heat-security), every document on the owner's list staged and linked only once checked, the reading labelled, links resolve, the same words in llms-full.txt, the page in the Understand section, no named people or ranking" },
  { name: "heat-reports", cmd: "node tools/check-heat-reports.js", guards: "The Lancet, India cooling and heat-as-economic-risk pages (/heat-health-risks/, /cooling-investment-india/, /heat-economic-risk/), the insurance hub pointer and the GFDRR Signals record: a line shows only when verify-sources.yml found its terms, every printed reference listed and linked only once checked, links resolve, the same words in llms-full.txt, both pages in the menu" },
  { name: "aidmi-corpus", cmd: "node tools/check-aidmi-corpus.js", guards: "AIDMI's heat issues: the index under 100 KB, AIDMI credited and aidmi.org linked on every record and quote, no individual named, no figure quoted, keyword tags kept as MENTIONS with counts, related pages that exist, and the same words on /sources/, the Evidence map and llms-full.txt" },
  { name: "heat-pulse", cmd: "node tools/check-heat-pulse.js", guards: "Public heat pulse: week-on-week arithmetic and keep-last-good on fixtures, no key, package or secret, the site's own cities alphabetically, Wikipedia per language edition never per city, counts only with no headline, link or username, and _meta saying what it misses" },
  { name: "search", cmd: "node tools/check-search.js", guards: "Site search: one record per address, no hidden folders, each family in its own group, solutions searchable, whole-word snippets, the shipped ranking putting the guide or place a reader means first (insurance, Ahmedabad, disability, cool roofs), typos still finding results, and the combobox wiring for screen readers" },
  { name: "counts", cmd: "node tools/check-counts.js", guards: "Counts agree with the build: the search index holds only published pages (no hidden-folder copies) that exist, and the counts in titles, descriptions and share messages of the pages that carry them equal data/site/counts.json" },
  { name: "disability", cmd: "node tools/check-disability.js", guards: "Disability and extreme heat: every evidence line from a passed source, held sources off the page, every audited section with a status and reason and a link where changed, the printable check with citations, menu, share text, llms twin, no excluded language, no single heat threshold" },
  { name: "heat-businesses", cmd: "node tools/check-heat-businesses.js", guards: "Businesses offering protection from heat: only records whose source passed the content check, no duplicates across waves, price and reach only as published, equity fields only with a passage, every business on the page and on its own page, the filters' markup, the not-built-yet view, versioned JSON, CSV and the llms twin" },
  { name: "heat-economy", cmd: "node tools/check-heat-economy.js", guards: "Where heat's costs land: only confirmed evidence, every figure in its frame and word for word in its checked text, no totals, editorial readings labelled, the diagram and its text list, and the llms-full.txt twin" },
  { name: "market-heat", cmd: "node tools/check-market-heat.js", guards: "Heat in markets: every card carries the fields Compare and Shortlist read, only confirmed claims, its own shortlist key, the worksheet and the llms-full.txt twin" },
  { name: "equity", cmd: "node tools/check-equity.js", guards: "Health and equity: the shared taxonomy, solutions labels (includes / names it / not assessed), the heat plan provision review, reach panels on funding and Signals, the four health and equity pages and kept anchors" },
  { name: "wet-bulb", cmd: "node tools/check-wet-bulb.js", guards: "The wet-bulb wall: the calculation against CoolProp, its physics, the weather adapter on synthetic records, page wording and its sources" },
  { name: "heat-futures", cmd: "node tools/check-heat-futures.js", guards: "Heat futures: projected data and its re-read, the protection model, climate and protection kept apart, shared links, wording and sources" },
  { name: "brand", cmd: "node tools/check-brand.js", guards: "Brand & Media (/brand/): logo files match the logo's code, the logo pack holds only them, every film and file linked exists, copy links are public, the official channels appear once in every footer" },
  { name: "share", cmd: "node tools/check-share.js", guards: "Share this page: WhatsApp and LinkedIn links and their encoding, one page-specific set of social tags on every page, share messages, the systems-map preview image" },
  { name: "funding", cmd: "node tools/check-funding.js", guards: "funding landscape, open calls and careers: status and freshness rules, matching, CSV safety, data and pages" },
  { name: "living-knowledge", cmd: "node tools/check-living-knowledge.js", guards: "Living Knowledge: valid records and references, only source-checked claims public, nothing held back in pages, JSON or llms text, numbers with comparators, remedies kept out of guidance, no household addresses, licences in exports, fit, filter and comparison rules, refresh never empties data" },
  { name: "opportunities", cmd: "node tools/check-opportunities.js", guards: "Heat Opportunities: every network organisation in the registry and coverage ledger, NRDC India identity and the CEHSC listings, deadline precision, no invented rolling, failed fetches never closing, extensions, reposts, individual versus organisational, filter state, archive, no private details, JobPosting only where it fits" },
  { name: "signals-sync", cmd: "node tools/signals-sync.js --check", guards: "Signals' derived fields and check records are up to date" },
  { name: "sof", cmd: "node tools/check-sof.js", guards: "State of the field: edition rules, sealed ledger, drafts kept off the site" },
  { name: "media", cmd: "node tools/check-media.js", guards: "How heat is reported: unique records, quotes, links, downloads" },
  { name: "heat-assembly", cmd: "node tools/check-heat-assembly.js", guards: "The Heat Assembly: budget, staff and consent rules, delayed effects, replay, the lesson's design guards, words and sources" },
  { name: "stripes", cmd: "node tools/check-stripes.js", guards: "no accent stripes outside the allowed list" },
  { name: "cards", cmd: "node tools/check-cards.js", guards: "the shared card scale" },
  { name: "type", cmd: "node tools/check-type.js", guards: "the type scale and the 12px floor" },
  { name: "colours", cmd: "node tools/check-colours.js", guards: "colour meanings and the link style" },
  { name: "weight", cmd: "node tools/check-weight.js", guards: "the speed and media budgets (record a deliberate change with --update, by hand)" },
  { name: "plan-file", cmd: "node tools/check-plan-file.js", server: true, slow: true, guards: "/plan/ saves the whole plan to a file and opens it back unchanged; a stranger's file is refused" },
  { name: "contrast", cmd: "node tools/check-contrast.js", server: true, slow: true, guards: "WCAG AA contrast on every rendered page" },
  { name: "targets", cmd: "node tools/check-targets.js", server: true, slow: true, guards: "WCAG 2.2 touch target size on every rendered page at 390px" },
  { name: "equity-ui", cmd: "node tools/check-equity-ui.js", server: true, slow: true, guards: "health and equity features in a browser: solutions equity filter and reset, plan equity check persistence, plan review filter and comparison, tabs by keyboard, worker comparison, 360px" },
  { name: "interactives-ui", cmd: "node tools/check-interactives-ui.js", server: true, slow: true, guards: "the wet-bulb wall and heat futures in a browser: controls, keyboard, synthetic city weather and its failure states, links, export and print" },
  { name: "heat-insurance-ui", cmd: "node tools/check-heat-insurance-ui.js", server: true, slow: true, guards: "Heat insurance tools in a browser: trigger explorer recomputes, basis risk, financing table, product comparison, concept brief builds and persists, no sideways scroll" },
  { name: "heat-businesses-ui", cmd: "node tools/check-heat-businesses-ui.js", server: true, slow: true, guards: "Businesses in a browser: country, payer and search filters, a filter in the address, the empty state, a #id opens its card, a per-business page, no sideways scroll" },
  { name: "heat-economy-ui", cmd: "node tools/check-heat-economy-ui.js", server: true, slow: true, guards: "Work it through in a browser: each tool computes from typed figures, a yearly cost with no payer is flagged, entries persist and clear, no sideways scroll" },
  { name: "living-knowledge-ui", cmd: "node tools/check-living-knowledge-ui.js", server: true, slow: true, guards: "Living Knowledge in a browser: filters, shared links, reset, focus, comparison tray and table, fit questions with reasons, record page, 360 and 1280px" },
  { name: "opportunities-ui", cmd: "node tools/check-opportunities-ui.js", server: true, slow: true, guards: "Heat Opportunities in a browser: default view without network-only roles, the opt-in, filters, reset, shared links, views, archive, saved searches, a listing page, 360 and 1280px" },
  { name: "share-ui", cmd: "node tools/check-share-ui.js", server: true, slow: true, guards: "the share panel in a browser: message, links, copying when allowed and refused, cancelling, keyboard, sections, printable sheets, 360 and 390px" },
  { name: "layout-shift", cmd: "node tools/check-layout-shift.js", server: true, slow: true, guards: "layout shift at or under 0.1 on the homepage and busy pages at 375 and 1280px with late fonts and no live weather (the notice, ticker, opening lines and fallback fonts held in place before the first paint), and Back to top returning to the top with focus in the header" },
  { name: "site", cmd: "node tools/check-site.js", slow: true, tracked: true, guards: "every tracked page loads at 375px and 1280px without errors or sideways scroll, and reflows at 320px with text at 200%" },
];
// check scripts that are deliberately not in the list, with the reason
const EXCLUDED = {
  "check-links.js": "needs the open internet; runs on GitHub (.github/workflows/check-links.yml)",
};
module.exports = { CHECKS, EXCLUDED };
