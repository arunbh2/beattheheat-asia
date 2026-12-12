# India, district by district: the pipeline

The brief is `briefs/india-heat-atlas-prompt.md`; the owner's decisions of 12 December 2026 are recorded in its section 8. The rules every step keeps are in `atlas/india/atlas-core.js` (fixed 12 December 2026, before any figure was computed) and are tested on fixtures by `tools/check-atlas-india.js`.

| Step | Script | Runs | Writes |
|---|---|---|---|
| Sources | `stage.js` | here | `data/inbox/2026-12-india-heat-atlas/` (checked by `verify-sources.yml`, `month: 2026-12-india-heat-atlas`) |
| Baseline | `baseline.js` | here | `BASELINE.md` (counted, never typed) |
| Feasibility | (measured) | here | `feasibility.md` |
| Spine (Phase 1) | `spine.py` | here (Python, the owner's approval of 12 December 2026) | `data/atlas-india/spine.json`, `data/atlas-india/geometry/<state>.json`, grid weights |
| Observed (Phase 2) | `observed.py` | here | `data/atlas-india/observed/<state>.json` with its validation |
| Projections (Phase 3) | `project.py` | GitHub (`atlas-india-projections.yml`, one job per model) | the branch `atlas-india-data` (`nex/<model>.npz`), never main |
| Ensemble (Phase 3) | `ensemble.py` | here, from the data branch | `data/atlas-india/projections/<state>.json` |
| Rerun | `reproduce.js` | here and on GitHub | compares bundles byte for byte |

Raw downloads are cached in a folder outside the repository (`IHA_RAW`, default the scratch directory); nothing raw is committed. Licences are in `feasibility.md` and travel with the open data.

Prepared and not sent: `review-route.md` (reviewers) and `telangana-note.md` (a note to the Telangana atlas's publisher).
