# Common Shade design system: type, spacing, navigation and five page templates

Phase 2 (December 2026). This guide says how a page is put together. The site's words, evidence rules and voice are in `CLAUDE.md`; the header and the homepage opening are in `docs/homepage-opening.md`. Where this guide and an older rule differ, this guide wins for the pages it names, and the older rule is marked superseded below.

## Choosing a template

Ask what the reader came to do, then pick one template. A template is never inferred from a headline, a count or the address at run time: it is written in `tools/page-templates.js`, and `tools/build-nav.js` puts it on `<main>` as `data-cs-template` (with `data-cs-variant`).

| Template | The reader's task | Reference route | Also on it now |
|---|---|---|---|
| editorial | read an argument | `/understand/cooling-trap/` | food and agriculture, public finance, banks and regulators, private capital |
| dashboard | understand a place or a pattern now | `/cities/akola/` | every city dossier; `/signals/` (feed); `/evidence-map/` (evidence) |
| database | find or inspect a record | `/sources/` | India heat action plan archive, `/solutions/`, `/heat-network/` |
| tool | make a choice or produce an output | `/heat-tools/` | `/plan/` |
| directory | decide which opportunity to pursue | `/opportunities/` | every opportunity page, the Money page's listings |

The four hubs (`/understand/`, `/act/`, `/fund/`, `/evidence/`) are navigation indexes with their own treatment, not a sixth template. The homepage, the story, full-screen maps and charts, games, printable sheets and hand-overs keep their own layouts; each is a named exception with its reason in the registry. Every other page is marked `planned` with the template it belongs to.

`node tools/page-templates.js` prints the inventory (route, builder, template, variant, status); `--write` puts it as JSON and Markdown in a temporary folder outside the site.

## Type

| Role | Font | Size | Line height | Where |
|---|---|---|---|---|
| Editorial title | Anton, sentence case | `--fs-title-ed` clamp(2.25rem, 1.75rem + 2.5vw, 4rem) | 1.05 | editorial page titles (`.cs-title--ed`) |
| Functional title | Hanken 800, sentence case | `--fs-title-fn` clamp(1.75rem, 1.5rem + 1.25vw, 2.5rem) | 1.15 | database, tool, directory and dashboard titles (`.cs-title`, and any other `h1` under those templates except the city dossier; `heat-network/network.css` repeats the rule, since that page does not load styles.css) |
| Section heading | Hanken bold | `--fs-22` | 1.15 | |
| Subheading | Hanken bold | `--fs-18` | 1.25 | |
| Body and inputs | Hanken | 16px | 1.55 | inputs never below 16px, so phones do not zoom |
| Secondary | Hanken | 14px | 1.5 | |
| Label | Hanken bold capitals | 12px, `--label-track` | 1.4 | |
| Lead | Newsreader | `--fs-lead` 18-22px | 1.4 | `.cs-lead`, `.pg-lede` under the functional templates |

Essential text is never under 14px. Reading text keeps a measure of 60-72 characters (`--measure: 68ch`, leads `--measure-lead: 54ch`). The scale is in `tools/type-rules.js` (`TITLES` for the two title roles); `tools/check-type.js` keeps it.

City dossiers keep Anton for their section heads and an orange break point (the owner's choice for those pages only).

## Visual language (December 2026)

The systems map is the image a reader keeps, so everything else borrows from it: circles for consequences, thin drawn links, one path at a time. The page itself behaves like a printed atlas: paper, ink, rules and open space.

- **Orange is heat, or the one thing to notice. Green is protection.** Green says a protection exists on record; it never certifies that a place is safe. A state is always told by shape or words as well as colour.
- **Rules before boxes.** Records in a list are separated by one hairline and space. A box is for something to fill in, a note with a limit, or a control panel. A small link is a link, not a pill.
- **A section's own pages** are one underlined row (`.he-sub`, `.lk-nav`, `.hia-nav`).
- **Setting drawings** are one family, in `tools/places/`: `art.js` draws them, `words.js` says which page carries which and what its alt and caption say, `index.js` writes `images/places/*.svg` and places one figure in a page's opening. People are faceless; each caption ends "Illustrative drawing.". One drawing serves one kind of place; a page about something else gets its own drawing or none.
- **A hub leads with what it holds** (`HUB_VIEW` in `tools/build-pages.js`): the map and its ten systems, a street and the guides by setting, who is named as paying, every study as a square. The figures are read from the data at each build.
- **A cycle is shown on the map it belongs to** (`pathOn()` in `tools/places/index.js`, on /loops/), and the cities on the site's own land outline (`cityMap` in `tools/build-static.js`).
- **A chart makes one reading.** It carries a title, place, period, unit and source, a zero baseline for bars, and a list or table that says the same. Absent, zero and unknown never look alike. Where a sentence or a small table answers better, there is no chart.
- **Films sit after the opening**, at most 600px wide, and load nothing until pressed.
- **Reading rhythm** comes from the zero-specificity rules at the end of `styles.css`; a page that sets its own spacing keeps it.

## Spacing and grid

- Spacing: `--sp-1` to `--sp-8` = 4, 8, 12, 16, 24, 32, 48, 64px. The older `--s-1` to `--s-8` hold the same values and stay for the pages that use them.
- Width: `--max` 1400px, side gutter `--gutter` clamp(16px, 3.5vw, 40px). The header, breadcrumbs, the State of the field notice, `<main>` and the footer share one left edge: about 16px at 390px wide and 60px at 1440px, within 2px.
- Columns: 4 below 768px, 8 from 768 to 1023px, 12 from 1024px. Editorial pages read 3 + 9 (contents rail and reading column) from 1024px; city dossiers 8 + 4 in the hero.
- Grid tracks use `minmax(0, 1fr)` or `minmax(min(100%, Npx), 1fr)`, never a fixed minimum over 288px.

## Colour and interaction

No new colours. A 3px ink focus ring with a canvas halo on every template page (`[data-cs-template] :focus-visible`, and `.dz-main` on city pages). Tap targets of at least 44px where the template sets them (24px is the site floor). Movement follows "Buttons, copying and motion" below and stops under reduced motion.

## Shared opening pieces

All in `styles.css` (the Phase 2 block at the end):

- `.cs-open` the opening; `.cs-kicker` the section it belongs to, as a link; `.cs-title` (and `--ed`); `.cs-lead`; `.cs-scope` what it covers; `.cs-src` where its words come from.
- `.cs-route` one route onward from the opening (the cycle on the map, what the documents state, the newest record).
- `details.cs-toc` "On this page": one per long document, closed on phones, a sticky rail from 1024px (`tools/toc-js.js` opens it on wide screens). City dossiers use the same pattern as `details.dz-toc`.
- `details.cs-more` "More filters" (`tools/more-filters.js`): the secondary choices of a database or directory page in one native disclosure, with a count of the choices set; it opens itself when a reader arrives with one set.
- `.cs-next` the end of a page: one next task and at most two secondary links.
- `<!--cs-share-->` and `<!--cs-film-->` slots place the share button and a film where the template wants them (films are secondary, never above the first finding).

## Each template

**Editorial.** Crumb, kicker, Anton title, Newsreader lead, scope and source, one route; on a wide screen the routes sit beside the lead. At 390x844 the title and the start of the lead are on the first screen; at 1440 the routes are. Body: the contents rail beside a reading column. Cooling Trap's route opens its cycle on the map; Public Finance keeps what the documents state apart from Common Shade's reading. It ends with a checked next step.

**Dashboard.** Place and jurisdiction, the place as title, a short summary, plan status, then one local navigation. City plan status is read from data in three cases: a city plan on file, state-level plans on file, or none found; no city has its own code. Weather shows units, time, source and modelled or measured, in space held before it loads. On phones the local navigation is one native disclosure. Signals leads with the newest record and the compact table; the evidence map with its question, coverage and legend.

**Database.** A labelled search, the first filters, the count and clear in the first screen; on phones one search, the primary choice, then More filters with its count. `/sources/` keeps the full search and live count in view at 390x844 and 1440x900. Search stays word-prefix ("cool roof", "cool roofs" and "cool-roof" find the same records; "proof" does not).

**Tool.** The first decision, or one press to start, in the first viewport. Plan's Start brings the first step into view below the sticky header and moves focus to it. The wider navigation is labelled "Toolkit". No single progress percentage: Plan's step line (`#plan-where`, "Your plan: step 3 of 6") names the step on the screen and never says what is finished. The plan ends on what it holds, what is still open and one main button; every other way to save or share sits in one fold (`.plan-summary__out`), where the plan's modules add theirs through the `summaryActions` hook. The Heat Tool Finder keeps the decision in view and folds every other filter under More filters, with its count. Everything works with storage blocked.

**Directory.** Views and search near the title; the priority filters are search, who it is for, country and type, the rest under More filters. The first listing within one and a half phone screens, and in view at 1440. Cards read deadline, place, money, then who can apply on phones, and scan as funding, eligibility, geography and deadline from 1024px. On the Money page the landscape filters (`[data-lf]`) and the listing filters (`[data-filter]`) stay independent.

**Hubs.** The section, the chapter question the menu asks (read from `data/site/menu.json`, so the two never differ), the primary destination, the four core pages, then the groups.

## Buttons, copying and motion

`tools/ui-rules.js` holds the rules, and the names of what is left out with the reason for each. No library is loaded for any of this: the patterns are plain CSS and one short script.

**Two buttons.** `.btn` is the large one, for a page's opening. `.cs-btn` is the small one, for everything else; add `cs-btn--go` to the one action that moves the task forward. A new button uses `cs-btn`. The older names (`my-btn`, `dz-btn`, `wic-btn` and the rest of `BUTTONS`) draw the same button and stay because scripts and checks read them.

- 44px high at least, a 22px corner, white with an ink hairline; orange with ink words when it is the go button; ink when `aria-pressed="true"`. So a chosen answer never looks like the next step.
- The build writes the button into `styles.css`, and into `cities/dossier.css` and `heat-network/network.css`, whose pages do not load `styles.css`. Edit `tools/ui-rules.js`, never the block between the markers. A page sheet may set a button's place and text size, and nothing else.

**Copying.** A page script calls `CSCopy(text)`, which `/menu.js` provides. It resolves only when the text is on the clipboard and rejects when it is not, so give both answers in words: `CSCopy(text).then(() => say("Copied."), () => say("Select the text and copy it."))`. Many in-app browsers have no clipboard; it then copies from a hidden field and gives focus back.

**Movement.** One curve, `var(--ease-out)`, and three lengths: `--t-press` for a press, `--t-quick` for a change of colour, `--t-open` for something that opens. Name what changes, never `transition: all`. Anything that moves on hover sits inside `@media (hover: hover) and (pointer: fine)`, or a tap on a phone leaves it moved. Drawn scenes, films and the systems map keep their own timing.

## Checks

- `node tools/check-ui.js` (fast) and `node tools/check-ui-browser.js` (browser, local): the rules of the section above, in the code and as a phone gets them.
- `node tools/check-page-templates.js` (fast, in check-all and on GitHub): the registry and the built pages. `--demo-fail` runs its rules on a broken fixture page and exits 1.
- `node tools/check-design-ui.js` (browser, local): the first screens, edges, measure, focus, reduced motion, storage and the scan order on the reference routes. `BASE=https://beattheheat.asia` checks production.
- `node tools/preview-design-system.js` writes a local review page (tokens, type, the five templates with screenshots of their references) to a temporary folder and prints its path. It is never published.

## From a city's evidence to a plan (Phase 3, December 2026)

Components, each built from the existing shapes (`.cs-row`, `.cs-note`, `.cs-panel`, the `btn` classes) and tokens:

- **Find a city** (`.ct-find`, /cities/): a labelled search field on the first screen at 390px, a live count and a "No covered city matches that" state. Hidden until the script runs; without it the list is the page.
- **Options linked to the evidence for {city}** (`.dz-opts`, `#options` on every city page, rail label "Options to explore"): one `.cs-row` per documented cycle with its own reason and source, the first three options and "Explore N options", then the note "What needs checking here". The hero's primary action is "Explore options for {city}".
- **City view in the library** (`.sol-city`, `#city-view`, `solutions/library.js`): the place line ("Akola, India · Change city"), the issue as a select only when the city has more than one, the count "Showing {visible} of {cityTotal} options linked to {city}", "Why this appears" under each summary and on the record's own page (`.sol-whyhere`), and a zero state that names the city. Since Phase 5.25 an old `/solutions/#id` link opens the record's page with the city kept, so "Show this record" is gone.
- **Shortlist and comparison** (`.sol-pick`, `.sol-tray`, `.sol-compare`): up to three, in the order chosen; the fourth is refused in words; eight criteria in each record's own words, a table from 761px and lists below; "Print shortlist" prints only the shortlist.
- **Review what will change** (`.cp-review`, `#review-solutions` on /plan/): place decisions, an action per option with a blank first choice, "Already in your plan", "Leave this out"; Add to my plan, Back to comparison, Cancel; a result with "Review the action" and Undo.
- **How we might do this** (step 3), **Decisions still open** (summary) and the **meeting brief** (`.cp-brief`, `#meeting-brief`): six parts, "Working draft for discussion", one A4 page at 15mm for Akola.

Words never used: "best fit", "proven for this city", "AI recommended", "plan ready", a score of any kind.

### Maintainer note

- **Mapping.** `tools/city-solutions.js` projects `CITY_PROFILES[].loops` → `LOOP_SOLUTIONS[loop].items` (editorial order, each item's own reason) → records the library publishes → each record's `levers` that exist in `LEVERS`. A city's options are the union of its cycles' options, first seen first; a record reached twice appears once with every path and reason kept (`reasons[solution][loop]`). Nothing is inferred from climate, text or place.
- **Gate.** `tools/solution-records.js` is the one publication rule (a live evidence line, example or effect), used by the library cards and the route; `tools/build-solutions.js` stops if the cards and the rule disagree.
- **Integrity.** `CSOL.write()` (in build-static.js, before the city pages) writes `solutions/city-options.json` (`format: common-shade-city-options`, a 12-character content `version`) and `research/2026-12/city-plan/integrity.json`. A reference that does not resolve (unknown cycle, unpublished option, profile without a city) stops the build; gaps are listed.
- **Provenance in a plan.** `plan.cityId` and `plan.solutionLinks[]` (`solutionId`, `leverId`, `origin` "city" or "library", `originCityId`, `loopIds`, `question`, `localNote`; at most 60, text capped at 400) are additive. `normalisePlan()` cleans them on every read (storage, file, URL); `plan.origins` is never written. An option no longer in the library shows under "No longer in the current library".
- **The handoff fragment.** `/plan/#review-solutions?city=&loop=&ids=a,b&library=` (at most three ids, each `[A-Za-z0-9_-]{1,80}`; `library` names ids taken from outside the city view). It is read once and removed with `history.replaceState`; nothing changes until "Add to my plan". A fragment together with the older `?place`, `?group`, `?actions`, `?example` or `?cards` parameters applies neither.
- **Storage.** The plan stays in `localStorage` (`bth-plan-v1`); the shortlist in `sessionStorage` (`cs-solution-shortlist-v1`, `{ids, scope}`). A failed save shows "This browser could not save the plan. Download the editable file before leaving." A save from another tab stops this tab from adding or undoing.
- **Files.** A plan file from before this phase opens unchanged (no new keys needed); a file with links keeps them through `normalisePlan()`.
- **Turning the handoff off.** Remove the two `plan/city-plan.*` references from `plan/index.html` and the "Review in plan" links stop at an unchanged /plan/ (the fragment is ignored by script.js). The library's city view goes with the `renderContext()` call in `solutions/library.js`; the city pages keep their options block.
- **Checks.** `tools/check-city-plan.js` (fast; its own oracle from the raw files, fixtures and negative controls) and `tools/check-city-plan-ui.js` (browser; the Akola journey and its failure states).

## From a heat response plan to a funding decision (Phase 4, December 2026)

Components, built from the same shapes (`.cs-row`, `.cs-note`, `.cs-card`, the `btn` classes) and tokens:

- **Start with the cost you have to cover** (`.fund-tasks`, /fund/): one Newsreader line and three ruled links, "Work out who could pay" (`/plan/#plan-fin`), "Find a programme or partner route" (`/heat-economy/money/#landscape`) and "Find a call or tender" (`/opportunities/?view=funding`), then "Browse jobs and individual consultancies". The hub title stays.
- **Programme rows** (the money landscape, `#landscape`): the closed row shows name, administrator, access route, heat relevance and round status ("Round: …", "Linked round closed; programme continues", or "No linked round in this collection"; a programme is never called closed). Opened, the order is what it supports, recipients and geography, how to approach it, restrictions, kind of money, linked rounds, equity, references; then "Review this programme" (`/plan/#review-funding?programme=prog-…`). A deep link opens the programme under the sticky bar (`.fo-prog` `scroll-margin-top`), and a filter that hides it offers "Clear filters and show it".
- **Organisational listing rows** (`.op-row`, /opportunities/): "Opportunity | Funding | Eligibility | Geography | Deadline" from 1024px (30/17/22/16/15), and on a phone title and issuer, type and status, deadline, geography, money, eligibility. "Review details" is the strongest action; Save and Compare terms sit beside it.
- **Counts and scope**: "{N} listings · {V} verified open" with the unpaid subset; "Verified open only" (`verifiedOpen=1`); a country filter shows "Country named in listing" and, apart, "Regional or unconfirmed scope · check terms"; "Clear this filter" sits beside a zero result.
- **Compare terms** (`#compare-terms`): one to three listings, kept in `sessionStorage` `cs-funding-compare-v1`, the address carrying ids only (`#compare=`), seven question rows, print, copy and "Add to funding review".
- **Listing page**: "Apply on the official site" only when the round is open, verified and has its own application address; "View procurement notice" for a tender; "Add to funding review" as a separate link; a screening block with three answers held in memory (never in the address or storage) under "What the terms say" and "What to check".
- **Funding routes under review** (`.fr-box`, inside "Paying for protection" on /plan/) and **Review a funding route** (`#review-funding`, `.cp-review`): need, action, next decision (a closed round only "Keep for the record", "Monitor a future round" or "Pass for now"), who looks into it as a role, a date and the question; Add to funding review, Back to comparison (or Back to the programme), Cancel; a result with Undo.
- **Funding decision note** (`#funding-note`, `.cp-brief`): A. what the note covers (place, date, "Working draft for discussion", costs), B. Decision for the meeting, C. Routes considered, D. Still uncovered, E. Check the original terms (numbered references); routes chosen by checkbox; Print or save PDF (A4, 15mm), Copy decision note, Download editable plan, Return to plan.

Words never used: "eligible", "apply now", "secured", "awarded", a fit score or a total of amounts.

### Maintainer note

- **Projection.** `opportunities/hub-core.js` `purposeOf()` reads one kind of support from type and instrument together, in this precedence: unpaid contribution, procurement, prize or challenge, readiness and technical assistance, grant or research call, otherwise "Other organisational listings" (named in the build output, never turned into a grant). Individual listings keep their categories. `terms()` keeps payment apart from category and access; `geoFinding()`, `leadFinding()` and `matchKind()` never give a country a positive finding from ASIA, GLOBAL or ANY. `verifiedOpen()` is open and verified together.
- **The lookup.** `tools/build-opportunities.js` writes `opportunities/funding-refs.json` (`format: common-shade-funding-refs`, version 1): organisational rounds and every programme with its rounds, linked both ways. The plan reads names, statuses and links from it every time; a saved plan holds ids only.
- **In a plan.** `plan.fundingReviews[]` (`id`, `leverId`, `solutionId`, `needId` "" or a `FINANCE.needs` id, `routeKind` department, employer, programme, call or other, `reference` `{kind: round|programme, id}` or null, `costItem`, `decision`, `question`, `ownerRole`, `reviewOn`; at most 40) is additive and cleaned by `cleanReviews()` in `normalisePlan()`. A route under review never changes `rows[].payer`. A plan with routes but no actions still saves, prints and copies.
- **The fragment.** `/plan/#review-funding?ids=a,b,c` (at most three published organisational listings) or `?programme=prog-x`; read once, removed with `history.replaceState`, nothing changes until "Add to funding review". With `?place`, `?group`, `?actions`, `?example` or `?cards` it applies neither (`CS_PLAN_CONFLICT = "funding"`). A listing already under review is shown, not added again. Undo is refused once the plan changed, here or in another tab.
- **Removing an action** keeps its routes with no action and offers "Remove them too" (the `leverRemoved` hook).
- **Hooks.** `script.js` calls `finExtra` (the routes box), `finText` (plan text) and `leverRemoved`; `plan/funding-review.js` also chains `printExtra` and `boot`, and offers `CS_FUND_OPEN()` for one open financing question in the Phase 3 meeting brief.
- **Turning it off.** Remove the `plan/funding-review.js` line from `plan/index.html`: the fragment is ignored and the plan keeps any saved routes untouched in its file.
- **Checks.** `tools/check-funding-review.js` (fast; an oracle from the raw records, a frozen clock, hostile input and negative controls) and `tools/check-funding-review-ui.js` (browser, `--base`; the five acceptance cases).

## My Common Shade (Phase 5, December 2026)

A workspace at `/my/` (tool template, `variant: "workspace"`, `noindex`, no share button or page ending) for returning to saved work in this browser. Components, built from `.cs-row`, `.cs-note`, `.cs-card` and the `btn` classes:

- **Opening**: H1 "My Common Shade", the line "Keep the places, evidence and decisions you want to come back to." and the privacy line "Saved in this browser on this device. Anyone using this browser profile may be able to see it." First use adds three routes (Find a city, Open the Solutions Library, Find a call or tender) and a quiet plan link.
- **The next step** (`[data-my-next]`): one primary action, in this order: a due or overdue funding follow-up, a saved listing near its deadline or a correction boundary, the active plan, the chosen path, a saved record needing review or the most recent save, first use.
- **Sections**: My work, Changes, Saved, My week (`#week`, on demand), Manage, Transfer. Each section has its own failure line with Retry; none says "Nothing has changed" when a file could not be read or every item is newly tracked.
- **Change labels**: Your follow-up, Deadline approaching, Deadline passed, Terms changed (naming the field), New on Common Shade, Evidence updated, Check due. Each change has "Mark reviewed".
- **Save buttons** (`.my-save`, `aria-pressed`) on city pages, solution cards, heat network rows, evidence map cycles and funding programmes; after a save, an inline "Saved. View My Common Shade". The pages' own save buttons (opportunities, Signals) get the same line.
- **Entry points**: Start here (chooser and path view, "Return to saved work"), the drawer's utility area, the footer, one quiet homepage line (`.hp-my`) and search (my work, saved items, saved searches).

Words never used: a score, "recommended", "you should", a count of items typed into the page.

## Superseded

- "Page titles (h1) keep Anton" (`tools/type-rules.js`, `tools/heading-voice.js`): now editorial titles only; functional templates use Hanken 800.
- The dark full-width `.signpost` bar: now a quiet hairline row with an ink link.
- City dossier rail as a row of pills under the header on phones (`CLAUDE.md`, City dossier layout): now one "On this page" disclosure; from 1024px still the sticky 220px rail.
- `.pg-hero` gradient: removed; heroes are flat canvas.
