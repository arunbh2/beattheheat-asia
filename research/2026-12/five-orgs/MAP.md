# Five organisations' heat work: where it went

The owner asked (10 December 2026) to learn what SEEDS, CEEW, WRI with WRI India, C40 Cities and Socratus have done on extreme heat, and to read it into the pages it strengthens, with no page for any organisation. The brief is `briefs/five-organisations-heat-prompt.md`; the decisions are its section 8. Baseline before the work: `BASELINE.md` (`baseline.js`, counted). Discovery: `search-log.json`. Left out: `dropped.md`.

Every line lives in `claims.js` and joins a list a page already has. A line shows only when `found()` in `tools/source-gate.js` confirms every term it names in batch `2026-12-five-orgs-heat` (`stage.js`, then `verify-sources.yml`, then `gate.js`, which writes `confirmed.json` and `dropped-after-check.json`). No new section was needed (D5): each kind of evidence had a place.

| Where | Hook | Lines (keys in claims.js) | Organisation |
|---|---|---|---|
| /heat-risk-assessment/ "Where records are thin" | `THIN` in `tools/wb-heat-text.js` (lede made general, each line names whose work it is) | foCeewDistricts, foCeewNights, foCeewHaps, foLwhCount | CEEW, GHHIN South Asia Hub (hosted by CEEW) |
| | | foWriiIndex, foWriiMp | WRI India |
| | | foCcl, foCclElsewhere (learning from elsewhere: Atlanta), foCclNetworks | WRI |
| | | foC40Acc | C40 Cities |
| | | foSeedsRisk | SEEDS (through Microsoft's feature) |
| /fund/public-finance/ flows | `SE_AT` in `tools/fund-lenses-text.js` | foCeewSdmf, foCeewParametric (a proposal), foLwhNotified | CEEW, GHHIN South Asia Hub |
| /understand/cooling-trap/ street, standards | `SE_AT` in `tools/system-lenses-text.js` | foWriiAcStreet, foWriiBldc | WRI India |
| /community-cooling-spaces/ daytime, public space | `SE_AT` in `tools/cooling-spaces-text.js` | foSeedsShelter | SEEDS (through India Water Portal) |
| | | foIccCentres (the implementer's own planned figures) | Jan Sahas and the Migrants Resilience Collaborative, in Bengaluru's ward climate planning with Socratus, WRI India and C40 |
| /home-is-also-the-workplace/ | `CLAIMS` in `tools/health-equity-text.js`, placed in `tools/build-health-equity.js` | foSeedsTin, foSeedsCost | SEEDS |
| /rest-without-losing-income/ | same | foWriiRiders, foWriiSurat | WRI India |
| | | foSocratusGig | Socratus (through its funder's story) |
| | | foIccMigrants | Migrants Resilience Collaborative, cited by Jan Sahas |

Beyond the lines:

- **Heat network** (`data/core/ORGANISATIONS.json`): a record for WRI (global) beside WRI India (D2), resting on its Cool Cities Lab page; WRI India's link moved from a press interview that names a person to its own heat programme page, and its description now names the work read here. `ORG_SIDE` gives WRI the same side as WRI India; `facets-edits.json` records it as a research body; `research/2026-11/heat-network/apply.js` rewrote `ORG_FACETS`.
- **Heat Tool Finder**: Cool Cities Lab (`research/2026-11/heat-tools/additions-five-orgs.json`), joined only once `c-tool-ccl` is in `confirmed.json`; its limits say the cooling is modelled and the coverage partial.
- **Evidence map**: `apply.js` writes `data/evidence/inbox/2026-12-five-orgs-heat.json`, one entry per document that passed (CEEW's district assessment, the GHHIN South Asia Hub's country report, three WRI India pieces, WRI's Cool Cities Lab release), each with its kind of result and how far it transfers.

How the owner's decisions were applied:

- **D3, guidance from outside Asia as learning.** Only one example from outside Asia is used (Atlanta's 2025 cool roof ordinance), opening with "Learning from elsewhere" and naming its place. Its 1.4 °C is marked as a projection.
- **D4, the organisations' own figures.** Each figure is attributed to the organisation and the kind of document it comes from: CEEW's own index, an implementer's planned reach, a partner's feature. No figure is added to another, and no organisation is compared with another.
- **D5, new sections.** None was needed. One lede was made general ("Where records are thin" now says each line names whose work it is).
- **D6, the window.** Work dated December 2020 to December 2026. The one older item read (WRI India, 2019) is in dropped.md.

India's August 2026 notification of heatwaves as a natural calamity is already a Signals record ("India adds heatwaves to its notified natural calamities"); foLwhNotified only sets CEEW's earlier reading beside it on the public finance page.

Leads for later passes: the Kerala and Assam cooling and heat plans WRI India worked on; peer-reviewed work by the five organisations' staff.
