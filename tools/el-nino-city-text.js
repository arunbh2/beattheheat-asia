// "Preparing for El Niño here": a section on the city pages of Akola, Nanded and Jalgaon (Maharashtra's dry interior),
// added with them on 6 December 2026 (briefs/three-cities-el-nino-news-prompt.md). One module holds the words for the
// city page and llms-full.txt, so the two never differ.
// - The outlook comes from the shared record (tools/enso-outlook.js facts()), never typed here.
// - Shared lines rest on claims confirmed by the El Niño batches (research/2026-11/el-nino-cities, enso-asia, enso-update).
// - City lines rest on the city heat batch (data/inbox/2026-11-city-heat) and show only when tools/source-gate.js found
//   every term; a city with a thin record says so.
// - "What to check before the hot season" is Common Shade's reading, labelled, built from those lines. ENSO is context
//   for months-ahead preparation, never the trigger for local action.
"use strict";
const fs = require("fs"), path = require("path");
const G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");

function confirmed() {
  const OK = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, "research", "2026-11", "el-nino-cities", "confirmed.json"), "utf8")).map(c => [c.id, c]));
  const E = require("./enso-outlook.js").load();
  for (const [id, c] of Object.entries(E.OK)) if (!OK[id]) OK[id] = c;
  return OK;
}

// shared lines: [text, claim id]
const SHARED = {
  history: ["In India's records for 1961 to 2013, most years with above-normal heatwave activity in April to June followed El Niño events; the same study also links heatwaves to the Indian Ocean and to dry soils.", "c-rohini"],
  monsoon: ["India's Ministry of Earth Sciences says El Niño has historically been associated with weaker summer monsoon rainfall over parts of the country, but is not the sole determinant.", "e-india"],
  season: ["Rainfall over India in the 2026 southwest monsoon was 87% of its long period average.", "c-imd-season"],
  strength: ["The World Meteorological Organization says the strength of an El Niño does not by itself determine how severe its impacts are in any one country.", "c-wmo"],
  state: ["Maharashtra's State Heat Action Plan 2024 names Vidarbha, Marathwada and Khandesh as the most vulnerable regions and 15 districts as high-risk, and includes cooling centres and reserved hospital beds.", "c-sdma"],
  ncdc: ["The National Centre for Disease Control's advisory for summer 2026 asked state health departments to report heatstroke cases and deaths daily from 1 March, to consider public cooling and drinking water, and to use local death records for local warning thresholds.", "c-ncdc"],
  smaller: ["The National Institute of Urban Affairs notes that informal settlements face higher exposure to heat, flooding and water scarcity, and that smaller towns often have limited resources and capacities.", "c-niua-m1"],
  centres: ["The National Disaster Management Authority's 2025 guidelines for cooling centres cover site selection in high-risk areas, retrofitting, and operations and maintenance.", "c-ndma-cc"],
  warnings: ["The India Meteorological Department publishes district-wise warnings, and its regional centres in Nagpur and Mumbai publish forecasts for Maharashtra.", "c-warnings"],
  outlooks: ["IMD releases its seasonal outlooks for the hot season between March and May.", "c-imd-outlooks"],
  marathwada: ["IMD recorded very heavy rainfall over Marathwada in the 24 hours to the morning of 30 September 2026.", "c-marathwada"],
};

// city lines: [text, [[staged source id, [terms]], ...]]
const CITY = {
  akola: {
    region: "Vidarbha",
    here: [
      ["Akola has seen temperatures of 46.9 °C under an orange alert for severe heatwave conditions (April 2026), and 47.2 °C in 2019.", [["ch-akl-orange", ["Akola", "46.9", "Orange alert"]], ["ch-akl-144", ["47.2"]]]],
      ["In May 2026 more than 350 cases of heatstroke and heat-related illness were reported across Akola and Amravati, with outdoor workers among the worst affected.", [["ch-akl-cases", ["350", "Akola", "outdoor workers"]]]],
      ["In April 2026 the state government issued standard operating procedures for its 15 high heat-risk districts.", [["ch-akl-sop", ["Standard Operating Procedures", "15 high heat-risk districts"]]]],
    ],
    shared: ["state", "ncdc", "centres"],
    check: [
      "Whether the district's standard operating procedures name who opens cooling centres and reserves hospital beds, and from which date, before temperatures pass 45 °C.",
      "How heatstroke cases are counted from 1 March, and whether those counts reach the people planning for outdoor workers.",
      "Whether work hours for outdoor workers can shift on orange and red alert days, and who pays for the hours lost.",
      "Whether the wards where heatstroke cases were reported last season have drinking water, shade and a cooling centre within reach, and whether open maps such as OpenStreetMap show them; the district holds the ward figures, and a ward missing from an open map may simply not have been mapped yet.",
    ],
  },
  nanded: {
    region: "Marathwada",
    here: [
      ["In May 2024 around 35 lakes in Nanded district had dried up completely and 114 villages faced water scarcity, after low rainfall the year before.", [["ch-ned-lakes", ["35 lakes", "Nanded"]], ["ch-ned-villages", ["114 Villages", "Nanded"]]]],
      ["In March 2016 a heat action plan was launched for Nagpur and neighbouring cities and districts, Nanded among them; whether it is still in use was not found.", [["ch-ned-nrdc", ["Nanded", "Jalgaon", "2016"]]]],
    ],
    shared: ["season", "marathwada", "smaller", "ncdc"],
    check: [
      "How full the reservoirs and lakes that serve the city are at the end of the monsoon, and what the water plan is if the hot season starts with low stocks.",
      "Whether drinking water points and tanker routes are mapped to the wards and villages that ran short in earlier hot seasons, and whether open maps such as OpenStreetMap show those water points.",
      "Whether the 2016 heat action plan is still in use, and who holds it now.",
    ],
  },
  jalgaon: {
    region: "Khandesh",
    here: [
      ["The Jalgaon Climate Action Plan (August 2026) recommends that the city formulate an urban heat action plan and pass it through the municipal general board, and records a rise in the number of days above 40 °C.", [["ch-jlg-cap", ["Jalgaon", "Heat Action Plan", "general board", "40°C"]]]],
      ["In May 2026, with temperatures at 46 °C, local reports described damage to banana crops and rising heat-related illnesses and deaths in Jalgaon.", [["ch-jlg-46", ["46 degrees", "banana"]], ["ch-jlg-illness", ["Jalgaon", "heat-related illnesses"]]]],
      ["The climate action plan names informal settlements among the places heat reaches first.", [["ch-jlg-cap", ["informal settlements"]]]],
    ],
    shared: ["state", "smaller", "centres"],
    check: [
      "Whether the heat action plan the climate action plan recommends can be passed by the general board before the next hot season, and who leads it.",
      "Which informal settlements have shade, drinking water and a cooling centre within reach, as the cooling centre guidelines describe.",
      "Whether the wards where heat-related illnesses were reported last season have drinking water, shade and a cooling centre within reach, and whether open maps such as OpenStreetMap show them; the city holds the ward figures, and a ward missing from an open map may simply not have been mapped yet.",
      "What banana growers and farm workers are told when an alert is issued, and through whom.",
    ],
  },
};
const NAMES = { akola: "Akola", nanded: "Nanded", jalgaon: "Jalgaon" };

const W = {
  eyebrow: "El Niño, 2026 to 2027",
  h: n => `Preparing for El Niño in ${n}`,
  lede: (n, r) => `What the outlook says, what El Niño has meant for heat in India, what the record shows for ${n} in ${r}, and the questions worth settling before the hot season.`,
  outlookH: "What the outlook says",
  pastH: "What El Niño has meant in India",
  hereH: n => `What the record shows for ${n}`,
  thin: n => `Little has been found yet about heat in ${n} in the sources read. This describes the record, not the city.`,
  checkH: "What to check before the hot season",
  checkLabel: "Common Shade's reading",
  checkLede: "Questions drawn from the lines above, for city and district teams, health workers and the groups they work with.",
  warnH: "Where warnings come from",
  limit: "El Niño is context for preparing months ahead, never the trigger for local action: act on IMD's district warnings and the local plan.",
  more: "The full guide for India's smaller cities",
  // on /el-nino-and-cities/ ("Adapt this to your city"): the three city pages that work this guide through
  worked: "Worked through for three cities in Maharashtra's dry interior, each with what its own record shows and the questions to settle before the hot season:",
};

const ids = Object.keys(CITY);
function claimsUsed() {
  const s = new Set(["c-warnings", "c-imd-outlooks", "c-rohini", "e-india", "c-wmo"]);
  for (const c of Object.values(CITY)) c.shared.forEach(k => s.add(SHARED[k][1]));
  return [...s];
}
function model(id) {
  const c = CITY[id]; if (!c) return null;
  const OK = confirmed(), E = require("./enso-outlook.js").facts();
  const sh = k => { const [text, cid] = SHARED[k]; const cl = OK[cid]; return cl ? { text, sources: cl.sources || [] } : null; };
  const here = c.here.filter(([, rests]) => rests.every(([sid, t]) => G.found(sid, t))).map(([text, rests]) => ({ text, sources: [...new Set(rests.map(r => r[0]))].map(sid => { const s = G.get(sid); return { label: `${s.publisher}, ${s.year}: ${s.title}`, url: s.url }; }) }));
  return {
    id, name: NAMES[id], region: c.region,
    outlook: [{ text: E.status, sources: [] }, { text: E.limit, sources: [] }, sh("strength")].filter(Boolean),
    past: ["history", "monsoon"].map(sh).filter(Boolean),
    here, shared: c.shared.map(sh).filter(Boolean),
    check: here.length ? c.check : [],
    warn: ["warnings", "outlooks"].map(sh).filter(Boolean),
    bulletin: E.bulletin,
  };
}

function html(id, esc, ext) {
  const m = model(id); if (!m) return "";
  const src = xs => xs.length ? ` <span class="src">${xs.length > 1 ? "Sources" : "Source"}: ${xs.map(s => ext(s.url, s.label)).join("; ")}</span>` : "";
  const li = xs => `<ul>${xs.map(x => `<li>${esc(x.text)}${src(x.sources)}</li>`).join("")}</ul>`;
  return `<section class="cs-panel" id="el-nino" aria-labelledby="el-nino-h"><p class="eyebrow">${esc(W.eyebrow)}</p><h2 id="el-nino-h">${esc(W.h(m.name))}</h2><p>${esc(W.lede(m.name, m.region))}</p>
<h3>${esc(W.outlookH)}</h3>${li(m.outlook)}<p class="meta">${esc(m.bulletin)}. <a href="/el-nino/">El Niño, explained, with the latest outlook</a>.</p>
<h3>${esc(W.pastH)}</h3>${li(m.past)}
<h3>${esc(W.hereH(m.name))}</h3>${m.here.length ? li(m.here.concat(m.shared)) : `<p>${esc(W.thin(m.name))}</p>${li(m.shared)}`}
${m.check.length ? `<div class="cs-note cs-note--watch"><p class="cs-note__label">${esc(W.checkLabel)}</p><h3>${esc(W.checkH)}</h3><p>${esc(W.checkLede)}</p><ul>${m.check.map(q => `<li>${esc(q)}</li>`).join("")}</ul></div>` : ""}
<h3>${esc(W.warnH)}</h3>${li(m.warn)}<p class="meta">${esc(W.limit)} <a href="/el-nino-and-cities/">${esc(W.more)}</a>.</p></section>`;
}

function md(id) {
  const m = model(id); if (!m) return [];
  const s = x => x.text + (x.sources.length ? ` (${x.sources.map(y => y.label + " " + y.url).join("; ")})` : "");
  return [`#### ${W.h(m.name)}`, ...m.outlook.map(s), ...m.past.map(s), ...(m.here.length ? m.here.concat(m.shared) : [{ text: W.thin(m.name), sources: [] }, ...m.shared]).map(s),
    ...(m.check.length ? [`${W.checkH} (${W.checkLabel}):`, ...m.check.map(q => `- ${q}`)] : []), ...m.warn.map(s), W.limit];
}

const workedHtml = esc => `<p>${esc(W.worked)} ${ids.map(id => `<a href="/cities/${id}/#el-nino">${esc(NAMES[id])}</a>`).join(", ")}.</p>`;
const workedMd = SITE => `${W.worked} ${ids.map(id => `${NAMES[id]} (${SITE}/cities/${id}/#el-nino)`).join(", ")}.`;

module.exports = { workedHtml, workedMd, ids, NAMES, W, SHARED, CITY, claimsUsed, model, html, md };
