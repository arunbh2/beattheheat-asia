// What CoRE Stack offers, one row per item, and what Common Shade did with it (read 22 and 23 December 2026).
// node research/2026-12/land-water-heat/inventory.js   writes INVENTORY.md and COVERAGE.md beside this file.
// kind: tool | mode | dataset | method | developer | practice | finance | outside.  do: publish | explain | retain | exclude
"use strict";
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../../../data/land-water-heat");
const S = "https://core-stack.org/", G = "/cities/land-water-and-heat/";
const I = [
  // [name, kind, do, home, address, status when read, why]
  ["Know Your Landscape (in the Landscape Explorer)", "tool", "publish", "Heat Tool Finder", "https://www.explorer.core-stack.org/", "Opened without an account; lists and figures loaded; map layers did not load in our browser", "Shows past seasons of ponds, crops and trees for an area someone chooses"],
  ["CoRE Stack datasets directory", "tool", "publish", "Heat Tool Finder", "https://ee-corestackdev.projects.earthengine.app/view/core-stack-gee-app", "Opened without an account; search and one layer loaded", "Search for a place and view a reservoir outline"],
  ["Waterbody view and report", "mode", "explain", G + "#market-water", "https://www.explorer.core-stack.org/", "Inside the Explorer", "When a mapped pond held water; never who it supplies"],
  ["Tehsil report", "mode", "explain", G, "https://www.explorer.core-stack.org/", "Inside the Explorer", "Overview of one area; not a city's figures"],
  ["Explore CoRE Data Layers", "mode", "explain", G, "https://www.explorer.core-stack.org/", "Inside the Explorer", "The same layers as a list"],
  ["Village view, Mission Antyodaya 2020", "mode", "explain", G + "#teams", S + "mission-antyodaya-2020-data-now-on-kyl/", "Inside the Explorer", "Relative groupings from a 2020 survey; never a present ward score"],
  ["Seasonal surface water", "dataset", "explain", G + "#market-water", S + "lulc/", "In the Explorer", "Past seasons; small ponds and short events can be missed"],
  ["Reservoir outlines", "dataset", "explain", G + "#water-service", "https://ee-corestackdev.projects.earthengine.app/view/core-stack-gee-app", "In the directory", "Outline only, with no period stated"],
  ["Tree canopy density and height", "dataset", "explain", G + "#waiting-shade", S + "scalable-monitoring-of-tree-canopy-density-and-height-in-india-at-high-spatial-resolutions/", "In the Explorer", "Canopy is not shade on a queue at noon"],
  ["Land cover within the year", "dataset", "explain", G + "#who-loses", S + "lulc/", "In the Explorer; the version changes between pages", "Shows change of cover, not rights or access"],
  ["Cropping intensity and drought class", "dataset", "explain", G + "#farm-dry-spell", "https://www.explorer.core-stack.org/", "In the Explorer", "Growing conditions, kept apart from heat on the worker"],
  ["Micro-watershed registry", "dataset", "explain", G, S + "a-micro-watershed-registry-for-india/", "Published method", "Explains the unit the maps use; not a pipe network"],
  ["Evapotranspiration at 30 m", "dataset", "explain", G + "#farm-dry-spell", S + "from-500-m-to-30-m-bringing-evapotranspiration-insights-to-individual-farms/", "Published method", "An estimate of water leaving land; not a field reading"],
  ["Groundwater layers", "dataset", "retain", "This file", "https://ee-corestackdev.projects.earthengine.app/view/core-stack-gee-app", "Listed in the directory; not loaded", "No checked route from an aquifer class to one site's borewell"],
  ["Hazard Index layer", "dataset", "retain", "This file", "https://ee-corestackdev.projects.earthengine.app/view/core-stack-gee-app", "Listed in the directory; method not found", "The name does not say whether it includes heat; not offered as a heat layer"],
  ["Socioeconomic and wealth indices (2001 to 2019)", "dataset", "exclude", "This file", S + "tools-2/", "Described", "Area averages from old census years; would invite ranking places"],
  ["Soil health maps at 30 m", "dataset", "exclude", "This file", S + "mapping-soil-health-across-india-at-30-m-resolution-using-machine-learning/", "Published method", "No direct step to a water or shade decision"],
  ["Commons Connect", "practice", "explain", G + "#teams", S + "towards-effective-and-equitable-natural-resource-management-field-stories-on-commons-connect/", "Android app, updated 31 July 2026; sign-in and languages not stated", "For organisations planning rural land and water work"],
  ["Fortnightly water detection", "method", "explain", G + "#market-water", S + "water-fortnight-by-fortnight-when-indias-ponds-fill-and-dry/", "Research prototype", "Its accuracy is not carried over to the Explorer"],
  ["Farm pond assessment", "method", "explain", G + "#teams", S + "complexities-in-assessing-farm-ponds/", "Published study", "A record of a pond is not a working pond"],
  ["Waterbody field checks in Madhya Pradesh", "practice", "explain", G + "#teams", S + "validating-impact-field-observations-from-waterbody-rejuvenation-in-madhya-pradesh/", "Field account", "Who gained from silt removal, and who paid"],
  ["Technical manual, version 3", "method", "explain", G + "#teams", S + "core-stack-technical-manual-version-3-from-geospatial-data-to-better-informed-landscape-planning/", "18 December 2026", "Field knowledge remains part of the decision"],
  ["Hydro Stack", "developer", "explain", G + "#teams", S + "mapping-every-drop-introducing-hydro-stack/", "Not validated against a reference, by its authors' account", "For developers only"],
  ["Data services (APIs)", "developer", "explain", G + "#teams", S + "use-apis/", "Need an account and a key", "Common Shade reads none of them"],
  ["MCP server", "developer", "retain", "This file", S + "beyond-apis-building-new-landscape-applications-with-core-stack-mcp/", "Needs registration; not opened", "No account was made"],
  ["Tower Services", "developer", "exclude", "This file", S + "launching-core-stack-tower-services/", "Described", "Hosting for developers"],
  ["Data catalogue format (STAC with workflow graphs)", "developer", "exclude", "This file", S + "building-reproducible-geospatial-pipelines-a-stac-extension-with-dags/", "Paper", "File format"],
  ["Make-your-own land cover map", "developer", "retain", "This file", S + "do-it-yourself-lulc-grow-your-own-land-cover-map/", "Needs a Google sign-in; not opened", "Could help a university team; not tested"],
  ["Tree health monitoring app", "tool", "retain", "This file", "https://ee-ictd-dhruvi.projects.earthengine.app/view/tree-health-monitoring", "Opened without an account; no layer tested", "Forest areas; urban use not shown"],
  ["Water dashboard", "tool", "retain", "This file", "https://www.explorer.core-stack.org/water_dashboard", "Asks for an organisation and a project", "Nothing a visitor can use yet"],
  ["Pest and disease forecast, Maharashtra", "tool", "retain", "This file", S + "next-week-pest-and-disease-forecasting-across-maharashtra/", "Dashboard answered 502", "Not open when read; its link to heat is not shown"],
  ["CLART, recharge suitability", "method", "retain", "This file", S + "tools-2/", "Described", "Where to recharge, not whether a tap runs"],
  ["Impact of water structures", "method", "retain", "This file", S + "tools-2/", "Paper from 2024, not read in full", "Could add evidence on ponds later"],
  ["Farm boundaries, ponds and wells detection", "method", "retain", "This file", S + "tools-2/", "\"Coming soon\" on the page read", "Not available"],
  ["Restoration site finder", "method", "retain", "This file", S + "core-stack-ecological-restoration-toolkit-identifying-prospective-sites-for-restoration/", "Method post", "Planting potential shows neither survival nor cooling"],
  ["River planning over a long stretch", "practice", "retain", "This file", S + "planning-river-rejuvenation-over-a-large-stretch/", "Field account from Jharkhand", "No heat or service step"],
  ["Evidence cards (v0.1)", "method", "retain", "This file", S + "from-landscape-data-to-explainable-diagnosis-neurosymbolic-evidence-cards-on-the-core-stack/", "Experimental", "Not a tool for the public"],
  ["Forest sensitivity to drought, rain, fire and wind", "method", "exclude", "This file", S + "forest-sensitivity-how-do-forests-respond-to-drought-heavy-rain-fire-and-wind/", "December 2026", "No heat layer; about forests"],
  ["Protected areas tracker", "tool", "exclude", "This file", S + "tracker-for-protected-areas/", "Described", "Outside the five questions"],
  ["Tree species from drone images", "method", "exclude", "This file", S + "ecological-restoration-toolkit-mapping-tree-species-from-drone-imagery/", "Method post", "Outside the five questions"],
  ["Sound monitoring for restoration", "method", "exclude", "This file", S + "core-stack-ecological-restoration-toolkit-bioacoustics-monitoring-pipelines/", "Method post", "Outside the five questions"],
  ["TESSERA embeddings and hackathon", "outside", "exclude", "This file", S + "tessera-and-core-stack-hackathon-on-geospatial-ai/", "Event", "Not a tool for this use"],
  ["Mobile Vaani, Farmphone and paper forms", "practice", "retain", "This file", S + "tools-2/", "Described; no public entry point found", "Ways to reach people by voice; ask the provider first"],
  ["Commodity price forecasts", "method", "exclude", "This file", S + "tools-2/", "Described", "No supply evidence that joins it to a city's heat"],
  ["Stewardship finance model", "finance", "retain", "This file", S + "klarna-backs-the-core-stack-to-build-a-stewardship-financing-model/", "Announced November 2026", "Being designed; not open to applicants"],
  ["Rural scheme matching", "finance", "retain", "This file", "https://www.explorer.core-stack.org/", "In the Explorer", "Rural schemes; not checked for any city body, so not offered"],
  ["Fairness of public works spending", "method", "retain", "This file", S + "revealing-inequities-in-mgnrega-what-data-and-field-insights-tell-us/", "Study", "About rural works; could inform who gains"]
];
const DO = { publish: "Published as a tool", explain: "Explained in the guide", retain: "Kept here as a lead, not recommended", exclude: "Left out, with the reason" };
const count = i => I.reduce((o, r) => (o[r[i]] = (o[r[i]] || 0) + 1, o), {}), kinds = count(1), dos = count(2);
const names = new Set(I.map(r => r[0])); if (names.size !== I.length) throw new Error("inventory: a name is used twice");
I.forEach(r => { if (!DO[r[2]] || r.some(x => !x)) throw new Error("inventory: " + r[0]); });
fs.writeFileSync(path.join(__dirname, "INVENTORY.md"), `# CoRE Stack: what was found and what was done with it

Read on 22 and 23 December 2026. Written by \`inventory.js\`. ${I.length} items: ${Object.entries(dos).map(([k, n]) => `${n} ${DO[k].toLowerCase()}`).join("; ")}.
By kind: ${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(", ")}. A layer or an article is never counted as a tool. No direct heat layer, heat warning or heat-health service was found.

| Item | Kind | What was done | Home | State when read | Why |
|---|---|---|---|---|---|
${I.map(r => `| [${r[0]}](${r[4]}) | ${r[1]} | ${DO[r[2]]} | ${r[3]} | ${r[5]} | ${r[6]} |`).join("\n")}
`);
const P = JSON.parse(fs.readFileSync(path.join(D, "places.json"))), C = require("../../../cities/land-water-and-heat/core.js"), M = require("../../../tools/land-water.js");
const lab = e => e.listed ? `${e.state} > ${e.district} > ${e.tehsils.join(", ")}` : "Not listed";
fs.writeFileSync(path.join(__dirname, "COVERAGE.md"), `# Which places the map covers, and what is known about their water

Written by \`inventory.js\` from \`data/land-water-heat/places.json\`. Tool: Know Your Landscape in the Landscape Explorer, opened without an account. "Loaded" means its lists and figures loaded; its map layers did not load in our browser. A listed area is context only: it never shows which source fills a tap.

| Place | Provider's exact labels | Tested | What a city page may say | Records on the city's water |
|---|---|---|---|---|
${P.places.map(p => { const e = C.eligible({ id: p.id, country: p.country }, P.places); return `| ${p.name} | ${lab(p.explorer)} | ${p.explorer.tested}${p.explorer.data ? ", loaded" : ""} | ${e.landscape ? "Around the place, as context" : "Field steps only"}${p.explorer.note ? `. ${p.explorer.note}` : ""} | ${p.supply.map(k => `${k}${M.line(k) ? "" : " (held)"}`).join(", ") || "None read"} |`; }).join("\n")}

Assessed without a city page: ${P.candidates.map(c => `${c.name} (${lab(c.explorer)}; ${c.why})`).join(" ")}

All other cities on the site are outside India. Nothing from these maps is offered on their pages.
`);
console.log(`inventory: ${I.length} items`, dos, kinds);
