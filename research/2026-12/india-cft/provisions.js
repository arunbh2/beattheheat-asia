// Common Shade Phase 6.0A.1: the provision register for the Framework of India's Climate Finance Taxonomy
// (Department of Economic Affairs, Ministry of Finance, December 2026; released 17 December 2026).
// One record per provision the amendment's twenty-five review topics rest on. Each record keeps:
//   source id, section, printed page, PDF page, a short verbatim anchor (the check below finds it on that PDF page),
//   a paraphrase in Common Shade's words, scope, qualification, what it means for extreme heat, what it means for
//   Common Shade, and what stays uncertain.
// Printed page = PDF page - 14 in the body (PDF 15 is printed page 1); the glossary is printed iii-iv (PDF 13-14).
// The anchors are also staged as terms (stage.js) so verify-sources.yml checks them against the official PDF on GitHub.
// Run: ICFT_PDF_TEXT=<per-page text JSON> node research/2026-12/india-cft/provisions.js --check
// Without the local text the check is skipped and says so; the staged terms remain the public check.
"use strict";
const FW = "icft-fw-2026", PIB = "icft-pib-2026", DRAFT = "icft-draft-2025";
const P = (id, topic, section, pdf, anchor, o) => Object.assign({ id, topic, sourceId: o.src || FW, section, pdfPage: pdf,
  printedPage: o.printed || (pdf >= 15 ? String(pdf - 14) : null), anchor }, o, { src: undefined });

const PROVISIONS = [
  P("icft-p-objectives", [1], "3.1", 28, "The Climate Finance Taxonomy is a tool to identify activities consistent", {
    paraphrase: "The taxonomy is a tool to identify activities consistent with India's climate goals and transition pathway, to move more money to climate-friendly technologies and activities, and to prevent greenwashing. It covers mitigation, adaptation and resilience building, transition in hard-to-abate sectors and enabling activities.",
    scope: "The whole taxonomy.", qualification: "Objectives, not eligibility rules; consistent with Net Zero by 2070 and Viksit Bharat by 2047.",
    heat: "Heat is not named; protection from extreme heat can sit under adaptation and resilience building.",
    cs: "Common Shade reads heat measures against the adaptation and resilience objective first, and never treats a stated objective as a classification.",
    uncertainty: "How heat-specific measures will be treated is for the sectoral annexes." }),
  P("icft-p-users", [1], "6.14", 39, "diverse potential users who offer, consume, or manage financial products", {
    paraphrase: "Intended users include regulators, policymakers, financial institutions, commercial entities, users of capital, rating agencies and other market participants, across lending, bonds, equity, deposits, funds, labelled instruments and blended finance.",
    scope: "Users and products.", qualification: "A list of potential users, not obligations.",
    heat: "City governments and public budgets are users only as policymakers; household and community actors are not named.",
    cs: "Readers who seek or assess finance (funders, city teams, lenders) may meet the framework; Common Shade explains it without speaking for any user.",
    uncertainty: "Whether public budget tagging will use it is not stated." }),
  P("icft-p-adaptation-first", [2], "6.2", 37, "the taxonomy follows an Adaptation First approach", {
    paraphrase: "Adaptation and resilience building are treated as at least as critical as mitigation, given India's exposure and vulnerability, so the framework integrates adaptation and resilience across all categories and tiers. Mitigation projects must show resilience to projected physical climate risks, if any.",
    scope: "All categories and tiers.", qualification: "'Given available technology and viability'; 'if any' physical risks.",
    heat: "A mitigation project exposed to extreme heat (solar plants, electric fleets, buildings) is expected to show it can withstand it.",
    cs: "Adaptation First becomes a cross-cutting question set for any investment record, not a new dimension (see the amendment).",
    uncertainty: "How resilience is to be demonstrated, and against which hazard projections, is not specified in the framework." }),
  P("icft-p-mitigation", [3], "3.1(a)", 28, "Mitigation - which includes avoidance and removal of GHG emissions", {
    paraphrase: "Mitigation covers avoiding and removing greenhouse gas emissions, reducing emission intensity and improving energy efficiency, including through non-fossil energy.",
    scope: "Mitigation objective.", qualification: "Includes emission-intensity reduction, not only absolute reduction.",
    heat: "Efficient cooling equipment can count as mitigation through energy efficiency; that says nothing about heat protection.",
    cs: "A mitigation reading never implies an adaptation benefit (the amendment's rule 9).",
    uncertainty: "Thresholds await the sectoral annexes." }),
  P("icft-p-mitigation-def", [3], "Glossary", 14, "A human intervention to reduce emissions, or to reduce", {
    printed: "iv",
    paraphrase: "The glossary defines mitigation as an intervention to reduce emissions or emission intensity, improve energy efficiency or enhance greenhouse gas sinks.",
    scope: "Definition.", qualification: "Adapted from the IPCC AR6 WGIII glossary (footnote 8).",
    heat: "None directly.", cs: "Recorded as the framework's own term; Common Shade does not redefine it.", uncertainty: "None." }),
  P("icft-p-adaptation", [4], "3.1(b)", 28, "Adaptation and Resilience Building - action that enhances resilience", {
    paraphrase: "Adaptation and resilience building is action that enhances resilience to climate change, including water management, ecosystem protection and restoration, and geography-specific adaptation measures that lower negative impacts.",
    scope: "Adaptation objective.", qualification: "Examples, not a closed list.",
    heat: "Heat is not among the examples; geography-specific adaptation measures could include heat protection.",
    cs: "Heat protection measures are read as potentially relevant to this objective, pending sectoral guidance.",
    uncertainty: "No heat-specific example or criterion yet." }),
  P("icft-p-adaptation-primary", [4], "6.3", 37, "Investments with the primary objective of enhancing adaptive capacity", {
    paraphrase: "Investments whose primary objective is adaptive capacity and climate resilience (sea-level rise, impacts of extreme climate events, climate-resilient agriculture) are evaluated on their potential to contribute to a more resilient future.",
    scope: "Adaptation-primary investments.", qualification: "'Potential to contribute': no metric is given.",
    heat: "Reducing the impacts of extreme climate events can cover extreme heat.",
    cs: "Supports the 'primary objective is adaptation' branch of the Adaptation First records.",
    uncertainty: "What evidence shows that potential is not specified." }),
  P("icft-p-adaptation-def", [4], "Glossary", 13, "The process of adjustment to actual or expected climate", {
    printed: "iii", paraphrase: "Adaptation is the process of adjustment to actual or expected climate change and its effects, to moderate harm or exploit beneficial opportunities.",
    scope: "Definition.", qualification: "Adopted from the IPCC AR6 WGII glossary (footnote 1).",
    heat: "Applies to heat as to any climate effect.", cs: "Consistent with the source Common Shade already uses (tx-ipcc-ar6-wg2-gloss).", uncertainty: "None." }),
  P("icft-p-resilience-def", [5], "Glossary", 14, "The capacity of interconnected social, economic and ecological", {
    printed: "iv", paraphrase: "Resilience is the capacity of social, economic and ecological systems to cope with a hazardous event, trend or disturbance while keeping their essential function, identity and structure; adaptation measures result in greater resilience.",
    scope: "Definition.", qualification: "From the IPCC AR6 WGIII glossary (footnote 9), with a plain-language gloss.",
    heat: "Keeping essential function during heat matches Common Shade's 'Keep services running' mechanism.",
    cs: "Supports a close, not exact, relationship to service continuity outcomes.", uncertainty: "None." }),
  P("icft-p-cs-activities", [6], "6.6", 37, "Climate Supportive Activities would include the activities that contribute", {
    paraphrase: "Climate supportive activities contribute to one or more objectives through removing or avoiding emissions, reducing emission intensity on a defined pathway, deploying adaptation solutions that reduce risk to the project or build the resilience of assets and communities, or enabling activities including R&D.",
    scope: "Climate supportive basket.", qualification: "Four routes; the adaptation route covers both the project's own risk and assets and communities.",
    heat: "Adaptation solutions that build community resilience to heat fall in the third route, as the framework describes it.",
    cs: "The third route is the main point of contact for heat protection records.",
    uncertainty: "Which heat measures count awaits the annexes." }),
  P("icft-p-baskets", [6, 7, 8, 9], "6.5", 37, "Activities will be classified into two baskets: climate supportive and transition", {
    paraphrase: "Activities fall into two baskets: climate supportive (Tier 1 and Tier 2, by contribution) and transition supportive (one group).",
    scope: "Classification structure.", qualification: "Classification is done by the sectoral annexes, not by users.",
    heat: "None directly.", cs: "Common Shade records the categories as the framework's and never assigns one.", uncertainty: "None." }),
  P("icft-p-tier1", [7], "6.9", 38, "would also be classified as Tier 1 climate supportive activities", {
    paraphrase: "Tier 1 covers activities that remove greenhouse gases, avoid emissions absolutely (for example solar, wind, green hydrogen, zero-tailpipe vehicles), or are adaptation-focused or enhance climate resilience (for example drip irrigation on non-fossil or grid power, resilient farming practices, reducing vulnerability to sea-level rise).",
    scope: "Tier 1.", qualification: "Examples given; the sectoral annexes decide activities and criteria.",
    heat: "Adaptation-focused activities appear in Tier 1 in the framework's own text, so heat adaptation is not pushed to a lower tier by design.",
    cs: "Common Shade may say that the framework places adaptation-focused activities in Tier 1; it never says a given heat project is Tier 1.",
    uncertainty: "Whether a given heat measure is 'adaptation-focused' is for the annexes and the user's assessment." }),
  P("icft-p-tier2", [8], "6.10", 38, "contributes to a reduction in emission intensity, has a defined pathway for further improvement", {
    paraphrase: "Tier 2 covers activities that reduce emission intensity and have a defined pathway for further improvement: an organisation's own disclosed plan, or a national sectoral pathway where one exists.",
    scope: "Tier 2.", qualification: "Examples on the next page: partial carbon capture retrofits, clean cooking stoves, full hybrid vehicles, biomass co-firing.",
    heat: "Efficient air conditioning reduces emission intensity of cooling but is not named; its placement is open.",
    cs: "An efficient air conditioner is never shown as Tier 1 or Tier 2 by Common Shade.",
    uncertainty: "Placement of cooling equipment awaits the buildings and power annexes." }),
  P("icft-p-tier2-examples", [8], "6.10", 38, "partial carbon capture retrofits, clean cooking stoves, full hybrid vehicles", {
    paraphrase: "Illustrative Tier 2 examples: partial carbon capture retrofits, clean cooking stoves, full hybrid vehicles and biomass co-firing in thermal plants.",
    scope: "Tier 2 examples.", qualification: "'Illustrative'.",
    heat: "Clean cooking stoves also reduce kitchen heat, a co-benefit the framework does not mention.",
    cs: "A co-benefit for heat is recorded as Common Shade's reading, separately.", uncertainty: "None." }),
  P("icft-p-transition", [9], "6.11", 38, "no technologically and economically feasible low-emission alternative in India", {
    paraphrase: "Transition supportive activities are those with no technologically and economically feasible low-emission alternative in India, covering energy efficiency improvements or activity-specific emission-intensity reduction; examples include retrofitting buildings with efficient appliances and upgrading industrial machinery.",
    scope: "Transition basket.", qualification: "Continues on page 25: aligned with the Government's stated policy.",
    heat: "Retrofitting buildings with energy-efficient appliances is named; efficient cooling in existing buildings may sit here or in Tier 2, as the annexes decide.",
    cs: "Common Shade shows both possibilities as open, never one.",
    uncertainty: "Overlap between Tier 2 and transition for efficient cooling is not resolved." }),
  P("icft-p-transition-policy", [9], "6.11", 39, "as long as the transition aligns with the Government", {
    paraphrase: "A transition aligned with the Government's stated policy is considered to meet the framework's objectives.",
    scope: "Transition basket.", qualification: "Policy alignment as the test.", heat: "None directly.",
    cs: "Recorded as the framework's rule; not an endorsement by Common Shade.", uncertainty: "Which policy documents count is not listed." }),
  P("icft-p-enabling", [10, 11], "3.1(d)", 28, "Activities that promote mitigation, adaptation and resilience building", {
    paraphrase: "Enabling activities promote mitigation, adaptation and resilience building and the transition, including R&D: for instance waste heat recovery, steel scrap recovery, specialised engineering and architectural services, and manufacture of goods that promote mitigation and adaptation.",
    scope: "Enabling activities.", qualification: "Examples.",
    heat: "Engineering and architectural services for heat-resilient design, and manufacture of goods that promote adaptation (shade, reflective materials), could be enabling.",
    cs: "Matches Common Shade's 'Enabling capability' reading in part: the framework's term covers manufacturing and services, Common Shade's covers capability to act.",
    uncertainty: "Criteria for enabling activities await the annexes." }),
  P("icft-p-rd", [11], "6.6(iv)", 37, "Enabling Activities, including R&D, to meet one or more objectives", {
    paraphrase: "Enabling activities including research and development are one route to climate supportive status.",
    scope: "R&D.", qualification: "Must meet one or more objectives.", heat: "Heat-health and cooling R&D may be relevant.",
    cs: "Studies Common Shade lists are evidence, not R&D activities under the taxonomy.", uncertainty: "None." }),
  P("icft-p-indigenous", [11], "5.1(f)", 33, "technologies developed in the country through Research and Development", {
    paraphrase: "The sectoral annexes are to include, wherever possible, technologies developed in India through R&D in climate-related and enabling technologies.",
    scope: "Principle for the annexes.", qualification: "'Wherever possible'.",
    heat: "Locally developed cooling and passive design may be considered; traditional practices are not mentioned.",
    cs: "Living Knowledge practices are not R&D technologies; no link is inferred.", uncertainty: "Whether vernacular practice counts is not addressed." }),
  P("icft-p-dnsh", [12], "5.1(b)", 32, "does not intend to introduce carve-outs from these", {
    paraphrase: "Do No Significant Harm applies to the taxonomy's other climate objectives: measures prevent or minimise adverse effects on other climate objectives, consistent with India's laws. The taxonomy complements existing environmental, social and governance law and adds no carve-outs.",
    scope: "DNSH principle.", qualification: "Harm to 'other objectives of the Climate Finance Taxonomy', that is, climate objectives.",
    heat: "Cooling that adds emissions or refrigerant harm would engage DNSH towards mitigation; heat measures that harm water or affordability are not covered by the framework's DNSH.",
    cs: "Common Shade's social, distributional and implementation safeguards are kept apart and never presented as the framework's DNSH.",
    uncertainty: "Thresholds for 'significant' are set sector by sector (footnote 67)." }),
  P("icft-p-dnsh-threshold", [12], "5.1(b) footnote 67", 32, "This will be determined more specifically in the sectoral context", {
    paraphrase: "Significant harm means increasing environmental risk, degradation or impact beyond a threshold, to be set in the sectoral context.",
    scope: "DNSH definition.", qualification: "Thresholds pending.", heat: "Water stress from evaporative cooling or peak electricity demand have no threshold yet.",
    cs: "A Common Shade screen can only say 'potential significant harm, sectoral guidance required'.", uncertainty: "All thresholds." }),
  P("icft-p-no-social", [12], "2.5", 25, "does not intend to introduce separate provisions covering other environmental and social", {
    paraphrase: "The taxonomy focuses on climate finance and leaves other environmental and social issues to existing policy, law and regulation.",
    scope: "Scope of the taxonomy.", qualification: "Existing law applies regardless.",
    heat: "Gender, unpaid care, displacement, affordability and worker safety are outside the taxonomy's own criteria.",
    cs: "These stay Common Shade safeguards, labelled as such, with the relevant national law named only where a checked source shows it.",
    uncertainty: "None about the framework; the applicable laws differ by activity." }),
  P("icft-p-proportionality-def", [13], "Glossary", 14, "The framework will differentiate on the basis of size in its application", {
    printed: "iv", paraphrase: "Proportionality means guidelines and rules that are balanced and fair, with flexibility in scope and application, differentiated by size.",
    scope: "Definition.", qualification: "Size-based differentiation.", heat: "Micro and small enterprises (market traders, small workshops) may face simplified criteria.",
    cs: "Recorded as a property of a framework mapping (MSME proportionality may apply), not a Common Shade concept.", uncertainty: "Criteria pending." }),
  P("icft-p-msme", [13, 18], "5.1(h)", 33, "simplified, proportionate criteria for MSMEs", {
    paraphrase: "The sectoral annexes are to include simplified, proportionate criteria for MSMEs, possibly differentiated pathways, capacity building and simplified reporting, so that resource flows to MSMEs are not adversely affected.",
    scope: "MSMEs.", qualification: "Tailored by sector in the annexes.",
    heat: "Most heat-exposed enterprises in markets, kilns and home-based work are micro or informal.",
    cs: "Informal and own-account work may not be an 'MSME' in the registration sense; Common Shade does not assume it is.",
    uncertainty: "How unregistered enterprises are treated is not addressed." }),
  P("icft-p-principal-entity", [18], "6.8", 38, "is encouraged to help build capacities of the MSMEs", {
    paraphrase: "The principal entity in a value chain (a large anchor firm with influence over suppliers) is encouraged to help build MSME capacity; government relaxations for MSMEs modify the scope of the category.",
    scope: "Value chains.", qualification: "'Encouraged'; footnote 71 defines principal entity.",
    heat: "Buyers in garment, food and construction value chains could support heat measures among suppliers.",
    cs: "Supports a role reading (T11) for value-chain buyers; not an obligation.", uncertainty: "None." }),
  P("icft-p-feasible-tech", [14], "6.7", 37, "where technologically feasible", {
    paraphrase: "Resilience measures are expected where technologically feasible.", scope: "Routes i, ii and iv.",
    qualification: "Feasibility qualifies the resilience expectation.", heat: "Cooling the operators of an electric fleet may be feasible; full heat-proofing of an open-air worksite may not.",
    cs: "Feasibility is recorded as the proponent's claim with evidence, never assumed.", uncertainty: "No feasibility test is defined." }),
  P("icft-p-feasible-econ", [15], "Table 2", 40, "Activities for which there is no technologically and economically feasible low-emission", {
    paraphrase: "Economic feasibility, with technological feasibility, separates transition supportive activities from climate supportive ones.",
    scope: "Transition basket.", qualification: "Feasibility 'in India'.", heat: "None directly.",
    cs: "Recorded as part of the framework's classification logic.", uncertainty: "No economic test is defined." }),
  P("icft-p-not-exposed", [16, 17], "6.7", 38, "not exposed to climate change impacts", {
    paraphrase: "Instead of incorporating resilience measures, a proponent can give the financial institution information showing that the activity in that area is not exposed to climate change impacts.",
    scope: "Routes i, ii and iv.", qualification: "The information goes to the financial institution; no method is set.",
    heat: "Almost no location in India is unexposed to extreme heat; a 'not exposed' claim about heat needs local evidence.",
    cs: "The 'Heat risk screening' concept and the Adaptation First questions record what was assessed; an empty assessment is never read as 'not exposed'.",
    uncertainty: "What physical risk assessment suffices is not specified." }),
  P("icft-p-resilience-all", [16, 17], "6.12", 39, "Alternatively, provide information to the financial institution demonstrating", {
    paraphrase: "Transition supportive activities likewise need resilience measures or information showing no exposure.",
    scope: "Transition basket.", qualification: "Same alternative as 6.7.", heat: "Industrial upgrades in hot factories would face the same expectation.",
    cs: "Same Adaptation First records apply.", uncertainty: "As 6.7." }),
  P("icft-p-resilience-table", [16, 17], "Table 2", 40, "The activities will also need to incorporate measures/technologies/actions that enhance", {
    paraphrase: "Table 2 restates that all projects in every category need resilience measures or information showing no exposure, and that MSME relaxations modify scope.",
    scope: "All categories.", qualification: "Constituent elements table.", heat: "As 6.7.", cs: "Confirms the rule applies to Tier 1 too.", uncertainty: "As 6.7." }),
  P("icft-p-mitigation-resilience", [17], "6.13", 39, "Adaptation and Resilience building should be included in all mitigation actions", {
    paraphrase: "Adaptation and resilience building is to be included in all mitigation actions to reduce long-term physical risk, and regulators and institutions are to consider such measures positively.",
    scope: "Mitigation actions.", qualification: "'Considered positively' is guidance to regulators and institutions.",
    heat: "Solar installations, electric fleets and efficient buildings exposed to heat fall under this expectation.",
    cs: "Motivates recording design modifications that protect a mitigation asset or its users from heat ('Heat-resilience design modification').",
    uncertainty: "No criteria yet." }),
  P("icft-p-decision-tree", [6, 7, 8, 9, 16], "6 (decision tree)", 42, "Incorporates measures/technologies/", {
    paraphrase: "The decision tree asks whether an activity aligns with the objectives, whether a feasible low-emission alternative exists, which category applies, and whether it incorporates adaptation measures or is not exposed; otherwise it is not eligible.",
    scope: "Whole classification.", qualification: "Illustrative aid for users.", heat: "An exposed project with no resilience measures ends at 'Not eligible' in the tree.",
    cs: "Common Shade's screen mirrors the question order but never returns 'eligible' or 'not eligible'.", uncertainty: "None." }),
  P("icft-p-sectoral-pathways", [19], "5.1(c)", 32, "adaptation and resilience-building actions shall be integrated into the technical screening criteria", {
    paraphrase: "Classification considers India's sectoral pathways, expected to evolve, and integrates adaptation and resilience building into the technical screening criteria of the sectoral annexes.",
    scope: "Sectoral annexes.", qualification: "Pathways evolve.", heat: "Heat resilience criteria may appear inside each sector's annex rather than as a separate heat annex.",
    cs: "Framework mappings stay 'sectoral guidance required' until an annex is published and checked.", uncertainty: "Timing and content of annexes." }),
  P("icft-p-sectors", [19, 23], "7.1", 44, "At present, there are five Sectoral Technical Committees", {
    paraphrase: "Five Sectoral Technical Committees exist: power, mobility and buildings (mitigation and adaptation co-benefits); agriculture, food and water security (adaptation and resilience); and hard-to-abate sectors (iron, steel and cement). Coverage can expand.",
    scope: "Sectors.", qualification: "Living document; more sectors may come.",
    heat: "Health, education, labour and social protection have no committee; heat measures there connect to the framework only through buildings, power, mobility or water, or not yet.",
    cs: "Test cases in health, social protection and insurance are marked 'outside present sectoral coverage' or 'sectoral guidance required', never excluded.",
    uncertainty: "Future sectors are not named." }),
  P("icft-p-nic-isic", [20], "6.4", 37, "mapped to the corresponding ISIC and/or NIC", {
    paraphrase: "Covered activities will be mapped to ISIC and/or NIC groups for identification and interoperability; financial institutions should also consider how far a project contributes to adaptation and resilience.",
    scope: "Activity identification.", qualification: "The version of ISIC or NIC is not stated.",
    heat: "A heat measure often spans several economic activities (construction, installation, education, maintenance).",
    cs: "Common Shade records economic activities by classification and version, by role (project, implementer, supplier, beneficiary), and never as one code per intervention.",
    uncertainty: "Whether NIC-2008 or NIC-2025 (and ISIC Rev. 4 or Rev. 5) will be used." }),
  P("icft-p-verification", [21], "6.10", 38, "encourage third-party verification and assurances to avoid greenwashing", {
    paraphrase: "For pathways disclosed by proponents, users such as financial institutions and regulators are expected to encourage third-party verification and assurance.",
    scope: "Tier 2 pathways.", qualification: "'Encourage'; footnote 72: accredited or authorised third parties, under Indian regulatory guidance.",
    heat: "No verification of adaptation claims is specified.",
    cs: "Common Shade never states that a project is verified; 'Independent verification' is recorded only with a named, checked report.",
    uncertainty: "Verification of adaptation outcomes is not addressed." }),
  P("icft-p-verification-fn", [21], "6.10 footnote 72", 38, "accredited or authorised third-party entities", {
    paraphrase: "Verification should be by accredited or authorised third parties under Indian regulatory guidance; regulators' greenwashing frameworks (MCA, RBI, SEBI, IFSCA) also apply.",
    scope: "Verification.", qualification: "Refers to existing regulatory frameworks.", heat: "None directly.",
    cs: "Recorded as the framework's rule.", uncertainty: "None." }),
  P("icft-p-imc", [22], "8.1", 46, "under the Chairmanship of the Chief Economic Adviser", {
    paraphrase: "An Inter-Ministerial Committee for Climate Finance Taxonomy, chaired by the Chief Economic Adviser, oversees and validates key decisions, meets at least twice a year, oversees the annexes, can create new committees, and revises the framework preferably once in three years with the Finance Minister's approval.",
    scope: "Governance.", qualification: "Annexes adopted with the consent of the Secretary, DEA.",
    heat: "New sectors (for example health or labour) would come through this committee.",
    cs: "Framework versions are tracked by revision; a revised framework supersedes this record, never silently.", uncertainty: "Review dates are not fixed." }),
  P("icft-p-revision", [22], "8.1(iii)", 46, "preferably once in three years", {
    paraphrase: "The framework is to be revised preferably once every three years, concluded with the consent of the Secretary, DEA and adopted with the Finance Minister's approval.",
    scope: "Revision.", qualification: "'Preferably'.", heat: "None directly.", cs: "Sets the review horizon in the framework registry.", uncertainty: "None." }),
  P("icft-p-joint", [22], "8.2", 47, "The Joint Committee of the Financial Sector", {
    paraphrase: "A Joint Committee of financial regulators and institutions, chaired by the Chief Economic Adviser or a representative, ensures consistency with domestic approaches and guides operationalisation; it meets twice a year.",
    scope: "Governance.", qualification: "Membership in Annex A.", heat: "IRDAI is a member; insurance treatment may be discussed there.",
    cs: "Regulatory guidance from these bodies would be a separate source type in the registry.", uncertainty: "No guidance issued yet as read." }),
  P("icft-p-stc-tor", [23], "Annex B II", 55, "establish technical screening criteria in the sector", {
    paraphrase: "The committees identify technologies, projects and activities, establish technical screening criteria and classify them into mitigation, adaptation and transition categories, with proportionality for small enterprises.",
    scope: "Sectoral committees.", qualification: "Terms of reference.", heat: "The agriculture, food and water committee includes NDMA, which handles heat-wave guidance.",
    cs: "No screening criteria are recorded until a committee's annex is published.", uncertainty: "Timing." }),
  P("icft-p-future-tsc", [24], "9.3", 48, "will recommend technical screening criteria where possible", {
    paraphrase: "In the second stage the committees will identify climate supportive (Tier 1 or 2) and transition supportive technologies, projects and activities and recommend technical screening criteria where possible; their recommendations become annexes.",
    scope: "Next steps.", qualification: "'Where possible'.", heat: "No heat criteria exist yet.",
    cs: "The screening-criteria registry holds a placeholder per committee with status 'not published as read'.", uncertainty: "Timing and content." }),
  P("icft-p-quant", [24], "4.3", 30, "Quantitative thresholds and benchmarks will be incorporated into the sectoral", {
    paraphrase: "Quantitative thresholds and benchmarks go into the sectoral annexes, preferring relative targets (percentage improvements) to absolute benchmarks, and setting out proportionality for MSMEs.",
    scope: "Annexes.", qualification: "'As appropriate'.", heat: "None directly.", cs: "No threshold is invented by Common Shade.", uncertainty: "All thresholds." }),
  P("icft-p-voluntary", [25], "6.15", 39, "intended to be a voluntary guide for users", {
    paraphrase: "The taxonomy is a voluntary guide for identifying investment and lending opportunities and improving comparability, which governments and regulators could also use in policies, schemes and regulations.",
    scope: "Legal status.", qualification: "Voluntary unless a regulator or scheme adopts it.",
    heat: "No project is required to use it.", cs: "Common Shade never describes alignment as compliance or certification.",
    uncertainty: "Whether regulators will make parts mandatory." }),
  P("icft-p-first-version", [25], "9.2", 48, "this document will be the first version of India", {
    paraphrase: "This document is the first version of the taxonomy, setting out the framework that will guide the sectoral annexes; it will be updated periodically.",
    scope: "Version.", qualification: "Living document.", heat: "None directly.",
    cs: "Registry version '2026-12' (first version); the May 2025 draft is recorded as superseded.", uncertainty: "None." }),
  P("icft-p-phases", [25], "1.4", 16, "the proposed work will be conducted in two distinct phases", {
    paraphrase: "Work proceeds in two phases: first the framework and approach, then classification of activities in specific sectors.",
    scope: "Process.", qualification: "None.", heat: "Heat-specific activity lists belong to the second phase.", cs: "Common Shade is reading phase one only.", uncertainty: "Timing of phase two." }),
  P("icft-p-pib-adaptation-first", [2, 25], "Press release", null, "Adaptation First approach", {
    src: PIB, printed: null,
    paraphrase: "The Ministry of Finance's release names the Adaptation First approach as a distinguishing feature and describes the framework as voluntary and evolving, with sectoral technical annexes still to be developed.",
    scope: "Announcement.", qualification: "A press release, secondary to the framework.", heat: "None directly.",
    cs: "Used only to date the release (17 December 2026) and confirm annex status.", uncertainty: "None." }),
  P("icft-p-draft-tier2", [7, 8], "Draft 5.2 Table 1", null, "unmitigated GHG emissions", {
    src: DRAFT, printed: "25",
    paraphrase: "The May 2025 draft placed adaptation activities that may lead to unmitigated emissions in Tier 2 and had no Adaptation First section; the released framework puts adaptation-focused activities in Tier 1 and adds Adaptation First.",
    scope: "Superseded draft.", qualification: "Draft for consultation, superseded on 17 December 2026.",
    heat: "Air conditioning as adaptation with emissions was closer to the draft's Tier 2(c) wording; that wording is gone.",
    cs: "The draft is recorded as superseded and never used for current classification.", uncertainty: "None." }),
];

// Notes on the document itself (read in full, PDF pages 1-57).
const NOTES = [
  "Paragraph numbering repeats '1.19' and omits '1.18' (PDF page 21, printed 7). Citations use the printed numbers as they appear.",
  "Footnote 39 reads 'TThe' (PDF page 20). Recorded as printed.",
  "The framework does not use the word 'heat' except in 'waste heat recovery' (3.1(d), PDF pages 27-28). Every heat reading in this register is Common Shade's.",
  "No sectoral annex is attached. Annex A lists committee membership and Annex B the committees' terms of reference.",
  "The framework names neither the NIC nor the ISIC version (6.4). NIC-2025 (MoSPI, released November 2025) is aligned with ISIC Rev. 5 at the four-digit class.",
];

// The 25 topics the Phase 6.0A.1 amendment asks the review to cover, in its order.
const TOPICS = ["Objectives and intended users", "Adaptation First approach", "Climate mitigation objectives", "Climate adaptation objectives",
  "Climate resilience", "Climate Supportive Activities", "Climate Supportive Tier 1", "Climate Supportive Tier 2", "Transition Supportive Activities",
  "Enabling activities", "Research and development", "Do No Significant Harm", "Proportionality", "Technological feasibility", "Economic feasibility",
  "Physical climate risk assessment", "Adaptation of mitigation investments", "MSME considerations", "Sectoral pathways", "NIC and ISIC mappings",
  "Verification and assurance", "Governance arrangements", "Sectoral Technical Committees", "Future technical screening criteria", "Voluntary status and limitations"];

module.exports = { PROVISIONS, NOTES, TOPICS, FW, PIB, DRAFT };

// node provisions.js --write: the register as Markdown (research) and JSON (the framework record's provisions).
if (require.main === module && process.argv.includes("--write")) {
  const fs = require("fs"), path = require("path");
  const ROOT = path.join(__dirname, "..", "..", "..");
  const out = path.join(ROOT, "data", "taxonomy", "frameworks", "india", "icft-2026-12");
  fs.mkdirSync(out, { recursive: true });
  const rec = PROVISIONS.map(p => ({ id: p.id, framework: "icft-2026-12", sourceId: p.sourceId, section: p.section, printedPage: p.printedPage, pdfPage: p.pdfPage,
    term: p.anchor, topics: p.topic.map(t => TOPICS[t - 1]), paraphrase: p.paraphrase, scope: p.scope, qualification: p.qualification,
    heatReading: p.heat, commonShadeImplication: p.cs, uncertainty: p.uncertainty, kind: p.sourceId === DRAFT ? "superseded draft" : p.sourceId === PIB ? "government press release" : "framework text" }));
  fs.writeFileSync(path.join(out, "provisions.json"), JSON.stringify({ _meta: { what: "Provisions of India's Climate Finance Taxonomy framework (December 2026), each a Common Shade paraphrase with its section, printed page and PDF page. The paraphrase is not the official text; the term is the official words the source check looks for. A provision is usable only once its term was found (tools/source-gate.js found()).", readings: "heatReading and commonShadeImplication are Common Shade's readings; the framework itself names heat only in 'waste heat recovery'.", notes: NOTES }, provisions: rec }, null, 1) + "\n");
  let md = "# India's Climate Finance Taxonomy: provision register\n\nGenerated by `provisions.js --write`. The framework was read in full (PDF pages 1 to 57). Printed page = PDF page minus 14 in the body. Every paraphrase is Common Shade's; the anchor is the official wording the source check (batch `2026-12-india-cft`) looks for. Heat readings and implications are Common Shade's, never the government's.\n\n## Notes on the document\n\n" + NOTES.map(n => "- " + n).join("\n") + "\n";
  TOPICS.forEach((t, i) => {
    md += `\n## ${i + 1}. ${t}\n`;
    for (const p of PROVISIONS.filter(x => x.topic.includes(i + 1))) md += `\n**${p.id}** (${p.sourceId === FW ? "framework" : p.sourceId === PIB ? "press release" : "superseded draft"}, ${p.section}${p.pdfPage ? `, printed page ${p.printedPage ?? "-"}, PDF page ${p.pdfPage}` : ""})\n\n- Paraphrase: ${p.paraphrase}\n- Scope: ${p.scope}\n- Qualification: ${p.qualification}\n- Heat implication (Common Shade's reading): ${p.heat}\n- Common Shade implication: ${p.cs}\n- Uncertainty: ${p.uncertainty}\n- Anchor: "${p.anchor}"\n`;
  });
  fs.writeFileSync(path.join(__dirname, "PROVISIONS.md"), md);
  console.log("wrote", rec.length, "provisions");
}

if (require.main === module) {
  const fs = require("fs");
  const norm = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, "-").replace(/\s+/g, " ").trim();
  const ids = new Set(); let bad = 0;
  for (const p of PROVISIONS) {
    if (ids.has(p.id)) { console.log("duplicate id", p.id); bad++; } ids.add(p.id);
    for (const f of ["paraphrase", "scope", "qualification", "heat", "cs", "uncertainty", "anchor", "section"]) if (!p[f]) { console.log("missing", f, p.id); bad++; }
    if (p.sourceId === FW && !p.pdfPage) { console.log("no PDF page", p.id); bad++; }
  }
  const topics = new Set(PROVISIONS.flatMap(p => p.topic));
  for (let t = 1; t <= 25; t++) if (!topics.has(t)) { console.log("topic not covered", t); bad++; }
  const file = process.env.ICFT_PDF_TEXT;
  if (process.argv.includes("--check") && file && fs.existsSync(file)) {
    const pages = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const p of PROVISIONS.filter(x => x.sourceId === FW)) {
      const ok = norm(pages[p.pdfPage - 1] || "").includes(norm(p.anchor));
      if (!ok) { console.log("anchor not on PDF page", p.pdfPage, p.id, JSON.stringify(p.anchor)); bad++; }
    }
    console.log("anchors checked against the local framework text:", PROVISIONS.filter(x => x.sourceId === FW).length);
  } else if (process.argv.includes("--check")) console.log("local framework text not given (ICFT_PDF_TEXT): anchors left to verify-sources.yml");
  console.log("provisions", PROVISIONS.length, "topics", topics.size, bad ? "PROBLEMS " + bad : "ok");
  process.exit(bad ? 1 : 0);
}
