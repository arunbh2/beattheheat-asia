# Let the map tell the cooling and food stories itself

**Implementation brief, written for the agent that will carry it out. Status: awaiting the owner's approval (6 December 2026). Nothing below is built until the owner approves it, and the owner's answers to the four decisions in section 9 are part of that approval.**

---

## 1. The question beneath the request

The two new lenses, /understand/cooling-trap/ and /understand/food-and-agriculture/, explain the cooling and food stories well, but they sit beside the map. The map itself still tells those stories in two steps each:
- the cooling trap is "demand, then urban heat island";
- the farm-debt loop is "harvests, then debt".

A city official, a dairy cooperative, a utility planner or a funder who opens the map does not yet see what the lenses show:
- how a cheap air conditioner becomes a night-time grid peak and a hotter street;
- how a hot March becomes a lost harvest, a spoiled crate, a price rise nine months long, and a household squeezed from four sides at once.

So the real question is: **how does the map show heat moving through the machinery meant to protect people, and where that machinery can be interrupted, without saying more than the evidence holds?**

The second request follows from it. Signals is where the site follows what moves in the field. Every development these lenses read that changes what decision-makers can do is on Signals, and each lens page shows what is moving now. Both stay in step by construction, not by maintenance.

## 2. What exists today (from the code, 6 December 2026)

**The map**
- Counts are calculated, never typed. Today: 90 consequences in 10 systems, 206 links, 21 loops and 33 levers in `data/core/`.
- Nodes are placed automatically on rings by system, with label relaxation (`script.js`, around line 275).
- A loop is a closed path whose last link carries the `loop` flag in `LINKS.json`.
- Each loop also lives in `LOOP_GROUPS`, `LOOP_PLACES`, `LOOP_STAKES`, `LOOP_SOLUTIONS`, `EVIDENCE` and `EVIDENCE_STATUS`. It has a narrated film of about 40 seconds (`media/loops/<id>.mp4`), and several pages and the API read it.

**The cooling story is already spread across four loops**

| Loop | Path |
|---|---|
| `global` | heat → energy → demand → emissions |
| `cooling` | demand → uhi |
| `energywater` | power → scarcity → thermal |
| `energypoverty` | energypoverty → heatstroke → debt |

**The food story has the right nodes, but thin loops**
- Nodes: `harvests`, `livestock`, `farmwork`, `fisheries`, `spoilage`, `prices`, `hunger`, `farmdebt`, `coldchain`.
- Loops: `farmdebt` (harvests → farmdebt) and `pumping`.
- Prices already link to `hunger` and to `informal`.

**Evidence and levers**
- Links carry no sources; nodes, levers (`example`, `exampleSources`, `guides`, `watch`) and loops (`EVIDENCE`) do.
- Missing levers: nothing for heat-tolerant seed that farmers can get and want, nothing for cold chains at the farm gate, nothing for keeping animals cool.
- The Ahmedabad roof result is not yet a "Watch for" on `coolbydesign`.

**Checked evidence ready to use**
- In batch `2026-12-system-lenses`, 48 of 56 sources passed, 51 lines are confirmed, and every term was found by `verify-sources.yml`.
- Not confirmed: IEA night cooling, the NSU poultry roof paint, the Telangana cool roof, the BEE gazettes, NEECA, Singapore NEA, IIWBR, Kotz, IRRI Bangladesh.

**Signals and the lenses**
- Signals carries six records from the lenses (IRRI, ACE, IIED, CETEx, FAO-WMO, Haryana) and a Topic filter.
- About 25 other checked lens documents dated 2025–2026 are not yet assessed for Signals. Among them: CLASP on India's 2026 air conditioner standard, the Delhi regulator's rebate order, EESL's programmes, the district cooling roadmap, Viet Nam's cooling plan, Singapore's energy improvement regime, Thailand's hospital replacement, FAO's Cambodia early warning, the RBI vegetable price study and the parliamentary answer on pending crop insurance claims.

**A rule that changes**
The November 2026 gap-lenses rule was "no new dots or cycles; existing names and lever edges stay as they are". The owner's request of 6 December 2026 supersedes it for this work only. The supersession is recorded in `research/2026-12/map-cooling-food/README.md`, and every other part of that rule still holds.

## 3. Design principles (the nuance)

1. **Three shapes, used honestly.**
   - **A cycle** is a closed circle you can say in one breath and that feeds itself.
   - **A route** is a longer chain of consequences that does not return to its start.
   - **A convergence** is many pressures arriving at one household at once.

   Forcing a route or a convergence into a cycle misstates how harm works. The "quadruple squeeze" is a convergence: food prices, peak tariffs, medical bills and lost wages arriving together. It is not a loop, and the map says so.

2. **Longer only where every step is evidenced.** A loop grows by a step only when each new link rests on a confirmed line or a newly staged source that passes, and the circle still closes. A loop stays short where the evidence is short; that is a finding, not a failure.

3. **Every harm ships with its breaks.** Each lengthened or new loop names where it can be interrupted (`LOOP_SOLUTIONS`, lever edges), who holds that point, and what to watch for. A new lever is never added without its measure, who acts, when, one checked example and one documented limit.

4. **Lived reality beside institutional sight.** Each new step says, in its link text, what a person feels, for example "A failed season leaves farmers borrowing to eat and to replant". The lens pages carry how institutions see it. The map links to them, and they link back.

5. **The site's voice.** Humble and diplomatic: no should, must or em dashes; no blame; no ranking of countries, firms or tools. Evidence strength travels as wording ("studies find", "one study found, not yet confirmed elsewhere") and as each loop's `evidence` grade (established or emerging).

6. **One source of words.** Link and node text lives in `data/core`, lens words in `tools/system-lenses-text.js`, Signals records in `signals.json`. The map, /loops/, /actions/, llms-full.txt, the evidence packs and the API all read the same records.

7. **Phones first.** No new weight on the homepage beyond the data itself. A new node's label has to place itself legibly at 390px, or the node is not added. No new animation; reduced motion is respected.

## 4. Proposed changes to the map (the recommended design)

The evidence column names confirmed lines (source id). Anything marked **top-up** needs a source staged and checked in the new batch `2026-12-map-cooling-food` before it can ship. If a top-up source fails, that link is dropped and the design falls back as noted.

### 4.1 The cooling trap, told whole

**New node** `inefficientac` (system: energy). Label: "Cheap, inefficient air conditioners fill homes". Description: "Buyers facing high upfront prices choose the least efficient units, which draw more power and reject more heat for the same cooling."

| New link | Link text (site voice) | Evidence |
|---|---|---|
| demand → inefficientac | "When heat drives sudden demand, the cheapest, least efficient units sell most." | `cool-2023-unep-clasp-sea-dumping` (74% of 2021 sales low-efficiency); `cool-2025-wb-ifc` market context |
| inefficientac → power | "Inefficient units draw more at the peak, into the evening when solar has gone." | `cool-2025-bee-dcs-roadmap` (40-60% of peak); `cool-2025-ieefa-india-peak-power` (9-11 pm loads); `cool-2026-iecc-berkeley-india-ac` (120 GW by 2030) |
| inefficientac → energypoverty | "Higher running costs fall hardest on households that stretched to buy a unit." | `cool-2025-derc-tpddl-dsm` (815 vs 141 kWh a year saved); **top-up** for a household bill source |
| inefficientac → uhi | "More waste heat per unit of cooling warms the street outside." | **top-up**: the peer-reviewed Cooling Singapore / ETH waste-heat study, through Europe PMC |

**Loop `cooling` ("The cooling trap"), lengthened** from demand → uhi to demand → inefficientac → uhi. It closes on the existing uhi → demand link, keeps its id and is graded established at its core. Its summary is rewritten in one breath: "Heat sells cheap air conditioners; cheap units pour more heat into the street; a hotter street sells more air conditioners." If the waste-heat top-up fails, the loop stays demand → uhi and the new node joins as a route (4.3).

**Breaks** (`LOOP_SOLUTIONS` and lever edges):
- `cleancool` gains a second edge, demand → inefficientac, with examples:
  - ASEAN's procurement guidance (more than 400 qualifying models);
  - the Delhi regulator's rebate;
  - EESL's fans and air conditioners;
  - CLASP's 8–10 GW from standards.
- `coolbydesign` gains its "Watch for": the Ahmedabad translucent roof that ran hotter than plain tin (`src-gl-l3-s13`, the checked excerpt).
- `affordablecool` and `coolhousing` keep their edges.

### 4.2 Food: from a hot field to a squeezed household

**New node** `distress` (system: food). Label: "Produce sold in distress at harvest". Description: "Without cooling or storage near the farm, growers sell at once at whatever price is offered."

| New link | Link text | Evidence |
|---|---|---|
| spoilage → distress | "Produce that cannot be cooled has to be sold the same day." | `agri-2024-icrier-post-harvest-loss`; `agri-2025-nccd-cold-chain-transition` (249 packhouses) |
| distress → farmdebt | "Low prices at harvest leave too little to repay or replant." | **top-up** (a study linking post-harvest loss or distress sale to farm income) |
| farmdebt → spoilage | "Indebted growers cannot pay for cold rooms, so more of the next harvest spoils." | `agri-2024-wb-esmap-offgrid-cooling` (cost range); **top-up** for affordability |
| prices → energypoverty, prices → debt (convergence only) | see 4.3 | `agri-2026-cetex-india-food-inflation`, `agri-2025-rbi-vegetable-inflation` |

**New loop `coldgap`** ("The cold-chain gap", emerging): spoilage → distress → farmdebt, closing on farmdebt → spoilage. It ships only if both top-ups pass.

**Loop `farmdebt` stays two steps.** It gains evidence in `EVIDENCE`: FAO-WMO's 21 percent, CRIDA's Happy Seeder, and CIMMYT on late sowing.

**New levers**, each with an edge, who, when, measure, text, one checked example and one documented limit:

| Lever | Edge | Example | Watch for |
|---|---|---|---|
| `heatseed` "Heat-tolerant seed that farmers can get and want" | heat → harvests (or the existing equivalent link) | IRRI IR173374H trials; ICRISAT ICCV 92944 released in three countries | CIMMYT: late-sown wheat suffered despite tolerant varieties; CGIAR Odisha: farmers choose on grain, taste and market, so a tolerant variety alone is not adoption |
| `farmgatecold` "Shared cold rooms and packhouses at the farm gate" | spoilage → prices and spoilage → distress | GIZ solar cold rooms in Himachal Pradesh; the Mithila packhouse; Haryana's cold-chain policy | ESMAP: some off-grid cold-chain technologies still emerging and unproven, at US$1,240–3,800 per larger fridge |
| `animalcool` "Shade, water and cooling for animals" | heat → livestock | CRIDA: resilient technologies held milk at 95% of a normal year in 2022 | JVAS: buffalo milk quality fell with the temperature-humidity index, so yield alone hides the loss |

### 4.3 Routes and the household squeeze (a new, small primitive)

A **route** is a named, narrated chain the map highlights in the same way as a loop. It carries the label "A route, not a cycle", has no `loop` flag, and its words are about where the chain lands, not a return.

Two routes:
- **"From a hot March to a city's prices"**: heat → harvests → prices → hunger and informal. Evidence: USDA 10–15% and the export ban; RBI 2.60; CETEx nine months.
- **"The household squeeze"** (a convergence): prices, energypoverty, heatstroke (treatment costs) and lost each arrive at the same household. This is drawn as four highlighted links into one place, with the words: "Four pressures arrive in the same hot weeks; a household that can absorb one may not absorb four." Evidence: CETEx, RBI, IIED (18.7% kidney symptoms, US$78 billion in lost wages), and `hr-cooling` (8% own air conditioning).

Implementation reuses the loop highlight code with a new block, `ROUTES` (id, name, kind route|convergence, path or links, summary, evidence, lens link). It appears under the loop list on the map and on /loops/ as its own short section. **This is the only new interaction**, so it is decision D2.

### 4.4 Node evidence

Checked sources are added to existing nodes. Each stays a label and URL, as now.

| Node | Sources |
|---|---|
| `demand` | ICAP 8 times by 2037-38; ACE 193→304 TWh |
| `power` | BEE DCS; IEEFA |
| `prices` | RBI; CETEx |
| `spoilage` | ICRIER |
| `coldchain` | NCCD; UNEP Haryana |
| `harvests` | USDA; FAO-WMO 24.89 |
| `farmwork` | FAO-WMO 35 times; IIED |
| `livestock` | CRIDA; JVAS |
| `fisheries` | MRC 40 million; Frontiers aerators |
| `energypoverty` | hr-cooling 8% |

## 5. Signals: following what these lenses see moving

1. **Coverage audit.** Every checked lens document dated 2025–2026 gets one recorded decision in `research/2026-12/map-cooling-food/signals-coverage.json`:
   - *record*: a commitment, rule, fund, plan, service or finding that changes a decision;
   - *folded into* an existing record;
   - *context only*: background evidence, not a development.

   Expected new records, subject to the audit:
   - CLASP / India's 2026 air conditioner standard (commitment: rule, effective milestone);
   - the Delhi regulator's rebate order (rule adopted);
   - EESL's appliance programmes (delivered in part);
   - the district cooling roadmap (guidance);
   - Viet Nam's cooling action plan (plan adopted);
   - Singapore's Mandatory Energy Improvement regime (rule);
   - Thailand's hospital cooling replacement (funding delivered);
   - FAO's Cambodia early warning (service delivered);
   - the RBI vegetable price study (finding);
   - the July 2026 parliamentary answer on pending crop insurance claims (finding).
2. **The Signals model, unchanged.**
   - Commitments are tracked deliverable by deliverable, with dated milestones and evidence terms that passed the check.
   - Evidence states are derived, never typed.
   - A scheduled date reached is never shown as compliance.
   - Missing evidence reads "not verified".
   - Records dated outside the last 45 days never appear in "What moved"; they are filed under their real dates.
3. **Two-way, by construction.**
   - Each record carries `topics` (cooling, food) and `read` (its lens section).
   - Each lens page gains "Moving now in this field", built at each build from Signals records with its topic: furthest step with evidence, date, link.
   - Each new lever is named in the matching records' `levers`, so "Moving now" under each action on /actions/ (`tools/signals-context.js`) picks them up with no new code.
4. **What stays the same.**
   - No State of the field edition changes; the next draft's `from_signals` collects these steps on its own.
   - Counts on /signals/, /whats-new/ and `/v1/signals` stay calculated.

## 6. Evidence protocol

1. **Ledger first.** In `research/2026-12/map-cooling-food/ledger.md`, every proposed node, link, lever, route and record gets one row: the words, the confirmed line or staged source behind it, and its status.
2. **Top-up batch.**
   - Stage only what the ledger lacks, through `stage.js`, into `data/inbox/2026-12-map-cooling-food/`.
   - A source already staged elsewhere keeps its id.
   - Run `verify-sources.yml` with `month: 2026-12-map-cooling-food`.
3. **Patch, audit, apply.** Follow the gap-lenses pattern:
   - one patch file;
   - `audit.js` checks every number and term against its checked source;
   - `apply.js` refuses unconfirmed sources, missing ids and duplicates, and writes `data/core` through `ser()`, keeping its formatting.
   - Nothing in `data/core` is edited by hand.
4. **Data handling.** Nothing is invented and nothing is filled in. A link without a passed source does not ship; the ledger shows it as dropped, with the reason.

## 7. Every surface the change touches

Build each, then confirm it reads the new records rather than a copy:

| Area | Surfaces |
|---|---|
| Data | `data/core` (CONSEQUENCES, LINKS, LOOPS, LOOP_GROUPS, LOOP_PLACES, LOOP_STAKES, LOOP_SOLUTIONS, EVIDENCE, EVIDENCE_STATUS, LEVERS, HARM_HOPE, the new ROUTES) and `data.js` |
| Map | the homepage map (node placement and labels at 390px and 1280px, the route highlight, keyboard order, screen-reader names) |
| Pages | /loops/ ("Read the lens", a routes section); /actions/ (new levers, Watch for, Moving now); the solutions library (`LOOP_SOLUTIONS` breaks, "On the map, it can help break"); the two lens pages ("On the map" deep links to `/#loop-cooling`, `/#loop-coldgap` and routes, plus Moving now); city foodshed lines (link the squeeze route); /evidence-map/ learning agenda (questions re-pointed to the lengthened loops where they fit) |
| Machine-readable | llms-full.txt and the evidence packs (`/packs/` per cycle and action); the API bundle and tests (cycle and lever counts read from data, never typed: today a test expects 21 cycles, and that becomes data-driven) |
| Records and checks | growth entry; CLAUDE.md; positioning doc; `check-system-lenses.js` (loops both ways, routes, levers, Moving now) |

## 8. Phases and gates

| Phase | Work | Gate before the next |
|---|---|---|
| 0. Baseline | Inventory of everything that reads loops, levers and nodes; where counts or loop paths are typed (films, captions, tests, copy); how a new node places itself | Baseline note committed |
| 1. Evidence ledger | Ledger rows for 4–5; top-up batch staged and checked | Every shipping row confirmed; failures dropped with reasons |
| 2. Map | Patch, audit, apply; ROUTES block and highlight; map at 390, 1280 and 320px with 200% text | Map checks, data checks and own screenshots pass |
| 3. Signals | Coverage audit; new records; Moving now on lens pages; levers on records | `check-signals` and `signals-sync` clean |
| 4. Weave | /loops/, /actions/, solutions, lens pages, llms, packs, API, growth, docs | `check-all --fast` |
| 5. Verify and ship | Full `check-all` including browser checks; keyboard walk through a loop and a route; PR, merge, fast-forward; report with everything dropped and every doc/code inconsistency found | Owner informed |

**Stop and ask the owner if:**
- a new node cannot place legibly at 390px;
- a top-up source fails for a link the loop depends on;
- a loop's film would contradict its new path (decision D3);
- any change would alter an existing node's or lever's name or id.

## 9. Four decisions for the owner

- **D1. New nodes.** Two new dots: "Cheap, inefficient air conditioners fill homes" and "Produce sold in distress at harvest". This reverses the November "no new dots" rule for this work. *Recommended: yes.*
- **D2. Routes and the household squeeze.** A small new primitive, "A route, not a cycle", so the squeeze is shown as the convergence it is, not forced into a loop. *Recommended: yes.*
- **D3. Films.** The cooling loop's narrated film describes its two-step path. Options:
  - keep it, with the caption "The film shows the cycle's core";
  - re-render it with the repo's own film tools (Piper voice, Playwright) once the path is final.

  *Recommended: keep with the caption now; re-render as a separate piece of work.*
- **D4. What counts as moving.** Signals records for commitments, rules, funds, plans and services, plus findings only where they change a decision someone can take. *Recommended: yes.*

## 10. What success looks like

| Reader | What they can do |
|---|---|
| A city official in Dhaka | Open the map, press the cooling trap and follow it from a shop counter to a hotter street; press a break point and land on the efficiency standard, the rebate or the cool roof, with what to watch for |
| A dairy cooperative leader | Follow a hot week from the shed to the milk price, and see three levers they or their state can hold |
| A funder | See which of these breaks are moving now on Signals, and which are not verified |
| An AI agent | Read the same loops, routes, levers and records in llms-full.txt and the API, word for word |

Nothing on the map says more than the evidence does, and everything it says is one tap from its source.
