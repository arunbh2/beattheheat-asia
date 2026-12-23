# Land, water and heat: research record (December 2026)

For maintainers. How the parts fit together is in `docs/land-water-heat.md`.

- `claims.js`: 24 sources and 35 lines, each with the exact words it rests on. `stage.js` stages batch `2026-12-land-water-heat`; `verify-sources.yml` reads it; `gate.js` writes `confirmed.json` and `dropped-after-check.json`.
- `inventory.js`: every CoRE Stack item found and what was done with it. It writes `INVENTORY.md` and `COVERAGE.md`.

## What was read

| Route | Result |
|---|---|
| Sitemaps of core-stack.org and docs.core-stack.org, and the blog's own pages | 139 addresses, all opened on 22 and 23 December 2026 |
| Landscape Explorer | State, district and tehsil lists read in full: 26 states, 220 districts, 648 tehsils. Figures loaded for eight areas |
| Earth Engine apps | Datasets directory and tree health app opened; the pest dashboard answered 502 |
| Commons Connect on Google Play | Listing and privacy policy read; the app was not installed |
| GitHub organisation | 25 public repositories listed, 2 of them archived. No code was run |

Not reached: anything behind a sign-in (`dashboard.core-stack.org`, the data services, the MCP server, the make-your-own land cover map), the map tiles inside the Explorer, and videos. Coverage of the public pages was complete on those dates; the rest was not seen.

## What was held or left out

- `ako-news`: the page refused the checker, so Akola shows one news report and says so.
- News pages on Akola name politicians. No name is repeated.
- Amravati and Yavatmal have no city page here. They stay as assessed places in `COVERAGE.md`.
- The Explorer's list of rural schemes is not offered to any city body.
- No taxonomy term or evidence statement was added. The guide links to solution records that already carry approved classifications.

## Keeping it right (recommended, not scheduled)

| When | What | If it changed |
|---|---|---|
| Monthly | Open both tools without an account | Change `checked` and `tested` in `data/land-water-heat/resources.json`, or withdraw the source |
| Every quarter | Read the Explorer's lists again; look for a new manual or land cover version | Edit `places.json`, run `inventory.js`, rebuild |
| Before each hot season | Read again what the three Maharashtra cities say about their water | Stage the new record; an old news line goes |

To take a map away from a city, set `explorer.listed` to false. To take a tool away, put its source in `data/reconcile/holds.json` through a decision. To remove the whole guide, revert its merge commit and rebuild.
