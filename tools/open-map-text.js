// "What open maps show, and miss": a panel on every city page with the places mappers have tagged in OpenStreetMap near
// the city's centre (data/live/osm-places.json, the osm-places feed in tools/open-data/feeds.js), what the counts do not
// show, and how anyone can add what is missing. One module holds the words for the city page and llms-full.txt.
// - Each city appears on its own page only; the open data page links to them alphabetically, never as a table.
// - A count describes the map, not the city; it is never set beside reported cases (briefs/new-pages-open-data-prompt.md).
"use strict";
// a small drawn mark for each kind of place, decorative only (the label carries the meaning)
const ICON = {
  drinking_water: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/>',
  toilets: '<circle cx="8" cy="5" r="2"/><circle cx="16" cy="5" r="2"/><path d="M6 21v-6H5l1.5-6h3L11 15h-1v6M14 21V9h4v12"/>',
  shelter: '<path d="M3 11 12 4l9 7M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  park: '<path d="M12 21v-6M12 15c-4 0-6-2.5-6-5.5S8.5 3 12 3s6 3.5 6 6.5-2 5.5-6 5.5z"/>',
  health: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'
};
const icon = id => ICON[id] ? `<svg class="dz-kpi__i" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[id]}</svg>` : "";
const fs = require("fs"), path = require("path");
const FILE = path.join(__dirname, "..", "data", "live", "osm-places.json");

const W = {
  h: n => `What open maps show, and miss, in ${n}`,
  lede: (n, km) => `Places that volunteers and local mappers have tagged in OpenStreetMap within ${km} km of the centre of ${n}. Open maps can help a team see where drinking water, toilets, shade and care are marked, and where the map is still blank.`,
  limit: "A count describes the map, not the city: tagging depends on who has mapped a place, and a tag says nothing about whether a place is open, free, working or reachable. There is no agreed tag for cooling centres, so none are counted.",
  limitLabel: "What it misses",
  tagsH: "Data source & OpenStreetMap tags",
  asOf: (d, km) => `Map as of ${d}, within ${km} km of the centre.`,
  notYet: n => `The open map counts for ${n} have not been read yet. They are read once a month.`,
  stale: d => `The last read failed; these are the counts read on ${d}.`,
  addH: "Add what is missing",
  add: "Anyone can add a drinking water point, a public toilet, a shelter or a clinic to OpenStreetMap with a free account. Mapping the wards that heat reaches first, before the hot season, makes the open map more useful to everyone who plans with it.",
  links: [
    ["Open the map editor at this city", c => `https://www.openstreetmap.org/edit#map=15/${c.lat}/${c.lon}`],
    ["A beginner's guide to mapping (LearnOSM)", () => "https://learnosm.org/en/beginner/"],
    ["How to tag a drinking water point", () => "https://wiki.openstreetmap.org/wiki/Tag:amenity%3Ddrinking_water"],
  ],
  credit: "© OpenStreetMap contributors, under the Open Database Licence.",
  creditUrl: "https://www.openstreetmap.org/copyright",
  more: "Every open data source Common Shade reads",
};

function load() { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { return null; } }
const day = s => s ? new Date(s + (s.length === 10 ? "T00:00:00Z" : "")).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";

function model(c, D = load()) {
  const r = D && (D.data || []).find(x => x.city === c.id);
  return { c, r, kinds: (D && D.kinds) || [], stale: !!(D && D._meta && D._meta.stale), fetched: D && D._meta && D._meta.fetched_at, km: r ? r.radius_km : 5 };
}

function html(c, esc, D) {
  const m = model(c, D), ext = (u, t) => `<a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const body = m.r ? `<ul class="dz-kpis dz-kpis--osm">${m.kinds.map(k => `<li class="dz-kpi">${icon(k.id)}<span class="dz-kpi__l">${esc(k.label)}</span><span class="dz-kpi__v"><span class="wp-num">${m.r.counts[k.id]}</span></span></li>`).join("")}</ul><details class="dz-tags"><summary>${esc(W.tagsH)}</summary><ul class="sol-ul">${m.kinds.map(k => `<li>${esc(k.label)}: <code>${esc(k.tag)}</code></li>`).join("")}</ul><p>${ext(W.creditUrl, W.credit)}</p></details><p class="meta">${esc(W.asOf(day(m.r.map_as_of), m.km))}${m.stale ? " " + esc(W.stale(day(m.fetched))) : ""}</p>`
    : `<p>${esc(W.notYet(c.name))}</p>`;
  return `<section class="cs-card" id="open-map" aria-labelledby="open-map-h"><h2 id="open-map-h">${esc(W.h(c.name))}</h2><p>${esc(W.lede(c.name, m.km))}</p>
${body}<div class="cs-note cs-note--limit"><p class="cs-note__label">${esc(W.limitLabel)}</p><p>${esc(W.limit)}</p></div>
<h3>${esc(W.addH)}</h3><p>${esc(W.add)}</p><ul class="sol-ul">${W.links.map(([t, u]) => `<li>${ext(u(c), t)}</li>`).join("")}</ul>
<p class="meta">${ext(W.creditUrl, W.credit)} <a href="/sources/open-data/#osm-places">${esc(W.more)}</a>.</p></section>`;
}

function md(c, D) {
  const m = model(c, D);
  return [`#### ${W.h(c.name)}`, W.lede(c.name, m.km),
    ...(m.r ? [...m.kinds.map(k => `- ${k.label}: ${m.r.counts[k.id]} (${k.tag})`), W.asOf(day(m.r.map_as_of), m.km) + (m.stale ? " " + W.stale(day(m.fetched)) : "")] : [W.notYet(c.name)]),
    `${W.limitLabel}: ${W.limit}`, `${W.addH}: ${W.add} ${W.links.map(([t, u]) => `${t}: ${u(c)}`).join("; ")}.`, `${W.credit} (${W.creditUrl})`];
}

module.exports = { W, load, model, html, md };
