# Assess a heat investment: maintainer spec

`/plan/investment/` (Phase 5.2, December 2026; Act, tier 2). Five connected capabilities that help a team check a proposed heat investment before it is built. The visitor-facing method is `/plan/investment/method/`; the capability manifest for Phase 5A is `docs/phase-5a-capabilities.md`. Research log and milestones: `research/2026-12/heat-investment/LOG.md`.

## Files

| File | Role |
|---|---|
| `tools/heat-investment-text.js` | Every word, definition and rule the pages, llms-full.txt and the check share: `METHOD` (version, review date, schema), `ROUTES`, `CAPS`, `OPEN`, `QUICK`, `DOMAINS`, `CLIMATE`, `SECTOR_LIST`, `CRITERIA`, `GATES`, `MCDA`, `STAGE_LIST`, `WARN`, `INDICATORS`, `IND_DOMAINS`, `IND_FIELDS`, `TRACE`, `METHOD_TEXT` |
| `plan/investment/core.js` | The engine (UMD, `window.CS_HIA` and `require`): record, store and import; gender items; the comparison (values, weights, gates, evaluation, sensitivity, switch points, readings); the warning chain (stages, times, margin, reach); indicators (calculations, search); the note and the plan diff |
| `plan/investment/investment.js` | The page script (an IIFE): binds `data-f` fields and `data-l` lists to the current assessment, saves only on an explicit action, renders each capability from the engine |
| `plan/investment/investment.css` | The pages' own styles, including A4 print |
| `tools/build-heat-investment.js` | Writes the 14 pages, `capabilities.json`, the llms-full.txt section; called by `tools/build-pages.js` |
| `tools/check-heat-investment.js` | The oracle, invariance and edge cases, the store and import, the definitions, and the built pages (fast) |
| `tools/check-heat-investment-ui.js` | Browser check: widths, print, no JavaScript, save, temporary mode, import, delete, a failed save |

## Method rules

- Every rule in `TRACE` names a staged source and the terms it rests on (batch `data/inbox/2026-12-heat-investment/`, `month: 2026-12-heat-investment`), or is marked "Common Shade design choice" with its reason. A source row shows as a source only when `found()` confirms its terms; otherwise the method page shows it as a design choice and the build names it.
- Changing a rule: raise `METHOD.version`, set `reviewed`, and add a row to `TRACE`. A saved conclusion records the version and a fingerprint of its inputs (`rev`), so a later change shows as "changed since reviewed", never silently.
- Answer states: unanswered, unknown, reported, supported, conflicting, not applicable with a reason. A blank is never zero, and never "no".

## The comparison (C)

- Two or three options, with current practice as the reference. Gates (do no harm, maladaptation, safety, dependency, affordability) come before any weighting: an option that fails a gate is set aside with its reason, never scored.
- Eleven criteria. A criterion's value is `100 × (observed − least) / (most − least)` between fixed anchors set before scoring; equal anchors are refused; an observation outside the anchors is reported, never clipped. Criteria valued in words are shown beside the result and left out of the weighted sum.
- Swing weights, normalised and shown as whole points. No tie-breaker; nothing is computed while the weights add to zero.
- Tests: each weight ×0.8 and ×1.2, each criterion left out, ranges at their bounds, and the switch point for the first two options. Readings: "Preferred under these assumptions", "Order changes with priorities", "Evidence ranges overlap", "More evidence needed".
- The oracle in the check: weights 60/40, A = [80, 40], B = [50, 90] give 64 and 66; a first weight of 72 gives 65.7143 and 64.2857; the switch is at 66⅔ raw (62.5 points); A = [70, 90] as a range gives [58, 70]; least 200, most 100, observed 125 gives 75.

## Storage and privacy

- One key, `cs-heat-assessment-v1`: `{ format: "common-shade-heat-assessment", version, rev, assessments, last }`. `last` is an assessment id that exists and a route matching `ROUTE`; /my/ resumes there through the same `readStore`.
- Saved only on Save, after the scope note; temporary mode never writes; a save is read back before "Saved" is shown; a write from another tab is detected by `rev`. Import shows what the file holds before anything changes; delete asks first.
- The address carries only the site's own ids (`?action=`, `?sector=`, `?solutions=`). No network request carries answers. No names, contact details, health records or exact addresses are asked for; a field that looks like contact details gets a warning.
- The plan (`bth-plan-v1`) is read, never written, except from the note's "Add to my plan", which shows the change first and never adds an action twice.

## Scope

No worked assessment, sample dossier, prefilled answer, demo data, pilot result or impact claim is published anywhere: the check fails on one. Usability testing with real participants is pending and the method page says so.
