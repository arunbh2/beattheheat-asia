# Heat insurance: audit of the existing content (briefs/heat-insurance-brief.md, section 1)

29 November 2026. Read from code and data: every mention of parametric, index or heat insurance, basis risk, risk pools, SEWA, VimoSEWA, MHT, Swiss Re, Blue Marble, CelsiusPro and Global Parametrics across `tools/`, `data/` and the research folders.

## Where insurance already lives

- **The canonical home.** `/paying-when-heat-strikes/` is built by `tools/build-pages.js` from `tools/riskfin-data.js`, which reads `research/2026-10/riskfin/R1.json` to `R7.json`.
  - The research is seven modules, all link-checked: instruments, schemes, actors, triggers, effects, country layers, a money ledger and unverified leads.
  - Insurance is its "transfer" layer, one of five layers of financial protection.
  - The page's anchors stay unchanged: `#layers`, `#did-it-pay`, `#s-<scheme>`.
- **Neighbouring pages:**
  - `/paying-for-protection/`: who pays, triggers and survival tests (`FINANCE` block)
  - `/heat-economy/` hub: the heat insurance business kind (`tools/economy-plain.js`)
  - `/social-protection/`
- **Map data and media:**
  - the glossary's "Parametric insurance" and "Basis risk" entries, each with a 36-second video
  - the lever on social protection and heat cash, with its insurance sources
  - `LOOP_SOLUTIONS` ("Parametric heat insurance for income shocks")
  - an `ACTION_SETTINGS` worker example
  - the "heat and lenders" film and the finance short
- **MCP and API.** No MCP server or API exists in the repository. `/for-ai/`, `/openapi.json` and `/.well-known/api-catalog` describe static files only.

## Decision

The new section extends the canonical home as `/paying-when-heat-strikes/insurance/`, with the subpages `products/` and `method/` and the data file `products.json`, each linked back to the page above. Product records are derived at build time from the same research (`tools/heat-insurance.js`), so each scheme keeps one canonical record. Where the research recorded one scheme twice, the records were merged and the second id kept as an alias:

- `sewa_2023` is the same scheme as `sewa_heat_2023`
- `sewa_2024` and `in-sewa-2024` are the same scheme as `sewa_wcs_2024`
- `green_delta_heat` is the same scheme as `green_delta_dairy`

## Blanket claims corrected (brief section 1)

| Where | Before | After |
|---|---|---|
| Glossary, "Parametric insurance" (`data/core/GLOSSARY.json`) | "pays out automatically ... There is no claim form and no damage assessment." | "pays an agreed amount when a measured index ... crosses a threshold set in the contract, instead of assessing each person's loss. Payment still depends on enrolment, a check of the data and a working payment route, and losses the index does not capture go unpaid. The contract's threshold is not a medical safety limit." |
| Heat economy hub, "Heat insurance" (`tools/economy-plain.js`) | "pays out automatically when heat passes a set level" | "pays an agreed amount when a measured heat index passes a level set in the contract ... Payment depends on a check of the data and a working payment route, and losses the index misses go unpaid." |
| Worker example (`data/core/ACTION_SETTINGS.json`) | "Cash that pays out automatically when heat crosses a set threshold, so workers can afford to stop." | "Cash paid when a measured heat index crosses a threshold set in the contract, which can help workers afford to stop; losses the index misses go unpaid." |
| Lever text (`data/core/LEVERS.json`) | "pays out automatically when temperatures cross a danger threshold" | "paid when a measured temperature index crosses a threshold set in the contract (a contract term, not a medical danger line)" |

## Corrections still outstanding

- **The 36-second glossary video** (`media/glossary/parametric.mp4`) was rendered from the earlier glossary wording. Its narration script is not in the repository, so it needs a new script and a re-render with the explainer pipeline.
- **The "heat and lenders" film** (`tools/films/heat-and-lenders.narration.json`) says insurance "pays out automatically when heat crosses a set line". The narration file can be edited, but the film then needs a re-render (Piper voice and Playwright), so it is left for a deliberate media pass.

## What the existing research already does well, and is kept

- Three kinds of trigger kept apart.
- Money kept in its own kind, never added up.
- "Did it pay, and when?" for every scheme.
- Known, inferred and uncertain kept distinct.
- Conflicting threshold figures withheld rather than chosen; for example, the SEWA 2024 district schedule.

## Gaps this audit found

- Policy wordings, schedules and filings are rarely public; most contract fields read "not found".
- The research was link-checked, not content-checked by `verify-sources.yml`. Records derived from it say so, and new research goes through the content check.
- No independent evaluation of welfare, health or debt outcomes was found for any heat product in the region.
