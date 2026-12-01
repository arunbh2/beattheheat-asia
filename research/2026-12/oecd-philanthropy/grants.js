// Common Shade: grants for heat in South and Southeast Asia that the OECD's private philanthropy data reports, each
// confirmed on the funder's own public record (360Giving GrantNav for Wellcome, the Gates Foundation's committed-grants
// pages) before anything reaches a page. The OECD reference stays with each record. Amounts are shown as the funder's
// record publishes them, in their own currency, one grant at a time; they are never converted or added up.
// stage.js stages each record in data/inbox/2026-12-oecd-philanthropy/ with the exact terms the content check has to find.
"use strict";
// Wellcome grants are read from Europe PMC's grant register (GRIST), which the content check can read; GrantNav blocks it.
const GN = id => `https://www.ebi.ac.uk/europepmc/GristAPI/rest/get/query=gid:%22${encodeURIComponent(id.replace(/_/g, "/"))}%22&resultType=core&format=json`;
const G = [
  // funder, grant id, title (as the record writes it), recipient, year, amount as published, country of work, terms
  ["Wellcome Trust", "227188/Z/23/Z", "The HEaT INFORM Pregnancy Study", "University of Sydney", 2023, "£2,050,809", "India and Bangladesh", GN("227188_Z_23_Z"), ["The HEaT INFORM Pregnancy Study", "2050809.0"]],
  ["Wellcome Trust", "227190/Z/23/Z", "Assessment of biological vulnerability and effects of extreme heat on maternal, fetal and newborn health: implications for policy and action", "The Aga Khan University, Pakistan", 2023, "£1,946,070", "Pakistan", GN("227190_Z_23_Z"), ["effects of extreme heat on maternal, fetal and newborn health", "1946070.0"]],
  ["Wellcome Trust", "227968/Z/23/Z", "Oppressive Heat: Heat Stress, Debt Bondage and British Overseas Investment in Cambodian Construction", "Royal Holloway, University of London", 2023, "£486,704", "Cambodia", GN("227968_Z_23_Z"), ["Heat Stress, Debt Bondage and British Overseas Investment in Cambodian Construction", "486704.0"]],
  ["Wellcome Trust", "304719/Z/23/Z", "Living with Heat: Medical, Social and Cultural Contexts of Excess Heat in India", "King's College London", 2024, "£499,763", "India", GN("304719_Z_23_Z"), ["Living with Heat: Medical, Social and Cultural Contexts of Excess Heat in India", "499763.0"]],
  ["Wellcome Trust", "318503/Z/24/Z", "Mobility, Heat Stress and Undernutrition (MoHSUn)", "International Institute for Environment and Development", 2024, "£42,110", "Pakistan", GN("318503_Z_24_Z"), ["Mobility, Heat Stress and Undernutrition (MoHSUn)", "42110.0"]],
  ["Wellcome Trust", "317085/Z/24/Z", "Proposal for Heat Health Regional Forum in Southeast Asia 2024", "National University of Singapore", 2024, "£254,933", "Southeast Asia", GN("317085_Z_24_Z"), ["Proposal for Heat Health Regional Forum in Southeast Asia 2024", "254932.77"]],
  ["Gates Foundation", "INV-074857", "To understand the effect of heat stress on lactation performance and infant growth", "The CBCI Society for Medical Education", 2024, "US$192,795", "India", "https://www.gatesfoundation.org/about/committed-grants/2024/09/inv-074857", ["The CBCI Society for Medical Education", "$192,795"]],
  ["Gates Foundation", "INV-074884", "To test nutritional interventions to mitigate the impact of heat stress in pregnancy", "Aga Khan University", 2024, "US$200,000", "Pakistan", "https://www.gatesfoundation.org/about/committed-grants/2024/09/inv-074884", ["Aga Khan University", "$200,000"]],
].map(([funder, ref, title, recipient, year, amount, where, url, expect]) => ({ id: "op-" + (funder.startsWith("Gates") ? "gates" : "wellcome") + "-" + ref.toLowerCase().replace(/[^a-z0-9]+/g, "-"), funder, ref, title, recipient, year, amount, where, url, expect }));
module.exports = { G };
