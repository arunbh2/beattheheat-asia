# Company giving and heat, 100x

**Implementation brief, written for the agent that will carry it out. Status: drafted on 10 December 2026; the owner answered section 7 on 10 December 2026 and left the rest to judgement, so the work is under way (see section 7 for the decisions). The page it extends is `/understand/csr/` (first published on 9 December 2026, `tools/build-csr.js`, `tools/csr-text.js`, `tools/csr-words.js`, batch `2026-12-csr-heat`).**

---

## 1. The question beneath the request

Today the page does three things well. It reads seven countries' rules on corporate social responsibility (CSR) in their own checked words. It says, as a labelled reading, where heat protection could sit among them. And its tool turns a country, a protection and an implementer into a concept note and a checklist for a CSR committee.

That is a reading and a first draft. "100x" is a different outcome. **CSR money reaches heat protection that is still running in the third hot season, through a proposal that the people on both sides of the table can say yes to and account for.**

So the real question is: **how does the page help an NGO, a city team and a company's CSR team build a heat project together? The project has to fit the rules, sit beside public money rather than repeat it, name who keeps it running, and leave a record that the next committee can trust. Every claim stays checked, and no company, country or person is ranked.**

Three things make this hard, and the levers below answer them.
- **CSR is a relationship market, not a funding window.** Money moves through relationships: a CSR committee and the staff who prepare its papers, an implementing agency, a district or city body, a bank's CSR desk, the community the project serves. Information about any one rule is cheap. What is scarce is trust between these parties, and a shared picture of who carries what after the ribbon is cut.
- **Heat fits CSR categories awkwardly.** Rules list health, water, the environment and disasters. Heat runs through all of them and is named in few. A proposal succeeds when it shows the committee which category it sits under, in the rule's own words.
- **CSR prefers things that can be built and photographed.** Heat protection lives on running costs: night opening, staff, water, repair, warnings that keep reaching people. A proposal that hides year two is a proposal that fails in year two.

The two audiences the owner named stay equal: people seeking CSR money (NGOs, city teams), and companies' CSR teams. Each lever serves both, and says how.

## 2. Where the page stands (read from the code, 10 December 2026)

Counted by a script, never typed. The first job of Phase 0 is to write this inventory to `research/2026-12/csr-100x/BASELINE.md`. At the time of writing, a quick count shows:
- **Unequal depth.** India has more checked lines and questions than the other six countries. Indonesia's English summary lines were replaced by the Indonesian regulation's own text. The owner asked for equal depth, and the next round closes the gap with primary texts, not by trimming India.
- **No "In short", printed sheet, Moving now, feed or open question block.** These come from `tools/build-page-follow.js`, which reaches the fourteen newest pages, and `/understand/csr/` is not among them.
- **No Signals topic for CSR rules.** `TOPICS` in `tools/signals-text.js` has `esg`, but CSR rule changes are not tracked.
- **Nothing on country or city pages.** The country snapshots do not point a reader to their CSR rules.
- **No open data or agent route.** There is no `csr-rules.json`, no partner API endpoint and no MCP tool.

## 3. The six levers

### Lever 1: Equal depth from primary texts
Each country gets its rule, its guidance and its reporting duty, read from the official text. The country questions and checklist come from those lines.
- For each country, stage the primary texts the page leans on, and the ones it does not yet read. Choose terms from each document's own wording and run `verify-sources.yml` (one batch per country: `2026-12-csr-100x-<code>`, ids `cx-`). Use the `{ key }` and `{ over: key }` pattern already in `tools/csr-text.js`, so a primary line replaces a summary line only once its own terms are found.
- The candidate documents below are **leads, not checked facts**. Each is examined, and its outcome is recorded in `research/2026-12/csr-100x/outcome.json`:
  - the main CSR law and its rules or regulation
  - the regulator's official answers to common questions
  - the rules on reporting and on unspent or multi-year money
  - the lists of activities a rule allows
  - the central bank or securities regulator circulars on CSR by banks and listed companies
  - Indonesia's regional regulations on company social responsibility forums
  - the Philippines' social development and management programme guidance for mining
  - Nepal's rule changes on where CSR money goes
- **Heat in the text.** For each document, probe for heat, heatwave, extreme temperature, cooling, drinking water and disaster (`PROBE`). Record where heat is named and where it is not. "Not found in the text read" describes the document, never the country.
- **Common questions.** Some questions recur across countries: Can CSR fund running costs? Can it fund a government body's project? Can it pay staff? Can it span several years? Each country answers each one only from a checked line. Otherwise the answer reads "Not found in the sources read".

### Lever 2: From a draft to a proposal that holds
The tool becomes a short guided workbook. It keeps the existing pattern: choices kept in the address, entries kept in the browser, no score, no eligibility verdict, the not-advice note on every output. The shared logic goes in `understand/csr/csr-core.js`.
- **Year two, written down.** A running-cost plan: what is built, what it costs to keep running each year, who pays in years one, two and three, and who takes it over (a city body, a department, a community group, the implementer). The reader enters the figures. The tool has no default figures, no conversions and no payback, following the national workbook's rules in `plan/national/national-core.js`.
- **Which pot pays for what.** Common Shade's reading, labelled, of how CSR sits beside public money that already exists for the same protection: a city's heat action plan, disaster funds, health and water schemes, and the national workbook's budget lines. The output names what CSR could add and what public money already covers, so a proposal adds to a plan rather than repeating it. Where a country's checked lines allow working alongside public schemes, the tool quotes them. Where they do not, it says so.
- **The other side of the table.** A view for a company's CSR team: "Reading a heat proposal". It asks questions, never scores. Is the category named in our policy? Who runs it after year one? How are older persons, persons with disabilities, women and outdoor workers reached and counted? What does the local heat action plan already cover? What would we report, and how?
- **The implementer's readiness.** A checklist of what each country's checked lines ask of an implementing agency, such as registration, reporting and audit. It says only what the lines say.
- **Outputs.** The concept note, the running-cost plan, the committee's reading view and the checklist. Each can be printed, copied and downloaded as Markdown, and each carries the not-advice note.

### Lever 3: For your place
- **Country pages.** A short "Company giving rules here" block on each of the seven country snapshots, between `<!--csr-ctx-->` markers, written by `context()`. It shows the country's kind of rule, one or two checked lines, and a link to the tool with the country already chosen.
- **City pages.** A city shows its country's block, plus a link to its own heat action plan entry where the India archive or the national scaffold has one. The link reads "See what the plan already lists", and the page makes no claim about what the plan funds.
- **First test: Akola, Nanded and Jalgaon.** Each city page shows what the CSR page says for India and Maharashtra, and what it does not yet say ("Not found yet", describing the page).
- **Woven in.** Links to and from Heat Opportunities (calls that accept CSR partners, only as their listings say), the funding landscape, the national workbook (CSR as one possible source on a budget line), Corporate ESG (reporting) and the Solutions library (what a protection costs to run, where the record says).

### Lever 4: Following, not only reading
- **A Signals topic.** Add `csr` ("Company giving rules") to `TOPICS`. A rule change becomes a record only through a script that refuses unfound terms, on the pattern of `research/2026-12/esg-workplace/signals.js`. Examples are a new list of allowed activities, a change to where CSR money goes, or a new reporting duty.
- **Moving now, In short, the feed and the open question.** Add `/understand/csr/` to `tools/build-page-follow.js`:
  - "In short" in fifty words or fewer, with "Open in WhatsApp" and "Copy for WhatsApp"
  - Moving now, from the `csr` and `esg` topics
  - `understand/csr/feed.xml`, from growth.json
  - the open question `q-csr-heat`, which is already on the learning agenda
- **What CSR has funded for heat.** A targeted evidence scan, not a systematic review, through Europe PMC, PMC and Crossref with logged searches. It looks for studies and evaluations of company-funded heat protection in the seven countries: cool roofs, drinking water, cooling spaces and warnings. Only passed sources reach the page, under "What is documented", with each study's own limits. Company names in study titles stay as published. The page's own words name no company.

### Lever 5: Reach without loss
- **Printed sheets.** A two-page sheet per country at `/print/csr-<country>/`, written by `tools/build-print.js`. Each sheet carries the country's checked lines numbered by source, its questions, its checklist and the not-advice note.
- **Translations, as drafts.** The fifty-word opening and each country's questions in Hindi, Marathi, Bengali, Nepali, Indonesian, Filipino, Sinhala, Tamil and Thai. They are prepared as drafts in `research/2026-12/csr-100x/translations/`, kept off the site by `_config.yml`, and published only after a speaker reviews each. Reviewers are credited in aggregate.
- **One short film.** A heat short (the `heat-shorts` skill) on "A heat project that is still open in year three". It uses a drawn, faceless committee and implementer, carries no figures, and takes each fact from a checked line. It is made only after the lines are final.

### Lever 6: Open data and agents
- **Open data.** `data/static/csr-rules.json` holds one row per checked line: country, kind of rule, the line, its source and check, its protections and implementers, and Common Shade's reading, labelled. It stays under 100 KB.
- **Agents.** Add the partner API endpoint `/v1/csr-rules` and the MCP tool `get_csr_rules` (country, protection), with `_meta` caveats and the not-advice note, to `/for-ai/`, `llms-full.txt` and the API bundle. This route serves the gated lines and keeps "not found" apart from "no".

## 4. Research plan
1. **Inventory** (`BASELINE.md`, written by `research/2026-12/csr-100x/baseline.js`). For each country, list the lines shown and held, the sources by kind of document (law, rule, regulator guidance, circular, summary, secondary), the common questions answered or not, and the open leads. Rerun it after each check.
2. **Primary texts**, one batch per country. Stage them, check them, then revise lines from the excerpts. A published line that changes meaning gets a /corrections/ entry.
3. **Evidence scan** on company-funded heat protection. The protocol, search log and screening go in `research/2026-12/csr-100x/scan/`. Accepted studies also go to the Evidence map batch.
4. **Reader testing.** Map the questions of the two audiences (people seeking CSR money, and company CSR teams) to the page. Any question with no answer becomes either a research task or a labelled "Not covered here".

## 5. Phases
- **Phase 0: inventory.** Write the baseline script and BASELINE.md.
- **Phase 1: equal depth.** Primary texts country by country, and the common questions answered from checked lines.
- **Phase 2: the workbook.** The running-cost plan, which pot pays for what, the committee's reading view and the implementer checklist, with a fast check and a browser check.
- **Phase 3: place.** The country and city blocks, with the three Maharashtra cities as the first test, and the links woven in.
- **Phase 4: following.** The Signals topic, the page-follow additions and the evidence scan.
- **Phase 5: reach and agents.** Printed sheets, translation drafts, the film, open data, the API and the MCP tool.

Each phase merges once `node tools/check-all.js` passes, and records its change in `data/site/growth.json`.

## 6. Quality bar
- **The gate.** Every new line passes `found()`. Every tool's logic sits in a shared core file, checked by `tools/check-csr.js` and a browser check (`tools/check-csr-ui.js`, to be added to `tools/checks.js`).
- **Voice.** No should or must, no em dashes, no ranking, no wrongdoing words and no named people. No company is named as better or worse, and no company is rated. Countries are listed alphabetically and never compared in a table. Readings and proposals are labelled. The not-advice note travels with every output: sheets, tool results, films, translations and API answers.
- **UX, DX and AX at once.** The page stays fast on 3G, with any weight change recorded deliberately. It works without JavaScript. Its words match llms-full.txt through one text module. Each check says what to fix when it fails.

## 7. The owner's decisions (10 December 2026)
The owner said no to each of these, and they stay out of every phase:
- National CSR Portal data, or any figures on company spending.
- Naming a company in Common Shade's own words, even as a positive example.
- Any score, match rating or eligibility verdict.
- Publishing any translation before a speaker has reviewed it.

The owner left the rest to judgement. The judgement taken:
- **The seven covered countries only.** A new country would break the equal-depth promise before it is kept for the seven.
- **No new library, account or third-party call.** Everything here is built from staged sources, the existing source check and plain browser code, so /privacy/ does not change.
