# The map tells the cooling and food stories (December 2026)

The owner's request of 6 December 2026 ("want the map to tell the cooling and food stories itself, with longer loops and new levers"), carried out from the brief `briefs/map-cooling-food-prompt.md`, approved the same day with decisions D1 to D4 as recommended.

## A rule superseded, for this work only
The November 2026 gap-lenses rule (`research/2026-11/gap-lenses/`) was "no new dots or cycles; existing names and lever edges stay as they are". The owner's approval of 6 December 2026 (D1) supersedes it for this work only: two new consequences, one lengthened cycle, one new cycle, new levers and one lever edge moved. Every other part of that rule still holds: no existing name or id changes, and nothing is published without a checked source.

## Files
- `BASELINE.md`: what reads loops, levers and nodes, and where counts or paths are typed (phase 0).
- `ledger.md`: one row per proposed node, link, lever, route and record, with its evidence and status (phase 1).
- `stage.js`: the top-up batch `data/inbox/2026-12-map-cooling-food/` (two sources), checked by `verify-sources.yml`.
- `patch.js`: the change to `data/core`, written through `ser()`; it refuses any link, lever or source whose terms the checks did not find.
- `signals-coverage.json`: one decision per checked lens document dated 2025 or 2026 (phase 3).
