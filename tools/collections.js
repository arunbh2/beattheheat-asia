// Common Shade: the collections behind the platform, as doors with their counts. One list, read by the exit card
// ("Everything Common Shade covers", tools/build-everything.js) and the homepage ("The scale of Common Shade",
// tools/build-home.js), so both show the same figures with the same words. Every number comes from the build: the map's
// own data and data/site/counts.json (tools/site-counts.js). Each item: [number, what it counts, the rest of the line, page].
"use strict";
const NEED = ["sources", "studies", "learningQuestions", "lancetReferences", "newsSources", "mediaArticles", "solutions", "hapVerified",
  "schemes", "instruments", "businesses", "funders", "countries"];
function groups(D, C) {
  return [
  { id: "understand", name: "Understand heat", items: [
    [D.CONSEQUENCES.length, "consequences mapped", `with ${D.LOOPS.length} vicious cycles and ${D.LEVERS.length} ways to break them`, "/story/#explore"],
    [D.CITY_PROFILES.length, "city profiles", `and ${C.countries} country snapshots`, "/cities/"],
    [D.HEATWAVES.length, "heatwaves", "that shaped South and Southeast Asia", "/heatwaves/"]] },
  { id: "evidence", name: "The evidence", items: [
    [C.sources, "sources", "cited, every one listed", "/sources/"],
    [C.studies, "studies graded", "cycle by cycle, on the evidence map", "/evidence-map/"],
    [C.learningQuestions, "learning questions", "nobody has answered yet", "/evidence-map/#questions"],
    [C.lancetReferences, "report references", "the Lancet Countdown 2026, in plain language", "/lancet-countdown-2026/"],
    [C.newsSources, "news headlines", `and ${C.mediaArticles} articles studied for how heat is reported`, "/news/"]] },
  { id: "act", name: "What helps", items: [
    [C.solutions, "solutions", "each with an evidence label", "/solutions/"],
    [C.hapVerified, "heat action plans", "verified, from India", "/resources/heat-action-plans/india/"],
    [D.GUIDE.toolkit.length, "planning tools", "from a week in the heat to a plan of your own", "/guide/"]] },
  { id: "fund", name: "Money and people", items: [
    [C.schemes, "schemes", `and ${C.instruments} financial instruments, and whether they paid`, "/paying-when-heat-strikes/"],
    [C.businesses, "businesses", `and ${C.funders} funders in the heat economy`, "/heat-economy/"],
    [D.ORGANISATIONS.length, "organisations", "mapped, each with a profile", "/heat-network/"]] }];
}
module.exports = { groups, NEED };
