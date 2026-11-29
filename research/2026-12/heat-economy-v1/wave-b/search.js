// Heat economy Phase 2, wave B (household budgets, energy, water, the market for protection): logged Europe PMC searches,
// open access only. Leads only; a lead becomes a flow only after its terms are read and checked. Writes search-log.json.
"use strict";
const cp = require("child_process"), fs = require("fs"), path = require("path");
const UA = "CommonShadeResearch/1.0 (+https://beattheheat.asia/for-ai/)";
const get = u => { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", "-A", UA, u], { maxBuffer: 5e7 }).toString()); } catch (e) { return null; } };
const PLACES = '(India OR Bangladesh OR Pakistan OR Nepal OR "Sri Lanka" OR Indonesia OR Philippines OR Thailand OR Vietnam OR "Viet Nam" OR Malaysia OR Cambodia OR Myanmar OR "South Asia" OR "Southeast Asia")';
const Q = {
  "cooling-access-income": `(heat OR heatwave) AND ("air conditioning" OR "air conditioner" OR fan OR cooling) AND (income OR afford* OR ownership OR "energy poverty") AND ${PLACES}`,
  "energy-poverty-heat": `("energy poverty" OR "cooling poverty" OR "energy burden") AND (heat OR cooling) AND ${PLACES}`,
  "outage-heat": `(outage* OR "power cuts" OR "load shedding" OR blackout) AND (heat OR heatwave OR summer) AND ${PLACES}`,
  "peak-demand-cooling": `("peak demand" OR "electricity demand") AND (cooling OR "air conditioning") AND (heat OR temperature) AND ${PLACES}`,
  "water-purchase": `(water) AND (tanker* OR vendor* OR purchas* OR "bottled water") AND (summer OR heat OR scarcity) AND (household* OR slum* OR "informal settlements") AND ${PLACES}`,
  "coping-costs": `(heat OR heatwave) AND (household*) AND (coping OR expenditure OR spending OR borrow* OR debt OR cost*) AND ${PLACES}`,
  "cool-roof-cost": `("cool roof" OR "passive cooling") AND (cost OR afford* OR "low-income") AND ${PLACES}`,
  "cooling-market-jobs": `(cooling OR "air conditioning" OR refrigerant*) AND (market OR jobs OR technician* OR servicing OR maintenance) AND ${PLACES}`
};
const log = { searched: new Date().toISOString().slice(0, 10), platform: "Europe PMC REST search, open access only", runs: [] };
for (const [k, q] of Object.entries(Q)) {
  const full = `(${q}) AND OPEN_ACCESS:Y AND FIRST_PDATE:[2014-01-01 TO 2026-12-31]`;
  const r = get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=25&query=${encodeURIComponent(full)}`);
  const ok = r && r.resultList; if (!ok) console.log("ERR", JSON.stringify(r).slice(0, 300)); const hits = ok ? r.hitCount : null, first = ok ? (r.resultList.result || []).map(x => ({ pmcid: x.pmcid || null, doi: x.doi || null, title: x.title, year: x.pubYear, journal: x.journalTitle || null })) : [];
  log.runs.push({ key: k, query: full, hits, first });
  console.log(`\n## ${k}: ${hits}`); first.forEach(x => console.log(`  ${x.pmcid || "-"} ${x.year} ${String(x.title).slice(0, 120)}`));
}
fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
