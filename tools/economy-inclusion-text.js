// Common Shade: "Who carries the cost: gender, disability and inclusion" on /heat-economy/ (the hub), with the
// "Who could be left out" question on each kind of protection. One module for the page (tools/build-economy.js) and
// llms-full.txt, so the two never differ. Evidence lines are gated: a flow shows only when its claim or source passed
// (tools/heat-economy.js), a study only when its staged source passed (tools/source-gate.js). The questions are
// Common Shade's suggestions, not findings. Formal disability terms follow tools/disability-terms.js.
"use strict";
const G = require("./source-gate.js"), HE = require("./heat-economy.js");
const T = {
  h: "Who carries the cost: gender, disability and inclusion",
  lede: "The person who needs protection is often not the one who pays for it. For some people that gap is wider. Heat can cut pay where earnings depend on output, add unpaid care at home, raise costs that persons with disabilities already carry, and fall hardest on those least likely to be asked what they need. A product can be well made and still miss them.",
  note: "Gender, disability, age, income, caste, migration and tenure overlap, and they shape cost differently from place to place. Nothing here ranks one group above another.",
  paths: [
    { id: "pay", h: "Pay that falls when heat slows people", what: "Where pay depends on output, such as piece rates, weighed loads or daily targets, every slower hour in the heat comes out of the worker's own pocket. Many of these jobs are done by women.",
      flows: ["f-pk-weighed-pay"], srcs: [["pf-tn-productivity", "Among 1,560 informal outdoor workers in Tamil Nadu, higher workplace heat went with more reported loss of output."], ["src-lk-bd-rmg-factories", "In two Bangladesh garment factories, workers described lunch as the only break, and some were scolded for taking breaks."]],
      ask: ["Does the protection come with paid rest or adjusted targets, so using it costs no pay?", "Who decides the pace of work in heat: the worker, the supervisor or the buyer?"] },
    { id: "care", h: "Unpaid care that grows in heat", what: "Heat adds work at home: cooking in hot rooms, fetching water, caring for children, older persons and persons with disabilities when services close. That work is mostly done by women and girls, and no one pays for it.",
      flows: ["f-sindh-care-time", "f-c-tn-caregiving", "f-care-recovery"], srcs: [["src-lk-madhesh-household-heat", "In Nepal's Madhesh Province, women described hours a day cooking on biomass stoves in hot homes."], ["hei-tn-women-exposure", "Personal sensors worn by women in rural Tamil Nadu showed heat exposure rising sharply in the early morning or evening, which the authors link to cooking with solid fuels."], ["dh-tn-caregiving", "A Perspective from Tamil Nadu argues that heat and service disruption reach families of children with disabilities as a caregiving crisis, mostly for mothers."]],
      ask: ["Does the product or service add unpaid work, such as refilling, cleaning or minding, and who will do it?", "Is anyone paid to do the care and upkeep it needs?"] },
    { id: "disability", h: "The extra costs of disability", what: "Persons with disabilities and their families already pay more to reach the same standard of living: health care, devices, transport, support and power. Heat can add to every one of these, through cooling, charging devices, getting to a cool place, or paying someone to help.",
      srcs: [["hei-in-nss-costs", "In India's 2018 national disability survey, households spent about a fifth of monthly consumption on out-of-pocket costs of disability, and more than half faced catastrophic health spending."], ["hei-id-extra-costs", "In Indonesia, the extra costs of living with a disability vary by type, severity and stage of life, and most families cannot afford them."], ["hei-ph-child-costs", "In the Philippines, a household with a child with a disability needed an estimated 40% to 80% more spending to reach the same standard of living."], ["hei-vn-economic-lives", "Families with disabilities in Vietnam described coping by borrowing, cutting spending, using savings and substituting another member's labour; social protection did not reach everyone."], ["hei-poverty-disability", "In a district of Telangana, persons with disabilities faced higher multidimensional poverty than matched neighbours without disabilities."]],
      reading: "These studies do not measure heat. That heat adds to these costs is Common Shade's reading, and a question worth studying.",
      ask: ["Is the price, the deposit or the running cost within reach of a household already paying the extra costs of disability?", "Does the scheme recognise disability allowances, or count them as income that disqualifies?"] },
    { id: "reach", h: "Reaching and using what is sold", what: "Owning a fan is not the same as being able to run it, and a cooling centre helps only people who can get in. Toilets, water points, steps, transport, language and phones decide who can use protection.",
      flows: ["f-in-toilets"], srcs: [["hx-b-ac-india", "Across 421 districts of India, the median share of households owning an air conditioner was 2%."], ["dh-bd-sanitation", "In Bangladesh, floods and cyclones damaged sanitation more often for persons with disabilities; many, especially women, limited toileting and cut food and water."]],
      ask: ["Can persons with disabilities, women and older persons reach and use it without help, and safely after dark?", "Does it work for people without a smartphone, a bank account or papers in their name?"] },
    { id: "decide", h: "Who designs, buys and is counted", what: "Products and plans reflect the people asked to shape them. When women, persons with disabilities and informal workers help design a scheme, it can change who it serves. When data leaves them out, their costs stay out of sight.",
      flows: ["f-d-sewa-2024-payouts"], srcs: [["pf-gender-scoping", "A scoping review found only five community heat-adaptation interventions in low- and middle-income countries that reported a health outcome, and three did not consider gender."], ["dh-hfps-data", "In rapid surveys during the pandemic, only 3% used disability questions that meet international standards."], ["hei-bd-diupg-protocol", "A randomised trial in Bangladesh is testing a graduation programme adapted for persons with disabilities; results are not yet published."]],
      ask: ["Were women, persons with disabilities and informal workers part of the design, and paid for their time?", "Will the supplier report who uses it, by gender, disability and income, using standard questions?"] }
  ],
  ask: "What to ask before you buy, fund or start",
  editorial: "The questions are Common Shade's suggestions, drawn from the evidence above.",
  lane: "Including women working at home, persons with disabilities, older persons and the people who care for them.",
  open: "Who ends up using these products? Published information rarely says whether they reach families on the lowest incomes. Ask any supplier whether it reaches them, and women and persons with disabilities too, and share what you find.",
  leftOut: "Who could be left out",
  // one question per kind of protection: who could miss out, and why
  seg: {
    "cool-roofs": "Can tenants, women-headed households and persons with disabilities on upper floors get it, and who has to agree?",
    "passive-buildings": "Does the design include step-free entry, accessible toilets and a cool room for people who cannot leave the building?",
    "shade-greening": "Can persons who use wheelchairs, older persons and women vendors reach the shade, and is it safe after dark?",
    "efficient-fans": "Who in the household gets the fan: the person cooking, the older relative, the family member with a disability?",
    "evaporative-cooling": "Who refills and cleans it, and does that add unpaid work, often for women and girls?",
    "efficient-ac": "Is there support for persons who rely on cooling or power for their health, so they can afford to run it?",
    "refrigerant-services": "Are women recruited and trained as technicians, and is the training open to persons with disabilities?",
    "district-cooling": "Do the buildings connected include clinics, care homes and shelters that persons with disabilities and older persons rely on?",
    "cold-chains": "Can women traders and small farmers get space, and is there cold storage for medicines that need to stay cool?",
    "personal-cooling": "Does it fit women's bodies and clothing, pregnant workers, and workers who use prostheses or wheelchairs?",
    "heat-sensing": "Are sensors placed where women work at home and where persons with disabilities live, not only outdoors?",
    "heat-data-warnings": "Do warnings come by voice, text, sign language video and easy read, so persons with hearing, visual or intellectual disabilities receive them?",
    "heat-water-services": "Can persons with disabilities reach the tap and the toilet, and do women and girls have privacy and safety there?",
    "workplace-heat-services": "Does the plan include reasonable accommodation for workers with disabilities, and for pregnancy and breastfeeding, without loss of pay?",
    "heat-resilient-agriculture": "Does it reduce or add to women's unpaid work at home and in the field?",
    "heat-ready-healthcare": "Is the clinic step-free and reachable on hot days, with transport for persons with disabilities and women in labour?",
    "cooling-power-flexibility": "Is there a voluntary register of persons who rely on power for medical devices, warned before planned cuts?",
    "heat-insurance": "Can women, informal workers and persons with disabilities enrol in formats they can use, and is disability an exclusion?",
    "cooling-access-finance": "Can women without assets in their name, and persons with disabilities living on allowances, qualify?"
  },
  links: [["/heat-and-disability/", "Disability and extreme heat"], ["/heat-health-and-equity/", "Heat, health and the ability to act"], ["/rest-without-losing-income/", "Rest without losing income"], ["/care-through-heat/", "Care that continues through heat"], ["/heat-economy/where-costs-land/", "Where heat's costs land"], ["/paying-when-heat-strikes/insurance/how-it-works/#equity", "Heat insurance: equity"]]
};
const readable = u => { const m = String(u).match(/(PMC\d+)\/fullTextXML/); return m ? `https://pmc.ncbi.nlm.nih.gov/articles/${m[1]}/` : u; };
// the gated evidence for one pathway: [{ text, label, url, year }]
function lines(p) {
  const F = HE.load().public, out = [];
  (p.flows || []).forEach(id => { const f = F.find(x => x.id === id); if (f && f.evidence) { const s = (f.evidence.sources || [])[0] || {}; out.push({ text: f.evidence.text, label: s.label || "", url: s.url || "" }); } });
  (p.srcs || []).forEach(([id, text]) => { if (!G.passed(id)) return; const s = G.get(id); out.push({ text, label: `${String(s.publisher || "").split(";")[0]}${s.year ? `, ${s.year}` : ""}`, url: readable(s.url) }); });
  return out;
}
function render(esc) {
  const ext = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>` : esc(t);
  return `<section class="cty-s" id="who-carries"><h2>${esc(T.h)}</h2>
          <p class="he-intro">${esc(T.lede)}</p>
          <div class="he-segs">${T.paths.map(p => { const L = lines(p); return `<article class="he-seg" id="carries-${p.id}"><h3>${esc(p.h)}</h3><p>${esc(p.what)}</p>
            ${L.length ? `<ul class="he-checklist">${L.map(l => `<li>${esc(l.text)} <span class="he-small">${ext(l.url, l.label)}</span></li>`).join("")}</ul>` : ""}
            ${p.reading ? `<p class="he-small">${esc(p.reading)}</p>` : ""}
            <p class="he-k"><b>${esc(T.ask)}</b></p><ul class="he-checklist">${p.ask.map(q => `<li>${esc(q)}</li>`).join("")}</ul></article>`; }).join("")}</div>
          <p class="he-small">${esc(T.note)} ${esc(T.editorial)}</p>
          <p class="he-go">${T.links.map(([u, t]) => `<a href="${u}">${esc(t)}</a>`).join(" · ")}</p></section>`;
}
const md = SITE => [`### ${T.h}`, "", `${SITE}/heat-economy/#who-carries`, "", T.lede, "",
  ...T.paths.flatMap(p => [`#### ${p.h}`, "", p.what, "", ...lines(p).map(l => `- Evidence: ${l.text} (${l.label}${l.url ? `, ${l.url}` : ""})`), ...(p.reading ? ["", p.reading] : []), "", `${T.ask}:`, ...p.ask.map(q => `- ${q}`), ""]),
  T.note, T.editorial, "", `#### ${T.leftOut}, kind by kind`, "", ...Object.entries(T.seg).map(([k, q]) => `- ${k}: ${q}`), ""].join("\n");
module.exports = { T, lines, render, md };
