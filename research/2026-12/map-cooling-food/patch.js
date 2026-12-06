#!/usr/bin/env node
// Common Shade: lets the systems map tell the cooling and food stories (briefs/map-cooling-food-prompt.md, approved by
// the owner on 6 December 2026). One patch, written into data/core through ser() from tools/build-data.js so each file
// keeps its format. Every link, lever, example, watch-out and source below names the staged source and the terms it
// rests on; nothing is written unless tools/source-gate.js finds those terms (batches 2026-12-system-lenses,
// 2026-12-map-cooling-food and earlier). If the top-up batch has not passed, the parts resting on it are held back and
// named, with the fallbacks in ledger.md. Run again safely: anything already applied is left as it is.
//   node research/2026-12/map-cooling-food/patch.js            (writes data/core)
//   node research/2026-12/map-cooling-food/patch.js --dry-run  (prints what would change)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const G = require("../../../tools/source-gate.js");
const DRY = process.argv.includes("--dry-run");
const src = fs.readFileSync(path.join(ROOT, "tools", "build-data.js"), "utf8");
const ser = new Function(src.slice(src.indexOf("function ser"), src.indexOf("\n}\n", src.indexOf("function ser")) + 3) + "; return ser;")();
const core = f => path.join(ROOT, "data", "core", f + ".json"), read = f => JSON.parse(fs.readFileSync(core(f), "utf8"));
const D = {}; ["CONSEQUENCES", "LINKS", "LOOPS", "LOOP_PLACES", "LOOP_STAKES", "LOOP_SOLUTIONS", "EVIDENCE", "LEVERS", "STORIES", "SYSTEMS", "INSTITUTIONS"].forEach(f => D[f] = read(f));

const held = [], done = [], problems = [];
// a claim: [source id, [terms]]; ok when every term was found on that source's page
const ok = rests => rests.every(([id, terms]) => G.found(id, terms));
const why = rests => rests.filter(([id, terms]) => !G.found(id, terms)).map(([id, terms]) => `${id} (${terms.join("; ")})`).join(", ");
const ref = id => { const s = G.get(id); if (!s) throw new Error("not staged: " + id); return { label: `${s.publisher.replace(/\s*\([A-Z-]+\)/g, "")}, ${s.year}: ${s.title}`, url: s.url }; };

// ---- the claims everything rests on (terms as staged and found) ----
const R = {
  dumping: ["cool-2023-unep-clasp-sea-dumping", ["74% of total sales", "6.2 million low efficiency RACs sold"]],
  dcs: ["cool-2025-bee-dcs-roadmap", ["40-60% of peak electricity load during the hottest hours"]],
  ieefa: ["cool-2025-ieefa-india-peak-power", ["9–11PM loads nearing 227GW"]],
  iecc: ["cool-2026-iecc-berkeley-india-ac", ["AC-driven peak demand could reach 120 GW by 2030"]],
  derc: ["cool-2025-derc-tpddl-dsm", ["815 kWh/year for every BEE 5 Star rated Air Conditioner"]],
  asu: ["mcf-2014-asu-ac-night-heat", ["increased the mean air temperature by more than 1 degree Celsius", "additional demands for air conditioning"]],
  ace: ["cool-2026-ace-asean-gpp-rac", ["more than 400 qualifying models in several segments"]],
  aceTwh: ["cool-2026-ace-asean-gpp-rac", ["from 193 TWh in 2025 to 304 TWh in 2040"]],
  clasp: ["cool-2025-clasp-india-iseer-2026", ["peak electricity load by 8–10 GW"]],
  eesl: ["cool-2026-eesl-corporate-presentation", ["23.59 lakh Energy efficient fans distributed", "3,146 nos. ACs sold"]],
  icap: ["cool-2019-moefcc-icap", ["projected to grow around 8 times by 2037-38"]],
  airlite: ["src-gl-l3-s13", ["Airlite"]],
  own8: ["hr-cooling", ["only 8 percent of Indian households own air-conditioning units"]],
  storage: ["mcf-2025-ijae-wheat-distress", ["lack of on-farm storage infrastructure"]],
  owed: ["mcf-2025-ijae-wheat-distress", ["2.6 percentage points less likely to sell at or above the MSP"]],
  income: ["mcf-2025-ijae-wheat-distress", ["significantly lower household income"]],
  warehouse: ["mcf-2025-ijae-wheat-distress", ["warehousing can reduce the compulsion to sell immediately"]],
  icrier: ["agri-2024-icrier-post-harvest-loss", ["Rs. 1.53 trillion (USD 18.5 billion)"]],
  nccd: ["agri-2025-nccd-cold-chain-transition", ["which recorded 249 packhouses at that time"]],
  haryana: ["agri-2026-unep-india-cold-chain", ["State of Haryana adopts its first ever cold-chain development policy"]],
  mithila: ["agri-2026-unep-india-cold-chain", ["Mithila", "Designed to handle 40 MT/day in two 8-hour shifts"]],
  giz: ["agri-2025-giz-hp-solar-cold-storage", ["Minimum 100 MJ enough to precool 1MT from 30 to 10 °C"]],
  esmap: ["agri-2024-wb-esmap-offgrid-cooling", ["1,240–3,800", "still emerging and unproven in many markets"]],
  usda: ["agri-2022-usda-fas-india-wheat", ["Yields are 10-15 percent down", "announced a ban on wheat exports"]],
  faoTfp: ["agri-2026-fao-wmo-extreme-heat", ["heat stress since 1961 is estimated at 21 percent"]],
  fao2489: ["agri-2026-fao-wmo-extreme-heat", ["nearly triple at 24.89 percent"]],
  fao35: ["agri-2026-fao-wmo-extreme-heat", ["(35 times) more likely to die from occupational heat exposure"]],
  iied: ["agri-2026-iied-informal-wages-kidney", ["US$78 billion in lost wages"]],
  crida: ["agri-2022-icar-crida-heatwave", ["91-97% of the normal year", "Timely sowing with happy seeder"]],
  cridaMilk: ["agri-2022-icar-crida-heatwave", ["reduction of milk yield up to 15%", "achieving milk production to the extent of 95% of the normal year"]],
  jvas: ["agri-2022-jvas-murrah-buffalo-thi", ["average milk production, milk fat, protein and SNF decreased significantly"]],
  cimmyt: ["agri-2022-cimmyt-wheat-vs-heat", ["the area of late-sown wheat is likely to have been most affected even though many varieties carry heat tolerance"]],
  irri: ["agri-2026-irri-hybrid-rice", ["IR173374H, recorded a 60% increase in grain yield per plant"]],
  icrisat: ["agri-2025-icrisat-dryland-crops", ["ICCV 92944 was released in India"]],
  odisha: ["agri-2025-cgiar-odisha-seeds", ["Taste, market demand, cooking time"]],
  rbi: ["agri-2025-rbi-vegetable-inflation", ["add 0.07 and 2.60, respectively, to the CPI-Vegetables momentum"]],
  cetex: ["agri-2026-cetex-india-food-inflation", ["remain statistically significant for up to nine months"]],
  mrc: ["agri-2024-mrc-mekong-fisheries", ["more than 40 million people, are either dependent or engaged in fisheries"]],
  aerator: ["agri-2024-frontiers-bd-aquaculture", ["use of aerator, adding ground water"]]
};
const COOL_TOPUP = ok([R.asu]), FOOD_TOPUP = ok([R.storage, R.owed, R.income, R.warehouse]);
if (!COOL_TOPUP) held.push(`the cooling trap stays demand → urban heat island; inefficient units join as a route only: ${why([R.asu])}`);
if (!FOOD_TOPUP) held.push(`the distress-sale node, its links, the storage gap and farmgatecold: ${why([R.storage, R.owed, R.income, R.warehouse])}`);

const C = D.CONSEQUENCES, byId = id => C.find(c => c.id === id);
const addNode = (n, rests) => { if (byId(n.id)) return; if (!ok(rests)) return held.push(`node ${n.id}: ${why(rests)}`);
  const at = C.map(c => c.sys).lastIndexOf(n.sys); C.splice(at + 1, 0, n); done.push(`node ${n.id}`); };
const addSource = (id, add, sid, rests) => { const c = byId(id); if (!c) return problems.push(`node ${id} missing`);
  if (!ok(rests)) return held.push(`source on ${id}: ${why(rests)}`); const s = ref(sid);
  if (c.sources.some(x => x.url === s.url)) return; if (add && !c.desc.includes(add)) c.desc = c.desc.trim() + " " + add; c.sources.push(s); done.push(`source ${sid} on ${id}`); };
const L = D.LINKS, has = (a, b) => L.some(l => l[0] === a && l[1] === b);
const addLink = (a, b, text, loop, rests) => { if (has(a, b)) return; if (!ok(rests)) return held.push(`link ${a} → ${b}: ${why(rests)}`);
  if (!byId(a) || !byId(b)) return held.push(`link ${a} → ${b}: an end is not on the map`);
  L.push(loop ? [a, b, text, "loop"] : [a, b, text]); done.push(`link ${a} → ${b}`); };

// ---- 4.1 the cooling trap ----
addNode({ id: "inefficientac", sys: "energy", label: "Cheap, inefficient\nair conditioners",
  desc: "When heat drives sudden demand, buyers facing high prices often choose the least efficient units, which draw more power for the same cooling. In 2021, low-efficiency units were 74% of room air conditioner sales across six Southeast Asian markets.",
  sources: [ref(R.dumping[0]), ref(R.iecc[0])] }, [R.dumping, R.iecc]);
addLink("demand", "inefficientac", "When heat drives sudden demand, the cheapest, least efficient units sell most.", COOL_TOPUP, [R.dumping]);
addLink("inefficientac", "power", "Inefficient units draw more at the peak, late into the evening after the sun has gone.", false, [R.dcs, R.ieefa]);
addLink("inefficientac", "energypoverty", "Inefficient units cost more to run, month after month.", false, [R.derc]);
if (COOL_TOPUP) {
  addLink("inefficientac", "uhi", "Every unit pumps its heat outdoors, and at night that heat stays in the street.", true, [R.asu]);
  const du = L.find(l => l[0] === "demand" && l[1] === "uhi"); if (du && du[3] === "loop") { du.length = 3; done.push("demand → uhi kept, no longer a cycle link"); }
  const lo = D.LOOPS.find(l => l.id === "cooling");
  if (lo.path.join() !== "demand,inefficientac,uhi") { lo.path = ["demand", "inefficientac", "uhi"];
    lo.summary = "Heat sells cheap air conditioners; cheap units pour more heat into the street; a hotter street sells more air conditioners.";
    lo.film = "The film shows the cycle's core: air conditioning heats the street, and a hotter city needs more of it."; done.push("cycle cooling lengthened"); }
}

// ---- 4.2 food: the storage gap ----
if (FOOD_TOPUP) {
  addNode({ id: "distress", sys: "food", label: "Harvests sold\nin distress",
    desc: "Without storage near the farm, or cash to wait, growers sell at once, below the going price. In India's wheat markets, distress sales go with significantly lower household incomes, and farmers indebted to moneylenders and other informal lenders are less likely to get the support price.",
    sources: [ref(R.storage[0]), ref(R.nccd[0])] }, [R.storage, R.owed, R.income, R.nccd]);
  addLink("spoilage", "distress", "Produce that cannot be stored or cooled has to be sold at once, at whatever price is offered.", false, [R.storage]);
  addLink("farmdebt", "distress", "Growers who owe moneylenders are more often pushed to sell at harvest, below the support price.", true, [R.owed]);
  addLink("distress", "farmdebt", "Selling below the going price leaves households earning less, so debts are harder to clear.", true, [R.income]);
  if (!D.LOOPS.some(l => l.id === "coldgap")) {
    const at = D.LOOPS.findIndex(l => l.id === "farmdebt");
    D.LOOPS.splice(at + 1, 0, { id: "coldgap", group: "people", name: "The storage gap", evidence: "emerging", path: ["farmdebt", "distress"],
      summary: "With no store to wait in and debts to repay, growers sell at harvest below the going price; selling low leaves less to repay, so the next harvest is sold in a hurry too." });
    D.LOOP_PLACES.coldgap = "India's wheat markets, where national survey data from 2012–13 and 2018–19 record sales below the minimum support price.";
    D.LOOP_STAKES.coldgap = { kind: "cost", n: "2.6 points", text: "less likely to sell wheat at or above the support price, for farmers indebted to moneylenders and other informal lenders, in India's national survey data.", by: "Indian Journal of Agricultural Economics, 2025", url: G.get(R.owed[0]).url, where: "India" };
    D.LOOP_SOLUTIONS.coldgap = { items: [
      { id: "active_solar_community_cold_room", name: "Shared solar-powered food cold rooms", type: "active", ev: "reported", why: "Lets growers store produce and wait for a better price." },
      { id: "passive_brick_evaporative_chamber", name: "Brick-and-wet-sand zero-energy produce chamber", type: "passive", ev: "reported", why: "Keeps produce fresh for days without power, so it need not be sold the same day." },
      { id: "nonphysical_parametric_heat_insurance", name: "Parametric heat insurance for income shocks", type: "policy", ev: "reported", why: "Pays out after a heat-hit season, so fewer growers borrow from moneylenders." } ] };
    D.EVIDENCE.coldgap = [{ by: "Indian Journal of Agricultural Economics, 2025", title: G.get(R.owed[0]).title, url: G.get(R.owed[0]).url, type: "Peer-reviewed study",
      where: "India", scale: "National sample survey data, 2012–13 and 2018–19", limit: "An association in survey data for wheat only; it does not show that debt causes the low price.",
      finding: "Farmers indebted to moneylenders and other informal lenders were 2.6 percentage points less likely to sell at or above the support price, and distress sales went with significantly lower household incomes; the authors point to storage and short-term credit as ways out." }];
    done.push("cycle coldgap");
  }
}
// farm-debt loop: more checked evidence
const ev = (loop, rests, rec) => { if (!ok(rests)) return held.push(`evidence ${loop}: ${why(rests)}`); D.EVIDENCE[loop] = D.EVIDENCE[loop] || [];
  if (D.EVIDENCE[loop].some(e => e.url === rec.url)) return; D.EVIDENCE[loop].push(rec); done.push(`evidence ${loop}: ${rec.by}`); };
ev("farmdebt", [R.faoTfp], { by: "FAO and WMO, 2026", title: G.get(R.faoTfp[0]).title, url: G.get(R.faoTfp[0]).url, type: "Joint report of UN agencies", where: "Worldwide", scale: "Global, since 1961",
  limit: "A global estimate; it does not trace farm debt in South or Southeast Asia.", finding: "The loss in global agricultural productivity attributable to heat stress since 1961 is estimated at 21 percent, equivalent to seven years of productivity gains." });
ev("farmdebt", [R.crida], { by: "ICAR-CRIDA, 2022", title: G.get(R.crida[0]).title, url: G.get(R.crida[0]).url, type: "Technical bulletin", where: "Bathinda and Faridkot, Punjab, India", scale: "District field observations, 2022 heatwave",
  limit: "Reported by the research body that promotes the technologies; not an independent evaluation.", finding: "Resilient technologies such as timely sowing with a Happy Seeder could produce wheat yields up to 91-97% of the normal year under the 2022 heat." });
ev("farmdebt", [R.cimmyt], { by: "CIMMYT, 2022", title: G.get(R.cimmyt[0]).title, url: G.get(R.cimmyt[0]).url, type: "Research institute note", where: "North-Western Plains, India", scale: "Regional reading of the 2022 season",
  limit: "An expert reading of one season, not a measured trial.", finding: "Late-sown wheat was likely most affected in 2022 even though many varieties carry heat tolerance." });
ev("cooling", [R.dumping], { by: "UNEP Ozone Secretariat and CLASP, 2023", title: G.get(R.dumping[0]).title, url: G.get(R.dumping[0]).url, type: "Market study", where: "Six Southeast Asian markets", scale: "National sales data, 2021",
  limit: "Measures what was sold, not how units run or the heat they reject.", finding: "6.2 million low-efficiency room air conditioners were sold across six Southeast Asian markets in 2021, 74% of total sales." });
ev("cooling", [R.iecc], { by: "India Energy and Climate Center, UC Berkeley, 2026", title: G.get(R.iecc[0]).title, url: G.get(R.iecc[0]).url, type: "Modelling study", where: "India", scale: "National projection to 2030",
  limit: "A projection that depends on its assumptions about sales and standards.", finding: "Without policy intervention, demand driven by air conditioners could reach 120 GW by 2030." });
// LOOP_STAKES holds one stake per cycle; the cooling trap keeps its own (Singapore's night-time heat).

// ---- levers ----
const V = D.LEVERS, inst = new Set(D.INSTITUTIONS.map(i => i.id));
const addLever = (v, rests) => { if (V.some(x => x.id === v.id)) return; if (!ok(rests)) return held.push(`lever ${v.id}: ${why(rests)}`);
  if (!v.who.every(w => inst.has(w))) return problems.push(`lever ${v.id}: unknown institution`); if (!v.watch || !v.measure || !v.example) return problems.push(`lever ${v.id}: needs a measure, an example and a watch-out`);
  V.push(v); done.push(`lever ${v.id}`); };
addLever({ id: "efficientac", edge: ["demand", "inefficientac"], title: "Efficient air conditioners within reach", who: ["nat", "utilities", "intl"], when: "years",
  measure: "Share of air conditioners sold that meet the highest efficiency level",
  text: "Minimum efficiency standards, public purchasing, rebates and replacement schemes make the efficient unit the one people buy, so a hot year sells fewer power-hungry units.",
  example: "ASEAN's regional roadmap set an efficiency target that more than 400 models on the market already meet. Delhi's electricity regulator approved a rebate for 5-star air conditioners and efficient fans, estimating 815 kWh saved a year for each air conditioner, and CLASP estimates that India's new air conditioner standards could cut peak load by 8–10 GW by 2030.",
  exampleSources: [ref(R.ace[0]), ref(R.derc[0]), ref(R.clasp[0])],
  watch: [{ text: "Reach can stay small: EESL reports 3,146 air conditioners sold under its super-efficient programme, beside 23.59 lakh efficient fans distributed.", sources: [ref(R.eesl[0])] }] },
  [R.ace, R.derc, R.clasp, R.eesl]);
addLever({ id: "heatseed", edge: ["farmdebt", "harvests"], title: "Heat-tolerant seed that farmers can get and want", who: ["agri", "nat", "intl"], when: "years",
  measure: "Area sown to heat-tolerant varieties that farmers chose and replanted",
  text: "Heat-tolerant varieties, sold where farmers buy seed and bred for the grain, taste and market they want, help a harvest survive a hot spell without new borrowing.",
  example: "IRRI's heat-tolerant hybrid IR173374H recorded 60% more grain per plant than a known heat-tolerant variety in trials, and ICRISAT's heat-tolerant chickpea ICCV 92944 has been released in India, Myanmar and Bangladesh.",
  exampleSources: [ref(R.irri[0]), ref(R.icrisat[0])],
  watch: [{ text: "Tolerance is not enough on its own: late-sown wheat was likely hit hardest in 2022 even though many varieties carry heat tolerance.", sources: [ref(R.cimmyt[0])] },
    { text: "Farmers in Odisha choose rice on grain, straw, taste, market demand and cooking time, so a tolerant variety that misses these is unlikely to be grown.", sources: [ref(R.odisha[0])] }] },
  [R.irri, R.icrisat, R.cimmyt, R.odisha]);
if (FOOD_TOPUP) addLever({ id: "farmgatecold", edge: ["farmdebt", "distress"], title: "Shared cold rooms and storage at the farm gate", who: ["agri", "nat", "funders"], when: "years",
  measure: "Growers within reach of shared cold storage or a packhouse",
  text: "Shared cold rooms, packhouses and credit against stored produce let growers wait for a fair price instead of selling at once to repay a loan.",
  example: "Solar cold rooms piloted with apple growers in Himachal Pradesh can precool a tonne of fruit from 30 to 10 °C; Haryana adopted its first cold-chain development policy; and a packhouse planned with the Mithila dairy union in Bihar is designed for 40 tonnes a day. A study of India's wheat markets finds that short-term credit and warehousing can reduce the compulsion to sell immediately.",
  exampleSources: [ref(R.giz[0]), ref(R.haryana[0]), ref(R.storage[0])],
  watch: [{ text: "Some off-grid cold-chain technologies are still emerging and unproven in many markets, and larger solar refrigerators cost about US$1,240–3,800.", sources: [ref(R.esmap[0])] }] },
  [R.giz, R.haryana, R.mithila, R.warehouse, R.esmap]);
addLever({ id: "animalcool", edge: ["livestock", "hunger"], title: "Shade, water and cooling for animals", who: ["agri", "community"], when: "season",
  measure: "Herds with shade, water and cooling through the hottest weeks",
  text: "Shade, drinking water, ventilation and cooler hours for feeding and work keep animals eating and producing through a heatwave, and keep milk, eggs and income flowing.",
  example: "In India's 2022 heatwave, milk yields fell by up to 15%, and resilient technologies helped achieve milk production of 95% of a normal year, ICAR-CRIDA reports.",
  exampleSources: [ref(R.cridaMilk[0])],
  watch: [{ text: "Yield alone hides part of the loss: in Murrah buffaloes, milk fat, protein and solids-not-fat also fell as the temperature-humidity index rose.", sources: [ref(R.jvas[0])] }] },
  [R.cridaMilk, R.jvas]);
const cbd = V.find(v => v.id === "coolbydesign");
if (COOL_TOPUP && cbd.edge.join() === "demand,uhi") { cbd.edge = ["inefficientac", "uhi"]; done.push("coolbydesign edge → inefficientac → uhi"); }
if (ok([R.airlite])) { cbd.watch = cbd.watch || []; const t = "What works depends on the roof it goes on: in Ahmedabad's informal settlements, a translucent ventilation roof made homes hotter than plain tin and asbestos roofs, while an insulated modular roof kept them cooler.";
  if (!cbd.watch.some(w => w.text === t)) { cbd.watch.push({ text: t, sources: [ref(R.airlite[0])] }); done.push("watch coolbydesign"); } }

// ---- 4.3 routes (STORIES, "A route, not a cycle") ----
const S = D.STORIES, ROUTE = "A route, not a cycle";
if (!S.squeeze4) { S.squeeze4 = { title: "The household squeeze", kicker: ROUTE, steps: [
  { edges: [["harvests", "prices"], ["prices", "informal"]], title: "Food costs more", text: "A hot season cuts harvests, and food prices climb in the markets where workers buy." },
  { edges: [["demand", "energypoverty"]], title: "Cooling costs more", text: "The same weeks bring the year's highest cooling bills." },
  { edges: [["heatstroke", "debt"]], title: "Treatment is paid out of pocket", text: "Someone falls ill in the heat, and the clinic bill is paid from savings or a loan." },
  { edges: [["heatstroke", "lost"]], title: "Wages stop", text: "Days too hot or too sick to work are days without pay." },
  { edges: [["lost", "informal"], ["debt", "informal"]], title: "Four pressures, one household", text: "Four pressures arrive in the same hot weeks; a household that can absorb one may not absorb four. That is why protection that reaches the household, not just one of its costs, matters." }] };
  done.push("route squeeze4"); }
if (!S.nightpeak && byId("inefficientac") && has("inefficientac", "power")) { S.nightpeak = { title: "From a shop counter to a night-time peak", kicker: ROUTE, steps: [
  { edges: [["demand", "inefficientac"]], title: "A hot week at the shop counter", text: "Heat drives sudden demand, and the cheapest, least efficient units sell most." },
  { edges: [["inefficientac", "power"]], title: "The evening peak", text: "Millions of units switch on as people come home, keeping demand high after the sun has gone." },
  { edges: [["power", "homes"], ["power", "hsys"]], title: "When the grid gives way", text: "Where the grid cannot keep up, fans stop at home and clinics lose their cooling." }] };
  done.push("route nightpeak"); }

// ---- 4.4 node evidence ----
addSource("demand", "India's Cooling Action Plan projects cooling demand to grow around 8 times by 2037-38 from 2017-18.", R.icap[0], [R.icap]);
addSource("demand", "Electricity demand from room air conditioners in ASEAN is projected to grow from 193 TWh in 2025 to 304 TWh in 2040.", R.aceTwh[0], [R.aceTwh]);
addSource("power", "Room air conditioners have been estimated at 40-60% of India's peak load in the hottest hours.", R.dcs[0], [R.dcs]);
addSource("power", "Demand stays high into the evening, when the grid leans on coal.", R.ieefa[0], [R.ieefa]);
addSource("prices", "In India, a one-unit rise in temperature deviation adds far more to vegetable price momentum than rainfall does.", R.rbi[0], [R.rbi]);
addSource("prices", "Climate-related food price rises in India stay significant for up to nine months.", R.cetex[0], [R.cetex]);
addSource("spoilage", "India loses about USD 18.5 billion of food after harvest every year, a national survey estimates.", R.icrier[0], [R.icrier]);
addSource("coldchain", "India recorded 249 packhouses in 2015, against far larger bulk storage built for a few crops.", R.nccd[0], [R.nccd]);
addSource("coldchain", "Haryana adopted its first cold-chain development policy in 2026.", R.haryana[0], [R.haryana]);
addSource("harvests", "Mid-March heat in 2022 cut India's wheat yields by 10-15 percent, and wheat exports were then banned.", R.usda[0], [R.usda]);
addSource("harvests", "Crop losses from combined heatwaves and low rainfall were observed to be nearly triple, at 24.89 percent.", R.fao2489[0], [R.fao2489]);
addSource("farmwork", "Agricultural workers were found to be 35 times more likely to die from occupational heat exposure than other workers.", R.fao35[0], [R.fao35]);
addSource("farmwork", "Heat's cost in lost wages in India is estimated at US$78 billion a year.", R.iied[0], [R.iied]);
addSource("livestock", "In India's 2022 heatwave, milk yields fell by up to 15%.", R.cridaMilk[0], [R.cridaMilk]);
addSource("livestock", "In buffaloes, milk fat and protein fall as heat and humidity rise, not only the amount of milk.", R.jvas[0], [R.jvas]);
addSource("fisheries", "More than 40 million people in the Lower Mekong Basin depend on or work in fisheries.", R.mrc[0], [R.mrc]);
addSource("fisheries", "Fish farmers in Bangladesh are advised to use aerators and add groundwater to keep ponds within safe limits.", R.aerator[0], [R.aerator]);
addSource("energypoverty", "Only 8 percent of Indian households own an air conditioner.", R.own8[0], [R.own8]);

if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
console.log(`${DRY ? "Would apply" : "Applied"} ${done.length}:\n- ${done.join("\n- ")}`);
if (held.length) console.log(`Held back until their terms are found:\n- ${held.join("\n- ")}`);
if (!DRY) Object.keys(D).filter(f => f !== "SYSTEMS" && f !== "INSTITUTIONS").forEach(f => fs.writeFileSync(core(f), ser(D[f]) + "\n"));
