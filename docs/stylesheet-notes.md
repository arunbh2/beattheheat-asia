# Notes for the stylesheets

Readers download `styles.css` on every page, so the longer explanations of its rules are kept here, word for word, and the stylesheet carries a short label with the note's number. Each note names the first rule it stands above. Add a long note here, not in the stylesheet: `tools/check-weight.js` counts every byte a page loads.

## Note 1: While Anton is still loading

Above `@font-face`.

While Anton is still loading, titles are set in a common sans scaled to Anton's narrower width (Anton runs about 72% of Arial's width), so a title keeps its line breaks when Anton arrives and the page below it does not jump. Body text does the same for Hanken Grotesk, which runs about 2% wider than Arial.

## Note 2: progressive disclosure

Above `.pd-open`.

progressive disclosure, on every screen. Sections in SECTION_SUMMARIES fold to their heading, first paragraph and one button, and sit as compact cards in the journey; the seven in HOME_OPEN stay open, with long lists showing the first few. Whatever links or scrolls into a folded part opens it first (script.js, reveal).

## Note 3: Hero on desktop

Above `@media (min-width: 900px)`.

Hero on desktop: everything down to the closing note fits on the first screen Pair the call to action with the two doors, and the film with the note, and scale type and spacing with the screen's height, so a 768-pixel-high laptop shows the whole hero as a 1440-pixel-high monitor does.

## Note 4: The opening scene

Above `:root`.

The opening scene (cinematic moment 1 of the editorial-spine direction) Ink sky, a low sun, and drawn figures holding up one canopy while others rest in its shade. Everything below is scoped to .intro--canopy so the older hero rules above stay harmless.

## Note 5: Editorial pass

Above `:root`.

Editorial pass: /sources/ and /heat-economy/ One accent per meaning: ink carries the text, orange marks actions and hover, green marks what breaks a cycle. Surfaces are quiet; rules and spacing do the work that boxes and colour did before.

## Note 6: Paying when heat strikes

Above `.rf-hero`.

Paying when heat strikes (/paying-when-heat-strikes/): layered canopy, schemes, triggers, countries Layer colours stay within the palette: transfer blue, contingent amber, anticipatory orange, retain ember, social teal

## Note 7: Live through a heatwave

Above `.lv-three`.

Live through a heatwave: the three simulations (/live-through-a-heatwave/, /a-night-in-the-heat/, /a-city-under-strain/)

## Note 8: Signals

Above `.sg-intro`.

Signals (/signals/): what this page is for, where the deliverables stand (counts by the furthest step with evidence), the COP31 watch (scope, cut-off, dated check-ins that link to records), then every record with the finder above it. States are carried by words and marks (check, half, circle, clock, dash), never by colour alone; no filled bars.

## Note 9: Shared shapes for cards

Above `.cs-card`.

Shared shapes for cards, notes, rows and panels Use these for new work instead of a new one-off class (tools/card-rules.js holds the scale; tools/check-cards.js keeps to it). A note always carries a text label for its meaning; colour is never the only signal.

## Note 10: The opening

Above `:root`.

The opening, rebuilt (November 2026, the owner's request) Five colours only: --ink, --canvas, --orange, --grey-500 and --line (secondary text on ink is --canvas at 78%, a tint, not a sixth colour). One spacing scale (--s-1 to --s-8: 4, 8, 12, 16, 24, 32, 48, 64) and the house type roles (display, 22, 18, 16, 14, 12). No gradients, glows or grain. Order: title, what "wicked" means, the promise and its proof, the two ways in, then the longer words. Every sentence the opening had is still here.

## Note 11: Homepage headings and density

Above `main .pd-fold > .container > h2`.

Homepage headings and density (November 2026, the owner's request) Headings: the display face stays on the opening title, the head of each story (h2.story__h) and the epilogue. Section heads in folded rows, the text version and panels take the section-heading role (Hanken bold 22); headings inside a section take the subheading role (Hanken bold 18), in sentence case. Figures set in the display face are numbers, not headings, and stay. Surfaces: every band is canvas except the opening, the role door and "happening today", which are ink. Each act opens with a stronger rule and the full 64px of space; every other band is divided by a hairline. Spacing comes from --s-1 to --s-8.

## Note 12: Reflow at large text

Above `:is(.sg-list`.

Reflow at large text: grids and wrapping rows (November 2026) A grid or flex item defaults to min-width:auto, so one wide item can stretch its column past the screen when text is enlarged on a narrow phone. These let the items shrink to the column instead; nothing changes at normal sizes.

## Note 13: Page templates

Above `:root`.

Page templates (Phase 2, December 2026) Five templates by the reader's task (tools/page-templates.js; docs/design-system.md): editorial, dashboard, database, tool, directory. The marker is data-cs-template on `<main>`, written by tools/build-nav.js from the registry. The pieces below are shared by all five; each template's own rules follow. Spacing uses --sp-1 to --sp-8 (the --s-* names above are the same values, kept for the story's opening).

## Note 14: the city dossier

The opening of `cities/dossier.css`.

The city dossier (December 2026, the owner's request): hero with the live card beside it, a rail of the sections a city has (220px, sticky) beside a reading column of at most 760px on desktop, a bar of jump pills under the header on phones and tablets. Built by tools/build-static.js and tools/city-dossier.js. Plain CSS, no images.

The notes on its rules, moved out of the file in December 2026 so that a city page stays inside its weight budget:

- Above `@font-face`: fallbacks sized to the web fonts, so text does not move when they arrive (city pages do not load styles.css)
- Above `--ink: #16202B; --orange: #F26430; --amber: #F5A623; --canvas: #FAF7F2`: city pages do not load styles.css, so the tokens they use are set here with the same values
- Above `.dz-hero`: hero
- Above `.dz-body`: rail and reading column
- Above `.dz-toc`: "On this page": one native disclosure under the header on phones and tablets, an open rail from 1024px
- Above `.dz-plan`: plan status: the pill links to the plan section; a state-level plan that covers the city is named beside it
- Above `.dz-col h2`: sections: a hairline rule, section heads in the display face
- Above `.dz-kpis`: key figures: label, value and unit, caveat, each in its own line
- Above `.dz-col .br-table`: the atlas table: labels left, figures right, bars beside them
- Above `.dz-cycles`: vicious cycles as flow cards
- Above `.dz-opts .cs-note`: options linked to the evidence (Phase 3): one row per documented cycle, the city's own reason, at most three options
- Above `.dz-col .dz-gaps`: what is still missing, and the sources
- Above `.dz-main .br-tablewrap`: the table's hidden reasons stay inside its scrolling box
- Above `.dz-main :focus-visible`: Phase 2 page templates: the same 3px ink focus ring as the other template pages.
- Above `.fc-map__cols`: What should we check here? (Phase 5.4, tools/build-field-check.js) on city pages
