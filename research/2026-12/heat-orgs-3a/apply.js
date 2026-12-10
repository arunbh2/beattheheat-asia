#!/usr/bin/env node
// Common Shade: writes the Evidence map batch data/evidence/inbox/2026-12-heat-orgs-3a.json from wave A's documents on
// extreme heat in Southeast Asia and the thinner South Asian countries, one candidate per study or survey whose source
// passed the check (tools/source-gate.js passed()). Press releases, guidelines, plans and forum notes are read on pages
// only. Findings are written from the documents themselves and labelled by kind of result; each organisation's figures
// stay its own, never added up or compared.
//   node research/2026-12/heat-orgs-3a/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
const R = (id, cycle, where, finding, limit, outcome, result_kind, transfer) => ({ id, cycle, where, finding, limit, outcome, result_kind, transfer });
const ROWS = [
  R("w3a-ghhin-bd", "invisible", "Bangladesh",
    "Bangladesh has no national heat action plan or central body for heat risk yet, with responsibilities spread across institutions; the Narayanganj City Corporation heat action plan combines early warning, preparedness, urban planning, community awareness and identifying who is most exposed.",
    "A hub report drawing on published work and documents; not an evaluation of any plan.", "heat governance and plans", "author interpretation", "local"),
  R("w3a-ghhin-np", "invisible", "Nepal",
    "Heat has no established local warning thresholds or sector advisories in Nepal and no data in the national disaster information portal; in one study cited, only 14.3 per cent of people with heat illness sought care at a health facility.",
    "A hub report; the care-seeking figure comes from one cited study.", "heat warnings and surveillance", "author interpretation", "local"),
  R("w3a-mc-np", "reactive", "Nepal",
    "Proposes pre-approved, dedicated resources for heat preparedness at every level of government and extending the Disaster Management Fund to heat; notes that local and provincial governments often lack staff to interpret weather information.",
    "A policy brief; its proposals are recommendations, not adopted policy.", "financing heat preparedness", "author interpretation", "local"),
  R("w3a-pmi-medan", "invisible", "Medan, Indonesia",
    "In a household survey, only 22 per cent of respondents consistently changed their behaviour in extreme heat, and almost 80 per cent took no action on the warnings they received.",
    "Self-reported survey answers in one city.", "acting on heat warnings", "participant-reported experience", "local"),
  R("w3a-ilo-lk", "poverty", "Sri Lanka",
    "Workplace heat stress cost the equivalent of over 120,000 more full-time jobs in 2023 than in an average reference year, 48 per cent of them in agriculture; air temperature alone may understate heat risk, and WBGT is suggested as the basis for occupational guidelines.",
    "Modelled estimates in a brief; not counted job losses.", "labour productivity in heat", "modelled result", "local"),
  R("w3a-slycan", "poverty", "Maruthamunai and Colombo, Sri Lanka",
    "Home-based handloom weavers cut their working hours in the April to July heat, with only 36 per cent of surveyed workers having natural ventilation and 23 per cent using electric fans; households in Colombo's informal settlements, many in one or two rooms under asbestos or tin roofs, spend more on electricity and water to cope.",
    "Two case studies with small surveys, as the article reports them.", "heat at home and in home-based work", "participant-reported experience", "local"),
  R("w3a-brac-survey", "poverty", "Urban Bangladesh",
    "In a rapid survey in May 2024, rickshaw pullers, electric rickshaw drivers and street vendors could not work their usual hours in the heat; pedal rickshaw pullers worked about two hours less a day, a 22 per cent loss in income.",
    "A news report on a rapid survey; the full survey method is not set out.", "income lost to heat in informal work", "participant-reported experience", "local"),
  R("w3a-concern-bd", "poverty", "Gaibandha and Lalmonirhat, Bangladesh",
    "Farmers working outdoors with little shade or cooling lose productivity and labour capacity in heat, and with them yields; rural respondents lived an average of 4.48 km from the nearest health facility, some up to 28 km.",
    "A survey of 576 people, focus groups and interviews in two districts.", "farm work, income and access to care in heat", "participant-reported experience", "local"),
  R("w3a-dcj-th", "clinic", "Thailand",
    "The national surveillance database recorded 139 heat-related deaths from 2018 to 2023, with a male-to-female ratio of about 7, mostly among men, outdoor workers, older people and people with underlying conditions, rising each year with temperature.",
    "Surveillance counts, which miss deaths not recorded as heat-related.", "heat-related deaths", "observational association", "local"),
  R("w3a-cane-th", "poverty", "Nakhon Sawan Province, Thailand",
    "Measured over the 2023 harvest, sugarcane workers were exposed to unsafe heat against international occupational guidelines for 73 per cent of working time in the cooler months and 91 per cent in the hottest period, and cut fewer stalks per hour as heat rose.",
    "A university story on field measurements; the full study is not reproduced here.", "heat exposure and output in farm work", "measured result", "local"),
  R("w3a-adb-th", "reactive", "Thailand and Southeast Asia",
    "Climate finance for heat-specific measures such as cooling centres and green roofs remains scarce; the report suggests consistent budget allocations written into five-year plans and proposes a road map toward a heat action plan for Thailand.",
    "A report; its road map is a proposal.", "financing heat action", "author interpretation", "comparable"),
];
const candidates = ROWS.filter(r => G.passed(r.id)).map(r => { const s = T.source(r.id);
  return { id: r.id, decision: "accept", title: s.title, url: s.read || s.url, first_author: s.publisher, venue: s.kind, date: s.date || String(s.year || ""),
    review: { cycle: r.cycle, grade: "other", where: r.where, finding: r.finding, limit: r.limit, outcome: r.outcome, result_kind: r.result_kind, transfer: r.transfer } }; });
const out = { week: "2026-12-heat-orgs-3a", note: "Documents on extreme heat in Bangladesh, Indonesia, Nepal, the Philippines, Sri Lanka and Thailand, read on the owner's request of 10 December 2026; sources checked in data/inbox/2026-12-heat-orgs-3a/; findings written from the documents themselves, each organisation's figures kept as its own; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates };
fs.writeFileSync(path.join(__dirname, "..", "..", "..", "data", "evidence", "inbox", "2026-12-heat-orgs-3a.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`evidence map batch: ${candidates.length} of ${ROWS.length} documents (held: ${ROWS.filter(r => !G.passed(r.id)).map(r => r.id).join(", ") || "none"})`);
