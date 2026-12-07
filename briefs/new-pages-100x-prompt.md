# The newest pages, 100x

**Implementation brief, written for the agent that will carry it out. Status: drafted on 6 December 2026; the owner said go on 6 December 2026. Phase 1 (workplace and corporate pages) is done, and Phase 2 is done: the money pages, the systems pages (the cooling and food lenses and Heat and security) and the report pages; see `research/2026-12/new-pages-100x/BASELINE.md`. Phase 3 is done (7 December 2026): the workplace heat law guide carries "What applies to my workplace", the corporate ESG guide "Questions to ask about heat" (buyers and investors first), and the lens, security and report pages their tools (tools/lens-tools-text.js). Phase 4 is done (7 December 2026): figures for a country, Moving now, open questions on the learning agenda and a feed of changes on each page, and "Read on the newest pages" on city and country pages (tools/page-follow-text.js). Phase 5 is under way: each page opens with a fifty-word "In short" to copy or open in WhatsApp and has a two-page printed sheet (`/print/<page>/`); drafts of the openings in seven languages wait for review by speakers in `research/2026-12/new-pages-100x/translations/` and are not published; and one short film per section (workplace, money, systems, reports) sits at the top of a page in each section, its facts listed in `research/2026-12/new-pages-100x/films.md`. Phase 5 is done apart from the translations, which wait for speakers.**

---

## 1. The question beneath the request

The fourteen pages first published on 5 and 6 December 2026 read reports, laws and institutional documents in their own checked words. That is their strength, and also their limit. Today they are excellent reading, and a reader leaves knowing more. "100x" means a reader leaves able to do something they could not do before, for their own place, role and decision.

So the real question is: **how does each page move a city official, a health worker, a union organiser, a funder or a researcher from "I understand what this institution says about heat" to "I know what to ask, of whom, by when, here", while every claim stays checked and no country, company or person is ranked?**

The pages are listed in `briefs/new-pages-open-data-prompt.md` (section 2). That brief's open data panels are one of the levers below.

## 2. The five levers

### Lever 1: Read the primary text, not the summary
The leads exercise of 6 December showed that several staged addresses are a publication page or a third-party summary (`research/2026-12/signals-regulators/outcome.json`). Depth starts there.
- For every document a page relies on, stage the primary text (the PDF of the guideline, circular, act, budget or report), with terms chosen from its own wording, and re-run `verify-sources.yml`. Where the primary text says more, lines gain precision; where it says less, lines are corrected (and /corrections/ records it if a published line changes meaning).
- Close the open leads by holder (`node tools/new-reads.js --leads`): regulators' PDFs, the Union Budget cooling scheme, Indonesia's adaptation plan, Malaysia's Gig Workers Act. A Signals record is written only where heat is in the primary text.
- Add the missing country rows the briefings left thin (workplace law for Pakistan, Sri Lanka, Nepal, Cambodia, Myanmar where official texts are open; public finance for Nepal, Sri Lanka, the Philippines).

### Lever 2: From reading to deciding
Each page gains one decision tool, built on the factory pattern already used by `/market-heat/` and `/heat-economy/work-it-through/`: entries stay in the browser, no score, no default figures, a printable result.
- Workplace heat law: "What applies to my workplace" (country, sector, indoor or outdoor, employee or platform worker) giving the checked rules and the open gaps, with the not-legal-advice note on the result.
- Corporate ESG: "Questions to ask a supplier or a company about heat", drawn from the page's checked frameworks, by role (buyer, investor, union, journalist).
- Public finance: "Find heat in a budget": the line types the page's documents show (disaster response, health, labour, urban, cooling), and the questions that tell a budget line from money spent.
- Banks and regulators, private capital: "Where heat enters a loan or an investment", a walk through the checked instruments with what each covers and leaves out.
- Cooling trap: "Choose a cooling tier for a place", from the page's three tiers and the solutions library, with the caveats it already carries.
- Food and agriculture: "Follow one crop from seed to plate", built from the map's cycle and routes.
- Heat and security: "What a continuity plan for people would add", set beside what defence documents already plan for infrastructure.
- Reports read for action: "Use this report in a meeting", a one-page sheet per role with the report's findings in their frame, three questions and where Common Shade covers each.

### Lever 3: For your place
- City and country pages carry a short "Read on the newest pages" block: the lines from these pages that name the place, with links (pattern: `tools/signals-context.js`).
- The open data panels from the companion brief, by country, kept in the address.
- The three new cities (`briefs/three-cities-el-nino-news-prompt.md`) are the first test: each new page shows what it says, or does not yet say, about Vidarbha, Marathwada and Khandesh.

### Lever 4: Following, not only reading
- Each page shows "Moving now": the Signals records under its topic, with the next step each record's sources describe (pattern already used on the lens pages).
- Each page's open questions go to the learning agenda (`data/site/learning.json`), dated, so the next State of the field edition can say what moved.
- The page's documents appear on `/news/` "Behind the newest pages" while new (built), and each page gains an Atom feed of its changes from growth.json.

### Lever 5: Reach without loss
- A printable two-page sheet per page (`/print/<slug>/`), with sources kept.
- One drawn, faceless explainer film per section (the `heat-shorts` skill), about 60 seconds, captions burned in, sources on screen, only after the page's lines are final.
- Summaries in Hindi, Marathi, Bengali, Bahasa Indonesia, Thai, Vietnamese and Filipino, prepared as drafts only and published once a speaker has reviewed each, credited in aggregate (the review route already used for media translations). English stays the source.
- Plain-language reading levels: each page's opening gains a 50-word version for WhatsApp ("Copy for WhatsApp", as the State of the field does).

## 3. Research plan
1. **Inventory** (`research/2026-12/new-pages-100x/BASELINE.md`): for each page, lines shown and held, sources by kind (primary, publication page, summary, secondary), open leads, sections with no country rows, reader questions it does not answer yet. Counted by a script, never typed.
2. **Primary texts**: one batch per section (`data/inbox/2026-12-100x-<section>/`), staged with each document's own wording, checked, then lines revised from excerpts.
3. **Gaps by country**: a coverage grid per page (pattern: Signals "Where records are"), alphabetical, describing the records, never the place.
4. **Reader testing**: the four reader groups' questions (`ROLE_LINKS` in `tools/sof-text.js`) mapped to each page; any question with no answer becomes either a research task or a labelled "Not covered here".

## 4. Quality bar
- Every new line passes the gate (`found()`), and every tool's arithmetic sits in a shared core file checked by a fast check and a browser check.
- Voice: no should or must, no em dashes, no ranking, no wrongdoing words, no named people; labelled readings and proposals; the not-advice notes travel with every derived output (sheets, tools, films, summaries).
- UX, DX and AX at once: each page stays fast on 3G (weight budget recorded deliberately), works without JavaScript, and its words match llms-full.txt through one text module.

## 5. Phases (each its own pull request, merged once its checks pass)
1. Baseline and primary-text batches for the workplace and corporate pages; revise lines; close their leads.
2. The same for money pages; then systems pages; then reports.
3. Decision tools, one section at a time, with browser checks.
4. Place blocks on city and country pages, open data panels (companion brief), "Moving now" and learning agenda links.
5. Print sheets, films, reviewed summaries.

## 6. Stop and ask the owner
- Any tool that would produce a number a reader might read as a score.
- Publishing a translation before a speaker's review.
- Naming any company or institution as an example in a tool's output beyond what the checked sources name.
- Any change to the menu's tier 1 items.
