# Baseline (6 December 2026, before the change)

Counts are read from data, never typed; at this point the map held 90 consequences in 10 systems, 206 links, 21 cycles and 33 levers.

## How the map reads loops, levers and nodes
- `script.js` builds one graph: a hub edge from heat to each system, a direct edge from each system to its consequences, then every link. A cycle's edges come from its `path` (closing back to the first node); a lever acts on the cycles its single `edge` belongs to. A lever's edge has to be an edge of the graph, or the map warns and the lever acts on nothing.
- Each lever has exactly one edge. The brief's "second edge for `cleancool`" cannot be drawn without changing the model in nine builders and the map, so the efficiency examples became their own lever (`efficientac`), and `cleancool` keeps its place on the global cooling loop.
- `STORIES` already holds walk-throughs that are not cycles ("From field to family" runs heat to soil, harvests, prices, hunger and learning). Routes and the household squeeze use that block, with a kicker "A route, not a cycle", so no new interaction is needed. "From a hot March to a city's prices" was already told by "From field to family", so it is not added twice.
- Lengthening `cooling` from demand → urban heat island to demand → inefficient units → urban heat island takes demand → urban heat island out of the cycle. `coolbydesign` sat on that edge; it moves to inefficient units → urban heat island (its own words: "cut the need for air conditioning, and the waste heat it dumps outside"), so it still breaks the cycle. The demand → urban heat island link stays, without the loop flag.

## Where loops are read
`script.js` (map, stories, tour, break-the-loops, briefs), `tools/build-static.js` (/loops/, /actions/), `tools/build-solutions.js`, `tools/build-pages.js`, `tools/build-print.js`, `tools/build-use-with-ai.js` (packs), `tools/build-api-bundle.js` and the Worker, `tools/build-data.js` (checks, HARM_HOPE within two links), llms-full.txt, films (`media/loops/cooling.mp4` narrates the two-step path; D3: kept, with the caption "The film shows the cycle's core").

## Typed counts or paths found
- `workers/api/test/api.test.ts` expected 21 cycles; it now reads the count from the bundle.
