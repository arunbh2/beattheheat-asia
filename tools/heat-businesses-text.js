// Common Shade: the words of /heat-economy/businesses/ and its per-business pages that llms-full.txt repeats, so the
// page and the plain text never differ. Records come from tools/heat-businesses.js (gated); the page is built by
// tools/build-heat-businesses.js. Questions are Common Shade's suggestions; companies describe their own products.
"use strict";
const HB = require("./heat-businesses.js"), PL = require("./economy-plain.js");
const segNameDefault = id => (PL.segments[id] || {}).name || id;
const T = {
  title: "Businesses offering protection from heat",
  lede: n => `Start-ups, small businesses, social enterprises, non-profits and established companies, from cool roofs and efficient fans to cold storage, heat sensors and insurance. ${n} of them work in South or Southeast Asia.`,
  frame: "Each listing says what the business offers in its own words, who buys and uses it, who pays, and the questions to ask. Nothing here is tested by Common Shade, and being listed is not a recommendation.",
  payer: { household: "Households", employer: "Employers and businesses", city: "Cities and public agencies", programme: "Public and donor programmes", mixed: "Several payers" },
  stage: { established: "Established" },
  kind: { startup: "Start-up", sme: "Small or medium business", "social-enterprise": "Social enterprise", cooperative: "Co-operative", nonprofit: "Non-profit organisation", "corporate-line": "Established company" },
  notFound: "Not found in the sources read.",
  noPrice: "No price published in the sources read; ask for a dated local quote.",
  claimed: "The company's own description; not tested by Common Shade.",
  low: "Reaches low-income users, as the source shows",
  empty: "No business found yet for this choice. This describes the records gathered so far, not the market.",
  gap: {
    h: "What the market has not built yet",
    lede: "Where this list is thin, there may be room for a business, a public service or a partnership. A short list describes the records gathered so far, not the market, and a place with no listing may still have businesses this search did not reach.",
    segH: "Kinds of protection with fewer than three businesses listed",
    ctyH: "Countries with few or no businesses listed",
    none: "No business listed yet",
    ideas: "Ideas for businesses and services",
    tell: "Tell us about a business"
  },
  // what was searched where a kind of protection or a country stays thin (from research/2026-12/heat-businesses/search-log.json)
  searched: {
    "cooling-access-finance": "Pay-as-you-go solar, appliance credit and cooling-as-a-service providers in India, Bangladesh, Cambodia, Kenya and Singapore were searched. Their pages either could not be checked automatically or did not describe paying for cooling, so none is listed yet.",
    "heat-water-services": "Drinking water kiosks and water enterprises in India, Nepal and Cambodia were searched; their pages describe safe water but not its use in the heat, so only water coolers are listed.",
    "shade-greening": "Tree-planting organisations, shade-net makers and shade-structure firms in India and Singapore were searched; the listed organisations are non-profits, and no shade business page could be read automatically.",
    NP: "Fan, air-conditioner, roofing, cold storage and solar businesses in Nepal were searched; most pages could not be checked automatically.",
    KH: "Solar, water, cold storage and appliance businesses in Cambodia were searched; no page could be read automatically or described a heat use.",
    MM: "Cold chain and appliance businesses in Myanmar were searched; none described a heat-protection product on a readable page.",
    LA: "Solar and appliance businesses in Laos were searched; none described a heat-protection product on a readable page.",
    BT: "No business from this country has been looked for yet.", MV: "No business from this country has been looked for yet.", TL: "No business from this country has been looked for yet.", BN: "No business from this country has been looked for yet."
  },
  ask: "Before buying, funding or partnering",
  here: "Businesses offering protection here",
  hereLede: "Businesses that say they sell or deliver protection from heat in this country: cooling, cool roofs, cold storage, heat sensors, warnings, insurance and more.",
  page: {
    help: "How it could help (Common Shade's reading)",
    limits: "Limits and risks",
    trade: "Trade-offs to check",
    evidence: "What the sources show",
    leftOut: "Who could be left out",
    connections: "Connected on Common Shade",
    back: "All businesses"
  }
};
const TRADE = { energy: "Energy", refrigerant: "Refrigerant", water: "Water", end_of_life: "End of life", data_privacy: "Data and privacy", debt_risk: "Credit and contracts" };
const COUNTRY = { AE: "United Arab Emirates", AU: "Australia", BD: "Bangladesh", BN: "Brunei", BT: "Bhutan", CH: "Switzerland", CN: "China", DE: "Germany", DK: "Denmark", FR: "France", GB: "United Kingdom", ID: "Indonesia", IL: "Israel", IN: "India", JP: "Japan", KE: "Kenya", KH: "Cambodia", LA: "Laos", LK: "Sri Lanka", LU: "Luxembourg", MM: "Myanmar", MV: "Maldives", MY: "Malaysia", NL: "Netherlands", NP: "Nepal", PH: "Philippines", PK: "Pakistan", SE: "Sweden", SG: "Singapore", TH: "Thailand", TL: "Timor-Leste", US: "United States", VN: "Vietnam" };
const cname = c => COUNTRY[c] || c || "";
// counts for the "not built yet" view
function gaps(segName) {
  const L = HB.load();
  const segs = HB.SEGMENTS.map(s => ({ id: s, name: segName(s), n: L.bySeg[s].length, searched: T.searched[s] || "" })).filter(x => x.n < 3);
  const ctys = HB.SCOPE.map(c => ({ id: c, name: cname(c), n: (L.byCountry[c] || []).length, searched: T.searched[c] || "" })).filter(x => x.n < 3).sort((a, b) => a.n - b.n || a.name.localeCompare(b.name));
  return { segs, ctys };
}
const md = (SITE, segName) => {
  segName = segName || segNameDefault; const L = HB.load(), P = L.public, g = gaps(segName);
  const line = b => `- ${b.name} (${T.kind[b.kind] || b.kind || "type not stated"}; ${segName(b.segment)}; ${HB.countries(b).map(cname).join(", ") || "country not stated"}): ${b.product}${b.payer ? ` Who pays: ${T.payer[b.payer]}.` : ""} ${SITE}/heat-economy/businesses/${b.id}/`;
  return [`### ${T.title}`, "", `${SITE}/heat-economy/businesses/`, "", T.lede(P.filter(HB.inAsia).length), "", T.frame, "",
    `Data: ${SITE}/heat-economy/data/businesses.json (versioned JSON, every record) and ${SITE}/heat-economy/data/businesses.csv`, "",
    `#### ${T.gap.h}`, "", T.gap.lede, "", `${T.gap.segH}:`, ...g.segs.map(s => `- ${s.name}: ${s.n || T.gap.none}.${s.searched ? " " + s.searched : ""}`), "",
    `${T.gap.ctyH}:`, ...g.ctys.map(c => `- ${c.name}: ${c.n || T.gap.none}.${c.searched ? " " + c.searched : ""}`), "",
    `#### Every business listed`, "", ...P.slice().sort((a, b) => a.name.localeCompare(b.name)).map(line), ""].join("\n");
};
module.exports = { T, TRADE, cname, gaps, md };
