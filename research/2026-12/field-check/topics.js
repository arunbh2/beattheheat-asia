// Hand topic map for the page ledger: each document's PDF pages in ranges, with what they hold and why a page with no
// claim was not extracted. ledger.js joins this to the text and to claims.js (a page with a claim is "extracted").
// Reasons for no extraction:
//   front     cover, title, contents, acknowledgements, licence notice
//   read      read in full; nothing on it is needed for the field check beyond the claims taken from other pages
//   covered   the same point is taken as a claim from another page of the document
//   method    method detail read to judge the claims; equations and tables not reproduced
//   table     a table or figure whose figures are not reused (rankings, personal limits or unchecked arithmetic: see DISCREPANCIES.md)
//   refs      reference list, inventoried in references.json
//   people    names, roles or contact details of individuals: not extracted
//   image     a photograph, a divider or a blank page
"use strict";
const T = {
  A: [[1, 8, "cover, licence, about CEEW, contents", "front"], [9, 16, "executive summary", "read"], [17, 24, "introduction, heatwave definitions, India's 2024 season, plans and their gaps", "read"],
      [25, 39, "approach and method: risk framework, indicators, weights (AHP), IMDAA hazard, trends, normalisation", "method"], [40, 40, "divider", "image"],
      [41, 51, "results: day and night heat, humidity, hazard, exposure and vulnerability findings", "read"], [52, 53, "state table with an overall rank", "table"], [54, 54, "divider", "image"],
      [55, 57, "recommendations and way forward", "read"], [58, 58, "divider", "image"], [59, 59, "acronyms", "front"], [60, 65, "references", "refs"], [66, 67, "the authors", "people"], [68, 68, "back cover", "front"]],
  B: [[1, 2, "cover, acknowledgements", "front"], [3, 4, "executive summary, contents", "read"], [5, 6, "evolution of heat action plans in India", "read"], [7, 8, "barriers to heat action at scale", "read"],
      [9, 12, "the seven layers and the risk framework", "method"], [13, 14, "what CHAITRA enables, by user", "read"], [15, 17, "Agra: wards, land surface temperature hotspots, population heat risk", "read"],
      [18, 20, "Agra: emergency response budget (Table 2) and shelter cost build-up", "table"], [21, 22, "Agra: cool roof priority and Table 3", "table"], [23, 24, "Agra: tree planting priority and Table 4", "table"],
      [25, 27, "Agra: 24-hour heat zones and Table 5", "table"], [28, 29, "Agra: dense housing and the composite index", "read"], [30, 36, "data inputs, framework, limitations", "method"],
      [37, 37, "conclusion", "read"], [38, 41, "references", "refs"], [42, 45, "technical annexure", "method"]],
  C: [[1, 2, "cover, acknowledgements", "front"], [3, 4, "executive summary", "read"], [5, 5, "contents", "front"], [6, 9, "introduction and why current indices underestimate worker risk", "read"],
      [10, 21, "the index and its method: metabolic rate, blood flow and sweat limits, radiant load, heat balance, parameters", "method"], [22, 24, "comparison with existing indices", "read"],
      [25, 28, "results: intensity, zones, operational implications", "read"], [29, 32, "maps of the maximum category reached", "table"], [33, 35, "coverage by measure; moderate conditions; warming", "read"],
      [36, 39, "time to core temperatures (Table 6) and work-rest cycles", "table"], [40, 42, "limitations and future work", "read"], [43, 46, "SHRAM: deployment and how to use it", "read"],
      [47, 48, "conclusion", "read"], [49, 55, "references", "refs"], [56, 69, "appendix: model complexity and comparison of indices", "method"]],
  D: [[1, 1, "download page", "front"], [2, 3, "abstract and introduction", "read"], [4, 5, "data and methods", "method"], [6, 7, "results and Table 1 (prevalence by group)", "read"],
      [8, 10, "figures and tables of results", "table"], [11, 12, "discussion, limitations, conclusion", "read"], [13, 13, "contributions and start of references", "people"], [14, 15, "references", "refs"]],
  E: [[1, 4, "cover, title, authors, contents", "front"], [5, 8, "glossaries (page 6 blank)", "front"], [9, 12, "background: the paper's synthesis", "read"],
      [13, 16, "chapter 1: India's heat challenge (Huybers)", "read"], [17, 19, "chapter 2: forecasts for farmers (Zeppetello)", "read"], [20, 23, "chapter 3: how hot is too hot (Meade, Pillai, Balsari)", "read"],
      [24, 27, "chapter 4: heat solutions are not just on the roof (Rawal, Khosla)", "read"], [28, 30, "chapter 5: heat action plans (Pillai)", "read"],
      [31, 33, "chapter 6: parametric insurance (Buckee, Gow)", "read"], [34, 37, "chapter 7: workforce protections (Nayak, Block)", "read"],
      [38, 40, "chapter 8: the health agenda (Khemka, Krishna)", "read"], [41, 45, "chapter 9: finance for heat adaptation (Bhatotia, Bhatt, Gastelumendi)", "read"],
      [46, 47, "reflection (Khanna)", "read"], [48, 55, "bibliography", "refs"], [56, 56, "back cover", "front"]],
};
// Pages whose reason is "covered" (a point taken elsewhere) rather than the range's default
const COVERED = { A: [9, 10, 11, 12, 13, 14, 15, 16], C: [3] };
module.exports = { T, COVERED };
