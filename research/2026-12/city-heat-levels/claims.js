// Common Shade: lines read from original Red Cross and Red Crescent publications on acting early in cities, December 2026:
// three city studies that each propose a heat level (Dhaka, Rajshahi, Nepalgunj), the street cooling centres opened on a
// forecast in Hanoi, and a review of warning systems in Central and South America. They add to pages already built.
//   page: a block in tools/city-heat-levels-text.js ("place", "early", "nepal", "bangladesh"), a page of tools/org-lines.js
//   ("cooling-spaces"), or "record" for words held in data (the Evidence map, an action's practical guide)
//   pdf: the page of the file a line was read on. Terms are the exact words the source check looks for.
"use strict";
const S = (id, title, publisher, year, kind, url) => ({ id, title, publisher, year, kind, url });
const CC = "Red Cross Red Crescent Climate Centre", CDKN = "https://cdkn.org/sites/default/files/2022-04/";
const SOURCES = [
  S("ct-dhaka", "Feasibility study on heatwave in Dhaka", "Bangladesh Red Crescent Society", 2021, "Study report", "https://www.anticipation-hub.org/Documents/Feasibility_Study/Feasibility_Study_on_Heatwave_in_Dhaka.pdf"),
  S("ct-nepalgunj", "Identification of heat threshold and heat hotspots in Nepalgunj, Nepal", CC, 2022, "Study report", CDKN + "RCCC%20Heat%20Threshold%20Report-Nepalgunj%2C%20Nepal.pdf"),
  S("ct-rajshahi", "Identification of heat threshold and heat hotspots in Rajshahi, Bangladesh", CC, 2022, "Study report", CDKN + "RCCC%20Heat%20Threshold%20Report-Rajshani%2C%20Bangladesh.pdf"),
  S("ct-ewea", "Early warning early action in secondary cities in South Asia: guidance note", CC, 2022, "Guidance note", CDKN + "RCCC%20Guidance%20Note-EWEA.pdf"),
  S("ct-hanoi", "Heat waves in Hanoi: how anticipatory action can help to mitigate a growing urban threat", "Anticipation Hub and German Red Cross", 2023, "Practice briefing", "https://www.anticipation-hub.org/Documents/Briefing_Sheets_and_Fact_Sheets/FbF-Urban-Areas_FINAL.pdf"),
  S("ct-csa", "Extreme heat in Central and South America: final report", "Global Disaster Preparedness Center", 2022, "Report", "https://preparecenter.org/wp-content/uploads/2023/09/Extreme-heat-in-CSA-Final-report-.pdf"),
];
const L = (key, page, at, src, pdf, terms, text) => ({ key, page, at, src, pdf, terms, text, kind: "report" });
const LINES = [
  // ---- /paying-when-heat-strikes/#own-level ----
  L("ctDhakaLevel", "place", "Dhaka", "ct-dhaka", 22, ["38, 42, and 47 for medium, high and extreme", "the health impacts of heatwaves start at a heat index of"], "The first of three levels, chosen for a pilot because effects on health were seen from there."),
  L("ctDhakaCity", "place", "Dhaka", "ct-dhaka", 20, ["UHI) eﬀect for Dhaka city is 2.38"], "The study adds 2.38 °C for the city's own extra heat."),
  L("ctRajLevel", "place", "Rajshahi", "ct-rajshahi", 39, ["HI ranges from 41 to 70", "least impact limit, or HI 41"], "The lowest point of the range seen in extreme heat spells there."),
  L("ctRajCity", "place", "Rajshahi", "ct-rajshahi", 27, ["3.68°C"], "The study adds 3.68 °C for the city's own extra heat."),
  L("ctNepLevel", "place", "Nepalgunj", "ct-nepalgunj", 38, ["reduced by 20 per cent when the heat index was 47", "or HI 40.85 should be considered"], "The level at which one survey found that rickshaw pullers and auto drivers earned 20% less. The study also names a lower level, 40.85, as the least at which effects are seen."),
  L("ctNepCity", "place", "Nepalgunj", "ct-nepalgunj", 25, ["1.01°C"], "The study adds 1.01 °C for the city's own extra heat."),
  // ---- /paying-when-heat-strikes/#calm-days ----
  L("ctDhakaCheck", "early", "", "ct-dhaka", 13, ["1 March 2020 to 28 April 2020"], "For Dhaka, a Red Crescent study set the national weather service's forecasts beside what one station recorded from 1 March to 28 April 2020."),
  L("ctDhakaCalm", "early", "", "ct-dhaka", 14, ["58 out of 100 forecasts", "there will be 67"], "When a very hot day was forecast three days ahead, 58 in 100 of those forecasts were followed by a cooler day than expected. Five days ahead, it was 67 in 100."),
  L("ctDhakaSteps", "early", "", "ct-dhaka", 22, ["Mobilize resources", "5 days (actual 4"], "The study's pilot works with this in two steps: get ready about ten days ahead, and act about five days ahead."),
  // ---- /countries/nepal/ ----
  L("ctNepIncome", "nepal", "", "ct-nepalgunj", 37, ["they lose 23% and 20% of their income", "by four hours over six consecutive"], "In Nepalgunj, a survey found that rickshaw pullers lose 23% of their income, and auto drivers 20%, if they work four hours less a day on six peak-heat days in a row."),
  L("ctNepWards", "nepal", "", "ct-nepalgunj", 38, ["five wards are 13, 14, 19, 21 and 22"], "The same study maps five wards as highly exposed to heat (13, 14, 19, 21 and 22), and links this to dense building, few trees and ponds, and busy roads."),
  // ---- /countries/bangladesh/ ----
  L("ctRajIncome", "bangladesh", "", "ct-rajshahi", 38, ["they lose 20% and 18% of their", "if they reduce four hours of work in three days during high"], "In Rajshahi, a survey found that rickshaw pullers lose 20% of their income, and auto drivers 18%, if they work four hours less on three very hot days."),
  L("ctRajEvening", "bangladesh", "", "ct-rajshahi", 38, ["have the option to work in the evening", "have that option"], "Construction workers and street hawkers there can move some work to the evening. Rickshaw pullers and auto drivers do not have that option, the study notes, so a change of hours helps some workers more than others."),
  // ---- /community-cooling-spaces/ ----
  L("ctHanoiVisits", "cooling-spaces", "DAY", "ct-hanoi", 4, ["396 people taking shelter in two centres", "1,787 people in four centres", "79 per cent of visitors"], "In summer 2019, a forecast of extreme heat opened street cooling centres twice in Hanoi. 396 people came to two centres, then 1,787 to four, and 79% of visitors worked outdoors. The briefing counts visits, not changes in health."),
  L("ctHanoiStalls", "cooling-spaces", "DAY", "ct-hanoi", 5, ["one ward and just two tents"], "Hanoi began with two tents in one ward. That small test helped the city's authorities agree to more."),
  // ---- words held in data ----
  L("ctCsaSystems", "record", "evidence-map", "ct-csa", 36, ["put into operation in 2017", "The heat EWS has 34 stations", "the EWS started in 2020 in two departments"], "Heat warning systems run in Argentina, Chile and Uruguay."),
  L("ctCsaSearch", "record", "evidence-map", "ct-csa", 41, ["The search showed no results"], "The review's own search for studies of effects on health returned none."),
  L("ctEwea", "record", "guide", "ct-ewea", 9, ["The first component of an early warning system is risk knowledge", "the fourth component is response capability"], "Guidance for smaller cities on the four parts of a warning system."),
  L("ctNepMethod", "record", "evidence-map", "ct-nepalgunj", 27, ["a rapid and light survey to understand vulnerability", "articles analysis gives an overall indication"], "How the Nepalgunj study was made."),
  L("ctRajMethod", "record", "evidence-map", "ct-rajshahi", 27, ["a rapid and light survey to understand the"], "How the Rajshahi study was made."),
];
const termsBySource = () => { const o = {}; for (const l of LINES) (o[l.src] = o[l.src] || []).push(...l.terms); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id) || null;
const ABOUT = "Red Cross and Red Crescent publications on acting early in cities, read in December 2026";
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
