# The homepage opening and the shared header

## December 2026: the homepage as a front door (the owner's approval, 12 December 2026)

The five-act story, which was the homepage, moved whole to `/story/` (`story/index.html`, its opening, acts, films and map unchanged). Old addresses keep working: an inline script on the new homepage sends any `/#…` that is not one of its own bands to `/story/#…`, and links across the site point at `/story/#…`. The rules below about the opening now apply to the story's opening.

The homepage (`/`) is built by `tools/build-home.js` from `tools/home-text.js`, with `home.css`. It answers three questions within seconds (authority, relevance, utility).

### Phase 5A (December 2026): the opening as a working surface

The opening (`OPEN` and `MAP` in `tools/home-text.js`) holds, in reading order (the visual brief, 22 December 2026: the map leads):
- the label "Open evidence" (it names no region: `docs/platform-scope.md`), with a link to `/my/` beside it
- one h1, "Understanding extreme heat", and the question "How can one hot day lead to lost wages, power cuts or crowded clinics?"
- the map, the largest object on the screen, with one example path drawn on it from the heat to a consequence, the path in words under it, and "Open the interactive map", the opening's one filled action
- three named consequences (Lost wages, Power cuts, Crowded clinics); pointing at or focusing one draws its path and shows its sentence, with CSS alone. Lost wages is drawn at rest, so a phone and a page without a script always show one whole path
- the search box, which hands what is typed to the header's search dialog and takes focus back when that dialog closes
- four linked counts: cities, solutions, studies, sources. Each is read from `CITY_PROFILES` and `counts.json`; each label stays visible and its accessible name says what is counted.
- six tasks
- "All N systems and how to read the map", a disclosure holding the caption, the systems and the text version of the map (`/the-web/`)

**How the map is drawn.** `tools/home-map/render.js` reads the interactive map's positions into `geometry.json`; `tools/home-map/draw.js` draws them for this page at build time: ten quiet sectors, small dots, thin links, and the paths in `MAP.paths` (every stop a dot in the data; a dotted link leads back into the cycle). Labels come in tiers by the map's own width (container queries): short system names on a phone, full names from 480px, eight quiet landmark consequences from 600px. No label is drawn under 12px. The story and this map keep the same positions, so a reader who opens it finds the dots where they were.

The map button and the map's centre both go to `/story/#map-stage`; `#explore` stays the chapter's own address. On a desktop the grid is `minmax(0, 5fr) minmax(0, 7fr)`, with the map `min(100%, clamp(440px, calc((100svh - 298px) * 1.095), 700px))` wide, so the question, the map, its action, the consequences and the search fit a 1280 x 800 screen. On a phone everything from the label to the consequences fits 390 x 844, and the consequences sit on one line. The title shrinks with the width below 390px, so it stays on one line. The header's "Start here" is outlined on this page only (`body.home .csn__start`), so the page has one filled action.

**The drawings.** Every figure on the page is drawn by code from checked data (`tools/home-lively/build.js`) or is an original local drawing with no outside asset: the market stall (`tools/home-draw/market.js`, where the canopy's shadow is calculated and `check-home.js` tests that the customer is in it and the vendor is not) and three small tool sketches (`tools/home-draw/tools.js`). A projection is dashed and labelled; an illustration says so; the two evidence charts count two different things and say so.

**The workspace link.** It reads "My Common Shade", or "Continue my work" when this browser holds saved work. Both labels sit in one grid cell, so the change moves nothing. `tools/home-my.js` decides, using the rules of the stores themselves:
- refs in `cs-my-v1`
- saved listings, Signals records or searches
- an assessment holding something a person entered (the fields `started()` reads in `plan/investment/core.js`)
- a plan that `plan-state.js` reads as work, with that file loaded on demand only when a plan is stored

The link always goes to `/my/`, carries the same counted name either way, shows nothing that was saved and writes nothing. `tools/check-home.js` runs the rule and the assessment's own reader over the same fixtures.

**The bands below**, in order:
1. the jump links and the short paths
2. "What are you trying to decide?" (`#do`, jump label "Fieldwork, planning & finance"; Phase 5A.1, December 2026): three decisions as one list of rows, each title a direct link (Prepare a field visit, `/plan/field-check/`; Assess a heat investment, `/plan/investment/`, with its note that testing with practitioners is pending; Review a funding case, `/plan/investment/review/`); beside them "Investment assessment tools" (the five tasks in a disclosure, open on wide screens) and the school pathway (`/solutions/together/#schools`, shown only while that group exists); then the Heat Finance Lab (`#heat-finance-lab`, with an empty `#climate-to-capital` anchor for old links: its question, its case count read from the course's own list, "Explore the Heat Finance Lab", "Try the market case" at `?case=market`, and the course's own status line, `PAGE.pilot` in `tools/heat-finance-lab-text.js`); then Plan, Fund and Brief. From 960px the decisions take about 56% of the width and the tools about 44%; the DOM order is the reading order at every width
3. "Explore heat by sector" (`#sectors`)
4. "The scale of Common Shade" (`#scale`)
5. "How far does the evidence go?" (`#evidence`)
6. the day in the heat (`#day`), reached from the Heat Clock strip under the opening

**Weight.** The page stays at or under 225,280 bytes and makes no new requests: no library index, capabilities file, `data.js` or `script.js`. To keep it there, the map is drawn from positions rather than copied (`tools/home-map/draw.js`), its links are merged into one path per kind, its dots carry only a `<title>`, the comments in the inline scripts live in the builder, and the task arrows are drawn with CSS.

**Checks.** `tools/check-home.js` holds the contract and its negative fixtures. `tools/check-home-opening-ui.js` (browser, `--base`) covers:
- the first screens at twelve sizes
- the map stage, reached by the button and by a real press on the centre
- the named consequences
- five saved states, with nothing saved shown, sent or changed
- the search hand-off
- the jump links and the investment tasks
- the requests a visit makes

The bands as first published (12 December 2026):

1. **Understanding extreme heat**: the title (retitled from "wicked"; the story keeps that word one tap away), search, and the map itself, captured from the interactive map by `tools/home-map/render.js` (since 22 December 2026 as positions, `geometry.json`, drawn by `draw.js`) and inlined, every dot a link into `/story/`. The page loads no `data.js` or `script.js`.
2. **The scale of Common Shade**: the collections and their counts, the same list as the exit card (`tools/collections.js`).
3. **Explore heat by sector**: the six lenses (`LENSES`), each with the wedge of the map it sits closest to (an editorial reading, drawn, not stated).
4. **What can you do with it?**: Plan, Fund, Brief.
5. **How far does the evidence go?**: the evidence map's studies by kind and the word-for-word source check, as charts with conclusion titles, sources and downloads; kinds of evidence are told apart by tints of ink, never ranked by colour.
6. **Spend a day in the heat**: the eight hours, each opening its film in the story, then the whole story.

Every number is read from data at build time. Presses on the homepage's doors are counted under `home-…` names ([visit counting](analytics.md); `/privacy/` says so). `tools/check-home.js` fails when the map snapshot no longer matches the map's data (rerun the render script), a link has no page, or old addresses stop forwarding. The map's look is the brand: the same wedges, colours and dots everywhere it appears.

### What the site is, and a start for each kind of reader (January 2027)

- The identity row above the title says what the site is and who it is for (`OPEN.k`), in two short lines on a phone, so the map keeps its place on the first screen.
- After the map and its three consequences, `OPEN.workP` and `OPEN.work` in `tools/home-text.js` give six kinds of reader three steps each. They are plain `<details>` with links, so they work without JavaScript, and the build stops when a page does not exist. The map is not touched.

### The wider picture (29 December 2026)

`#wider-picture`, the first band after the opening and its jump links, says how a warming planet reaches everyday life and hands the reader to the map and the evidence. It is not a second map or a second opening: no orange button, no motion, no script, no number.

- **Words and gate.** `tools/planet-text.js` holds the words for the page and for `llms-full.txt`. Sourced lines are in `research/2026-12/planet-everyday/claims.js`; a line shows only when its terms were found (`data/inbox/2026-12-planet-everyday/`).
- **The picture.** Five strands of HTML text under one drawn horizon, so the text is its own alternative. Each strand names the map consequences it follows, and the build stops when one of them, or a link between them, leaves the map. Joining them to the planet is the site's own synthesis, and the section says so.
- **What it leaves out.** Temperature thresholds, dates and sensitivity figures; `research/2026-12/planet-everyday/dropped.md` says why. `tools/check-home.js` fails if a threshold is stated as settled, or if the own-synthesis line goes.

### Extending the homepage for Phase 5.3 (heat investment assessment and resilience finance)

The homepage is built so that later capabilities join existing components through content and configuration, with no new band, card type or menu section. Nothing for Phase 5.3 is shown until it is live and checked: `tools/check-home.js` fails on "coming soon" wording, a disabled link or an empty link in the page's own markup, with fixtures that prove it.

What each component answers, and where it is configured:

| Component | Answers | Configured in | Shape |
|---|---|---|---|
| Four linked counts in the opening | Authority | `OPEN.counts` in `tools/home-text.js`, figures from `data/site/counts.json` | Any number of measures, one row (`grid-auto-flow: column` in `home.css`); the check compares the page with the list, at least three |
| Search, examples, six tasks | Relevance | `OPEN.tries`, `MAP.eg`, `OPEN.tasks` | The check compares each with its list, in order |
| #do lead, "Assess a heat investment" | Utility | `DO.lead` in `tools/home-text.js`; its task list is every capability in `CAPS` and `ROUTES` of `tools/heat-investment-text.js` (also written to `plan/investment/capabilities.json`) | A new capability appears in "Choose a specific task" with its own action words; `DO.lead.label` only chooses the page title instead |
| #do decisions (field visit, investment, funding case) | Utility | `DO.decide` in `tools/home-text.js` (the build stops unless the order is field visit, investment, funding case) | Each row is one direct link; the check needs each visible, outside scripts and closed disclosures |
| The Heat Finance Lab in #do (`#heat-finance-lab`, old `#climate-to-capital` anchor kept) | Learning | `DO.c2c`; the case count from `ORDER` and the status from `PAGE.pilot` in `tools/heat-finance-lab-text.js` | One feature; the check needs both links (the market link with `?case=market`) and the status line |
| #do routes (Plan, Fund, Brief) | Utility | `DO.routes()` | A route or a link in `more` is one entry |
| Fund hub opening | Utility for money | `TASKS` in `tools/funding-text.js` (`items`, `also`) | A numbered list of any length |

When Phase 5.3 ships, update these, in this order, once each capability is live and its own checks pass:

1. **The capability registry**: add each new part (physical climate risk, additionality and contribution, impact measurement, financial justification, capital allocation, shared financing and responsibilities, the decision note) to `CAPS` and `ROUTES` in `tools/heat-investment-text.js`, with its route and its rules in `TRACE`. The homepage's task list, `plan/investment/capabilities.json` and /my/ follow from that; add a label choice to `DO.lead.label` only to show the page title.
2. **The #do decisions' words**: each row in `DO.decide` describes what its tool does today; widen it only to what is live. Remove `DO.lead.note` once testing with practitioners has taken place, and the course's status changes only when `PAGE.pilot` does.
3. **The Fund hub**: add an appraisal or resilience finance task to `TASKS.items` (or `also`) in `tools/funding-text.js`, and the Fund route's `more` in `DO.routes()` if it is one of the three links a reader most needs there.
4. **The menu**: place new pages in Act or Fund through `data/site/nav.json` (tier 2 on the hub page unless it replaces a tier 1 page) and `data/site/menu.json`; no new top-level section. `tools/check-nav-coverage.js` fails on a page in neither.
5. **A new count**: only if a new collection has a figure the build records in `counts.json`; add it to `OPEN.counts`.
6. **Checks**: extend `tools/check-heat-investment.js` and its UI check for the new parts. `tools/check-home.js` and `tools/check-home-opening-ui.js` read the registries, so they need no change unless the opening's shape changes.
7. **Weight**: `tools/check-home.js` holds the page itself to 225,280 bytes, and `tools/check-weight.js` holds the page with its stylesheets and scripts to a compressed limit. The second is the tight one, so new homepage words cost bytes. Prefer linking a capability through the existing task list to adding sentences.

## December 2026: the story around the map

The owner's request, 22 December 2026. It replaces the five-colour opening described in the next section for `/story/`; the header rules there still stand. The interactive map (`#explore`, `#map-stage` and everything inside) is protected: nothing added for the story styles, moves or scripts it, and `styles.css`, `script.js` and the map's data were not changed for it.

- **The thread.** One illustrated street. At three in the afternoon a bus stop roof shades an empty patch of pavement while the queue stands in the sun; a reader can move the sun between nine, noon and three. The epilogue returns to the same corner with one proposal to test. The shadows are worked out from the sun's angle and the scene is labelled illustrative; no shade is called a measured safe place.
- **Files.** Drawings `tools/story-essay/art.js`, words `tools/story-essay/words.js`, builder `tools/build-story-essay.js` (fills `<!--cse:name-->` markers in `story/index.html`, writes `story/art/*.svg`, and refuses to save if the map section would change by a byte). Facts are read from `data/core`, the field-check question bank, the growth record and the Heat Finance Lab's market case by id, so a missing record stops the build.
- **Style.** `story/essay.css` loads on `/story/` only. Every rule starts from a section that opted in (`data-cs-essay="..."`) or a `.cs-essay__` class. Orange is action, `--ember` harm, `--break` a proposed fix. The hour control is plain radio buttons and `:has()`, with no script.
- **Coming back.** `#field-question` holds one question tied to a check that exists (`/plan/field-check/`); "What changed here" shows one dated correction from the growth record; each act's exit holds a plain link to that act, which `story/essay.js` turns into a copy button in place (it stores nothing).
- **Checks.** `tools/check-story.js` (in check-all). To confirm the map after a change, compare it with an unmodified copy at the same position on the page: moving the map by a fraction of a pixel alters its antialiasing.

## November 2026: the opening (now the story's opening)

The styles are the last two blocks of `styles.css`, and the header fitting is in `tools/site-nav.js`.

the homepage opening uses five colours only (`--ink`, `--canvas`, `--orange`, `--grey-500`, `--line`; secondary text on ink is canvas at 78%), the spacing scale `--s-1` to `--s-8` (4 to 64px) and the house type roles, with no gradients, glows or grain (the last block of styles.css). Its order puts the title, what "wicked" means, the promise and the two ways in on the first phone screen. In the header Signals is green (the owner's choice), the map is an ink outline and Start here is filled orange; the header fits itself to the space it has (`csn--f1` to `csn--f9` in `tools/site-nav.js`): a small script steps controls to icons and then into the menu sheet, in a fixed order, until the brand and the controls share one row, and the bar wraps to a second row rather than overlapping. The brand, Start here and Menu are never hidden; the brand box never shrinks below its words. Em-based media queries set the first-paint guess before the script runs; without JavaScript the header shows the section links (wrapping onto their own row on narrow screens). Below the opening, the display face is kept for the head of each story (`h2.story__h`) and the epilogue; folded-row, panel and text-version heads are Hanken bold 22, headings inside a section Hanken bold 18 in sentence case, and figures in the display face stay. Every homepage band is canvas except the opening, the role door and "happening today" (ink); each act opens with a 1px `--line-strong` rule and 64px of space, other bands with a hairline; stories have 48px of padding on phones and 64px wider (the second block from the end of styles.css).

## December 2026: the shared header and menu

The owner's navigation brief, 13 December 2026. It replaces the November header fitting (`csn--f1` to `csn--f9`) described above; the rest of the November section stands.

- **Order.** Brand; Understand, Act, Fund and Evidence as disclosure buttons (never `role=menu`); The map (`/story/#explore`, since Phase 1 only in the drawer and without a script, see below); Signals with a static 6px teal dot; Search with a "/" hint; Start here, an orange pill at least 44px tall and the only filled control, whose label never changes. 72px tall, 56px once the reader scrolls.
- **Fit.** From 1024px the bar compresses its gaps, drops the "/" hint, makes Search an icon, moves Signals into Evidence, then falls back to the drawer (`csn--f1` to `csn--f4`, then `csn--d`). Below 1024px it is always the drawer: brand, map and search icons, a compact Start here and Menu, each at least 44px, stepping down through `csn--m1` to `csn--m5` (compact, Menu as an icon with its name kept for screen readers, then search, then the map move into the drawer, then the bar wraps).
- **Desktop panel.** Full width under the bar, a 1px bottom rule, the page behind at 12% ink, a 150ms fade with 4px travel and none under reduced motion. Three zones (28/46/26): the section's name, its question in Newsreader italic, the canopy motif and the primary link; two columns of at most five rows with a cue each; one spotlight. Then Act's "Try a situation" row, an optional continuation and "Browse all {N} pages in {section}". Its height is capped to the window and it scrolls inside. Click, Enter or Space pins it and a second press closes it; a mouse resting 120ms opens it, leaving for 250ms closes it, with a safe corridor down to the panel; Escape closes and returns focus, and the same button does not reopen on hover until the pointer leaves it; Tab moves into the panel with no trap.
- **Spotlights** (`spots` in `data/site/menu.json`). Understand: the Heat Clock moment nearest now by its place's own clock (`tools/home-clock/nearest.js`, shared with the homepage strip), labelled illustrative, linking `/story/#watch-day-<time>`. Act: the El Niño guide while the outlook it rests on is current (until its next bulletin date), else the market worksheet. Fund: "{N} confirmed open as of {date}" from `/menu-spot.json` (open, verified, not a heat-network listing; the newest by published date, ties by id, else the nearest deadline), checked again at each opening and replaced by "Check current opportunities" once it is past its validity. Evidence: the latest State of the field edition with the cited-source count, else "How we check evidence". Every spotlight's first state is what a reader without a script sees.
- **Drawer.** A modal sheet under the bar with safe-area padding: a search field that hands its exact words to the search dialog (closing the drawer first, focus back on Menu at the end), the map, four chapters with their questions (collapsed, one open at a time, four links each, then "Browse all"), then Try a situation, The Heat Assembly, Signals and Start here. Tab stays inside, the page behind is inert and keeps its place, and focus goes to Close so no keyboard springs up.
- **Phase 1, quieter header (13 December 2026).** The desktop row drops The map: Understand's first row reads "Explore the systems map" and links `/story/#explore`; the drawer keeps its map link, the homepage keeps its map, and without a script the row shows the map link again. The open section's underline is 2px ink (the current section 1px ink), never orange; figures in the header are tabular. Breadcrumbs, the State of the field notice and path progress moved out of the sticky header into `.csn-sub`, in normal flow just below it, so only the ticker and the primary row stay pinned. `applyHome()` in `tools/build-nav.js` finds the shared header on /story/ by its markers (`<!--csn--><header class="csn"` to `<!--/csn-->`), so the block after `</header>` is replaced with it on every build.
- **Continuation.** At most one row: a plan saved in this browser (`bth-plan-v1`) in Act and the drawer, else the next unseen stop on the reader's path; nothing when storage is blocked.
- **Start here.** "Where would you like to begin?" with Feel it, Understand it and Act on it, then "Browse by role" and "Already know what you need? Search Common Shade."; a reader on a path gets "Continue the … path", and the path view offers a way back to the invitations without leaving the path.
- **Without JavaScript.** The four sections are links to their hubs, Search goes to /sources/ and Start here to /paths/.

## December 2026: page templates (Phase 2)

The header is unchanged by Phase 2. What changed around it: the breadcrumbs, the path bar, the State of the field notice and the footer share the header's width and gutter (`--max` 1400px, `--gutter` clamp(16px, 3.5vw, 40px), in `tools/site-nav.js`), so every left edge lines up at about 16px on a phone and 60px at 1440px; `<main>` carries the page's template (`data-cs-template`, written by `tools/build-nav.js` from `tools/page-templates.js`); and the share button can sit in a template's own `<!--cs-share-->` slot. The homepage and the story are named exceptions in the registry and keep this document's rules. The templates themselves are described in `docs/design-system.md`.

### The "Start from your work" link
On phones and narrow screens, `OPEN.workGo` (`tools/home-text.js`) sits beside the map button and goes to the role starts (`#hp-work-k`). From 960px it is hidden, because the role starts are already close by. The line above the title is two short lines on a phone, so the map keeps its place: measure `.hp-fig__map` at 360, 390 and 412px before and after changing either one.
