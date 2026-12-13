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
| Editorial title | Anton, capitals | `--fs-title-ed` clamp(2.25rem, 1.75rem + 2.5vw, 4rem) | 1.05 | editorial page titles (`.cs-title--ed`) |
| Functional title | Hanken 800, sentence case | `--fs-title-fn` clamp(1.75rem, 1.5rem + 1.25vw, 2.5rem) | 1.15 | database, tool, directory and dashboard titles (`.cs-title`, and any other `h1` under those templates except the city dossier; `heat-network/network.css` repeats the rule, since that page does not load styles.css) |
| Section heading | Hanken bold | `--fs-22` | 1.15 | |
| Subheading | Hanken bold | `--fs-18` | 1.25 | |
| Body and inputs | Hanken | 16px | 1.55 | inputs never below 16px, so phones do not zoom |
| Secondary | Hanken | 14px | 1.5 | |
| Label | Hanken bold capitals | 12px, `--label-track` | 1.4 | |
| Lead | Newsreader | `--fs-lead` 18-22px | 1.4 | `.cs-lead`, `.pg-lede` under the functional templates |

Essential text is never under 14px. Reading text keeps a measure of 60-72 characters (`--measure: 68ch`, leads `--measure-lead: 54ch`). The scale is in `tools/type-rules.js` (`TITLES` for the two title roles); `tools/check-type.js` keeps it.

City dossiers keep Anton capitals for their section heads and an orange break point (the owner's choice for those pages only).

## Spacing and grid

- Spacing: `--sp-1` to `--sp-8` = 4, 8, 12, 16, 24, 32, 48, 64px. The older `--s-1` to `--s-8` hold the same values and stay for the pages that use them.
- Width: `--max` 1400px, side gutter `--gutter` clamp(16px, 3.5vw, 40px). The header, breadcrumbs, the State of the field notice, `<main>` and the footer share one left edge: about 16px at 390px wide and 60px at 1440px, within 2px.
- Columns: 4 below 768px, 8 from 768 to 1023px, 12 from 1024px. Editorial pages read 3 + 9 (contents rail and reading column) from 1024px; city dossiers 8 + 4 in the hero.
- Grid tracks use `minmax(0, 1fr)` or `minmax(min(100%, Npx), 1fr)`, never a fixed minimum over 288px.

## Colour and interaction

No new colours. A 3px ink focus ring with a canvas halo on every template page (`[data-cs-template] :focus-visible`, and `.dz-main` on city pages). Tap targets of at least 44px where the template sets them (24px is the site floor). Motion is 120-160ms on one ease-out curve and stops under reduced motion.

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

**Tool.** The first decision, or one press to start, in the first viewport. Plan's Start brings the first step into view below the sticky header and moves focus to it. The wider navigation is labelled "Toolkit". No single progress percentage. Everything works with storage blocked.

**Directory.** Views and search near the title; the priority filters are search, who it is for, country and type, the rest under More filters. The first listing within one and a half phone screens, and in view at 1440. Cards read deadline, place, money, then who can apply on phones, and scan as funding, eligibility, geography and deadline from 1024px. On the Money page the landscape filters (`[data-lf]`) and the listing filters (`[data-filter]`) stay independent.

**Hubs.** The section, the chapter question the menu asks (read from `data/site/menu.json`, so the two never differ), the primary destination, the four core pages, then the groups.

## Checks

- `node tools/check-page-templates.js` (fast, in check-all and on GitHub): the registry and the built pages. `--demo-fail` runs its rules on a broken fixture page and exits 1.
- `node tools/check-design-ui.js` (browser, local): the first screens, edges, measure, focus, reduced motion, storage and the scan order on the reference routes. `BASE=https://beattheheat.asia` checks production.
- `node tools/preview-design-system.js` writes a local review page (tokens, type, the five templates with screenshots of their references) to a temporary folder and prints its path. It is never published.

## Superseded

- "Page titles (h1) keep Anton" (`tools/type-rules.js`, `tools/heading-voice.js`): now editorial titles only; functional templates use Hanken 800.
- The dark full-width `.signpost` bar: now a quiet hairline row with an ink link.
- City dossier rail as a row of pills under the header on phones (`CLAUDE.md`, City dossier layout): now one "On this page" disclosure; from 1024px still the sticky 220px rail.
- `.pg-hero` gradient: removed; heroes are flat canvas.
