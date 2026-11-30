// Common Shade, heat economy and inclusion: one record per publication, read through Europe PMC (full text where open,
// otherwise the abstract, marked read: "abstract"). New sources carry the exact terms verify-sources.yml has to find
// (batch 2026-12-heat-economy-inclusion). Used by the "Who carries the cost" section of /heat-economy/.
"use strict";
const XML = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
const PMC = id => `https://pmc.ncbi.nlm.nih.gov/articles/${id}/`;
const S = [
  { id: "hei-id-extra-costs", title: "Counting the costs: understanding the extra costs of living with disability in Indonesia to advance inclusive policies within the SDG framework", by: "Marlina et al.", journal: "Frontiers in Rehabilitation Sciences", year: 2024, pmcid: "PMC11534708", place: "Indonesia", result: "measured", transfer: "local",
    finding: "In Indonesia, living with a disability brings extra costs that vary by type, severity and stage of life, and most persons with disabilities and their families cannot afford them; the authors propose discounts on health, education, utilities and transport.",
    limits: "Estimates combine survey data with interviews; costs of heat are not measured.", url: XML("PMC11534708"),
    expect: ["extra costs of living with disability in Indonesia", "unaffordability of these costs for most individuals with disabilities and their families"] },
  { id: "hei-in-nss-costs", title: "Measuring the financial impact of disabilities in India (an analysis of national sample survey data)", by: "Yadav et al.", journal: "PLoS ONE", year: 2023, pmcid: "PMC10569625", place: "India (national survey, 2018)", result: "measured", transfer: "local",
    finding: "In India's 2018 national disability survey, households spent about a fifth of monthly consumption on out-of-pocket costs of disability, and more than half faced catastrophic health spending when a member had a disability.",
    limits: "Survey self-report; costs of treatment and care, not heat.", url: XML("PMC10569625"),
    expect: ["(20.32%) of the household's monthly consumption expenditure was spent on out-of-pocket expenditure for disability", "More than half (57.1%) of the households were pushed to catastrophic health expenditure"] },
  { id: "hei-ph-child-costs", title: "Disability-Related Costs of Children with Disabilities in the Philippines", by: "Carraro et al.", journal: "International Journal of Environmental Research and Public Health", year: 2023, pmcid: "PMC10341990", place: "the Philippines (national survey and interviews)", result: "measured", transfer: "local",
    finding: "In the Philippines, a household with a child with a disability needed an estimated 40% to 80% more spending to reach the same standard of living, mostly for health; the gap was larger where services were not inclusive.",
    limits: "Standard-of-living method; estimates vary with the measure used.", url: XML("PMC10341990"),
    expect: ["between 40% and 80% extra expenditure", "lack of an inclusive environment"] },
  { id: "hei-vn-economic-lives", title: "The Economic Lives of People with Disabilities in Vietnam", by: "Palmer et al.", journal: "PLoS ONE", year: 2015, pmcid: "PMC4510056", place: "northern and central Vietnam", result: "reported", transfer: "local",
    finding: "Families with disabilities in Vietnam described low and unstable income alongside ongoing disability costs, and coping by borrowing, cutting spending, using savings and substituting another family member's labour; social protection did not reach everyone.",
    limits: "Focus groups in two regions; describes experience, not prevalence.", url: XML("PMC4510056"),
    expect: ["borrowing, reducing and foregoing expenditures, drawing upon savings and substituting labour", "Current social protection programs were reported as not accessible to all"] },
  { id: "hei-poverty-disability", title: "Multidimensional poverty and disability: A case control study in India, Cameroon, and Guatemala", by: "Pinilla-Roncancio et al.", journal: "SSM - Population Health", year: 2020, pmcid: "PMC7212179", place: "Mahbubnagar district, Telangana, India (with Cameroon and Guatemala)", result: "association", transfer: "local", read: "abstract",
    finding: "In a district of Telangana, as in the two other settings studied, persons with disabilities faced higher and more intense multidimensional poverty than matched neighbours without disabilities.",
    limits: "One Indian district; case-control design.", url: PMC("PMC7212179"),
    expect: ["face significantly higher levels of poverty"] },
  { id: "hei-tn-women-exposure", title: "Heat Exposure among Adult Women in Rural Tamil Nadu, India", by: "Deshpande et al.", journal: "Environmental Science & Technology", year: 2024, pmcid: "PMC10785747", place: "rural Tamil Nadu, India", result: "measured", transfer: "local",
    finding: "Personal sensors worn by women in rural Tamil Nadu showed heat exposure differing between women in the same place on the same day, with sharp rises in the early morning or evening that the authors link to cooking with solid fuels.",
    limits: "Women aged 40 to 79 in one trial area; the cooking link is the authors' interpretation.", url: XML("PMC10785747"),
    expect: ["potentially a result of cooking with solid fuels", "temperatures differ across individuals in the same area on the same day"] },
  { id: "hei-bd-diupg-protocol", title: "Evaluation of a disability-inclusive ultra-poor graduation programme in Bangladesh: study protocol for a cluster-randomised controlled trial", by: "Carew et al.", journal: "Trials", year: 2026, pmcid: "PMC13386649", place: "Bangladesh", result: "protocol", transfer: "local", ongoing: true,
    finding: "A cluster randomised trial in Bangladesh is testing a graduation programme adapted for persons with disabilities, combining asset transfers with rehabilitation and psychosocial support; no results yet.",
    limits: "Protocol only; not about heat.", url: XML("PMC13386649"),
    expect: ["disability-inclusive ultra-poor graduation", "lack of evidence on which livelihoods interventions are effective for persons with disabilities"] },
];
module.exports = { S, XML, PMC };
