// Phase 5.3 ("What will this money change?"): the four playbooks and the exact wording each line of the review's method
// rests on. Shared by stage.js (what the source check looks for) and tools/heat-investment-text.js (TRACE rows, by key).
// Each term was read in the supplied edition (page locators are physical PDF pages) and is looked for in the public copy.
"use strict";
module.exports = {
  cip: { id: "ir-cip", title: "Climate Investment Playbook", publisher: "British International Investment and FMO", year: 2024, edition: "June 2024",
    url: "https://assets.bii.co.uk/wp-content/uploads/2024/06/28115333/Climate-Investment-Playbook-1.pdf",
    alt: { id: "ir-cip-fmo", url: "https://fmo.procurios.cloud/l/en/library/download/urn:uuid:9e463cde-0f60-4ae6-bc68-efcacc39c335/climate-investment-playbook-1.pdf", note: "the same file (identical SHA-256) linked from FMO's playbook page, https://www.fmo.nl/climate-investment-playbook" },
    kind: "Investor guidance", rights: "All rights reserved; read and cited, not reproduced",
    terms: {
      scope: ["This playbook supports PE and VC investors to originate and assess climate deals", "equally applicable to providers of debt capital"],
      dims: ["The Five Dimensions of Impact"],
      proportion: ["Quantifying the proportion of investment going towards climate action", "A company offering climate solutions"],
      turnover: ["Turnover: linked to the specific economic activity"],
      contribution: ["how could the investor support the achievement of the intended impact"],
      risk: ["what is the likelihood the impact will be different than expected"],
      enable: ["enables others to prepare for, prevent, respond to, and/or recover from climate shocks and stresses"],
      gender: ["Gender, diversity, and inclusion are critical factors"],
      notadvice: ["should not be construed as, an offer"] } },
  aric: { id: "ir-aric", title: "Physical Climate Risk Assessment and Management: An investor playbook", publisher: "Adaptation and Resilience Investors Collaborative (ARIC), with UNEP FI as secretariat", year: 2024, edition: "October 2024",
    url: "https://www.unepfi.org/wordpress/wp-content/uploads/2024/10/ARIC-PCR-Playbook-2.pdf",
    alt: { id: "ir-aric-page", url: "https://www.unepfi.org/themes/climate-change/physical-climate-risk-assessment-and-management-an-investor-playbook/", note: "UNEP FI's publication page, which links the PDF" },
    kind: "Investor guidance", rights: "Cite as the playbook's suggested citation; not reproduced",
    terms: {
      scope: ["in the context of corporate finance", "The coverage of climate-related risks is limited to physical climate risk"],
      equation: ["Climate hazards * Exposure * Vulnerability"],
      steps: ["Screening for physical climate risks", "Determining physical climate risk materiality", "Managing physical climate risks"],
      proportion: ["a material and proportional manner"],
      plan: ["Adaptation Action Plan"],
      distributed: ["asset-level assessment is typically impractical"],
      soft: ["Soft adaptation measures"],
      monitor: ["updated residual risk rating"],
      noendorse: ["does not imply endorsement or recommendation"] } },
  imm: { id: "ir-imm", title: "The Climate Impact Investing IMM Playbook", publisher: "Prime Coalition, commissioned by Climate SMILE", year: 2026, edition: "Last updated 27 February 2026 (the file name says May 2026)",
    url: "https://rfcatalytic.org/wp-content/uploads/2026/05/Climate-Impact-Investing-IMM-Playbook_Update-May-2026.pdf",
    alt: { id: "ir-imm-page", url: "https://rfcatalytic.org/climate-impact-investing-imm-playbook/", note: "the RF Catalytic Capital page that Prime Coalition's site links to for the playbook" },
    kind: "Investor guidance", rights: "Read and cited, not reproduced",
    terms: {
      edition: ["LAST UPDATED FEBRUARY 27, 2026"],
      scope: ["intended to address the causes and/or effects of climate change"],
      lookback: ["Some assessments look backward"],
      counterfactual: ["What would likely happen in the absence of this solution"],
      harm: ["Potential Risks of Harm"],
      enabling: ["Enabling or Adapted", "Output-Level A&R", "Outcome Level A&R"],
      systems: ["intended and unintended ripple effects"] } },
  wef: { id: "ir-wef", title: "The Chief Financial Officer Playbook for Resilience Capital: From Climate Risk to Value Creation", publisher: "World Economic Forum, in collaboration with KPMG", year: 2026, edition: "White paper, November 2026",
    url: "https://reports.weforum.org/docs/WEF_Chief_Financial_Officer_Playbook_for_Resilience_Capital_2026.pdf",
    alt: null, kind: "White paper", rights: "All rights reserved; read and cited, not reproduced",
    terms: {
      ladder: ["The Resilience Capital Ladder", "Mandate", "Evidence", "Appraisal", "Funding"],
      owner: ["Name a climate risk owner"],
      timing: ["When losses start matters more than the discount rate"],
      traits: ["Deliver value regardless of hazard", "Perform across multiple futures", "Design for scale"],
      lands: ["Capitalization is one of four common outcomes"],
      fenceline: ["Looking beyond the fenceline"],
      notendorse: ["do not necessarily represent the views of the World Economic Forum"] } }
};
