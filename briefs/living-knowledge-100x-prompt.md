# Living Knowledge, 100x: the brief for the next editions

**Written:** 28 November 2026, after the first edition went live (25 practices, 53 claims, 28 sources; 17 of the 25 practices touch India, most from one Rajasthan study).
**For:** Claude Code sessions working in this repository. Read this file in full, then `CLAUDE.md` (section "Living Knowledge"), `data/living-knowledge/README.md` and `research/2026-11/living-knowledge/PROGRESS.md`.

## How to use this file

Start a session with:

> Read `briefs/living-knowledge-100x-prompt.md` in full and treat it as the implementation brief. Check the current state from the code and data, not from this file. Start with Phase 0, then work through the waves in order, one wave per pull request. Do not merge or deploy a wave without my approval. Do not contact anyone.

To continue in a later session:

> Read the 100x brief, the PROGRESS.md file and the latest wave ledger. Resume from the last completed step without repeating research or overwriting other work.

These instructions authorise research, implementation and verification. They do not authorise contacting people or organisations, paying for anything, collecting new community knowledge, or deploying without approval.

---

## 1. What "100x" means

**The real question:** how can people facing heat in very different places learn from one another safely, without copying a practice into conditions where it fails?

So 100x is not 100 times the number of records. Padding the repository with thinly sourced entries would make it 100 times less trustworthy. It means 100 times more useful learning, measured by:

| Measure | First edition | What 100x looks like |
|---|---|---|
| Country × domain cells with documented coverage | Few, mostly Rajasthan | Every covered country has at least one documented cell in most domains, and gaps are named, not hidden |
| Climate contexts | Mostly hot-dry | Dry heat, humid heat, coastal humid heat, hot nights and compound heat with drought or flooding, each well represented |
| Kinds of evidence | Mostly reported use | Many more measured results, with comparators and settings, kept apart from reported use, and a few evaluated interventions where they exist |
| Languages | English only | Local terms preserved for every record; searches in at least 10 languages, each with a translation status |
| Learning between places | None | Practice families linking local versions across regions, with documented transfers and explicit "differs here" notes |
| Review | Editorial only | A documented, consent-based route for community and expert review; records show who reviewed what, and when |
| Integration | A few links | Records reachable from state, city, country, solution, plan and funding pages wherever the evidence fits |

A realistic scale is about 250 to 400 well-supported practices across five waves, each resting on checked claims. If the evidence does not support that, stop short and show the gap.

## 2. Non-negotiables (inherited; never relax them)

- Everything in `CLAUDE.md`:
  - zero budget and no new dependencies without asking;
  - no "should" or "must" in the site's own voice, and no em dashes;
  - name no individuals; never rank places, governments, organisations or practices;
  - every claim checked through `verify-sources.yml`;
  - a person approves before anything is published.
- The Living Knowledge rules:
  - keep apart what people report, what was observed or measured, what a plan says, official guidance, an author's interpretation, and Common Shade's suggestions;
  - no scores or "best practice" badges, and no remedy becomes advice;
  - "Indigenous" only where a source identifies the knowledge holders, never from geography or rural location;
  - no household or precise locations; source licences travel with records;
  - one record per underlying study, with other copies listed under `copies`.
- **Quantitative safeguards:**
  - a surface temperature is not an air temperature, an air temperature is not comfort, and comfort is not health;
  - every number carries its unit, comparator, period, setting and method;
  - a whole-building result is never assigned to one material.
- **Health:**
  - check health-facing statements against current WHO, UNICEF and UNFPA wording, and regional offices (WHO SEARO, WPRO, AFRO);
  - emergency guidance only from official sources, always kept apart from everyday adaptation.
- **AI is not a reviewer.** AI drafts records; it never counts as the second coder, the community reviewer or the expert reviewer.

## 3. Phase 0: confirm the starting state and prepare to scale

Before any new research, check these from the code and data:
- the current counts;
- which sources were read through `check_url` (Crossref or Europe PMC);
- the coverage ledger (`tools/living-knowledge.js` `coverage()`);
- the checks (`tools/check-living-knowledge.js`, `-ui.js`).

Write a short baseline in a new `research/<YYYY-MM>/living-knowledge-v2/BASELINE.md`.

Then make these changes. Each is backwards-compatible, and each record from the first edition must still build unchanged.

1. **Practice families and local instances.** Add `families` (concepts such as evaporative water storage, raised floors, shaded walkways, shifted work hours) and keep each practice as a local instance with a `family` id. For example, a matka in Rajasthan and a zeer pot in northern Nigeria are two instances of one family, each with its own place, evidence and limits.
2. **Learning links between places.** Add a `links_between` record type with these kinds:
   - `documented-transfer`: a source says the practice moved from one place to another, and what happened;
   - `analogue`: the same family in different conditions;
   - `contrast`: same family, opposite result, and why.

   Each link names the conditions that match and those that differ: humidity, night heat, water, tenure, materials, authority. Nothing is inferred to look neat.
3. **Finer geography.** Add a sub-national `area` for each place: Indian state and agro-climatic or coastal zone, Indonesian province, Philippine region, Thai region, African country and sub-region. Add a `coastal` flag where a source says so. Precision rules stay as they are.
4. **Climate, described properly.** Keep the current labels and add:
   - `koppen`, the Köppen-Geiger class, only from a cited source or dataset, with the classification named;
   - `heat_type`: dry, humid, coastal humid, hot nights, or compound with drought or flood.

   Annual climate class and conditions during a heatwave stay different fields.
5. **Regions.** Add `region`, either Asia or Elsewhere, following the site's existing convention: South Korea, Japan, China and the Gulf count as Asia, as in the heat-ready social security brief.
   - **Ask the owner first** how African records appear, because Common Shade's remit is South and Southeast Asia. My recommendation is to include Africa as "Learning from elsewhere": full records, filterable, clearly labelled, never presented as Asian evidence.
6. **Language.** For each local name, record its language, script, transliteration and `translation_status` ("from the source", "working translation, not reviewed by a speaker", or "reviewed by a speaker", credited in aggregate).
7. **Review states.** Add per-record `review` entries, each with type (editorial, second coder, community, expert), date, scope and consent note. Pages show what happened and never imply review that didn't happen.
8. **Scaling the batches.**
   - One verification batch per wave, `month: <YYYY-MM>-lk-<wave>`, each of about 40 to 80 sources so a run finishes.
   - Teach `tools/living-knowledge.js` to read several inboxes, through a `batches` list in each source record or a batch index file.
   - Keep the gate rule exactly as it is.
9. **Performance.** At hundreds of records the browse page cannot embed everything.
   - Keep each card's HTML for readers without JavaScript, but paginate it (by domain or region) or load later pages on demand, as `/signals/` does with `cards.json`.
   - Load a compact search index only when a reader searches.
   - Respect the page weight budget (`check-weight.js`), and record any deliberate increase.
10. **Checks first.** Extend `check-living-knowledge.js` before adding data:
    - families and links resolve, and a link names its matching and differing conditions;
    - Köppen classes carry a citation;
    - local names have a language;
    - no record is "Elsewhere" and "Asia" at once;
    - every batch's claims are gated.

Commit Phase 0 as its own pull request.

## 4. The research waves

Each wave follows the same loop:

> protocol → logged searches → screening → full-text retrieval and appraisal → records and claims → stage → `verify-sources.yml` → gate → pages → checks → pull request → owner approval

Keep for each wave:
- a ledger in `research/<YYYY-MM>/living-knowledge-v2/<wave>/`: `search-log.json`, `screening.json`, `appraisal.md`, `blocked.json`, `coverage-delta.md`;
- an updated PROGRESS.md.

Leads from the first edition are in `research/2026-11/living-knowledge/screening.json` and `blocked.json`. Start each relevant wave from those.

### Wave 1: India in depth, dry heat and humid heat

India alone spans most heat types. Aim to cover:

- **Hot-dry:** Rajasthan beyond Jodhpur (Barmer, Jaisalmer, Bikaner, Churu, Phalodi), Gujarat's Kutch (bhunga houses) and north Gujarat, Vidarbha and Marathwada (Nagpur, Akola; Maharashtra's CEHSC), interior Telangana and Rayalaseema.
- **Humid coastal:**
  - Odisha, the most heat-affected coastal state, with its own heat action plan history;
  - coastal Andhra Pradesh, Tamil Nadu (Chennai, delta districts), Kerala (nalukettu, sloping roofs, laterite), the Konkan and Mumbai, coastal Gujarat;
  - West Bengal including the Sundarbans.
- **Indo-Gangetic plains (hot-dry summers into humid monsoon heat):** Uttar Pradesh, Bihar, Punjab, Haryana, Delhi.
- **Northeast and hill valleys:** Assam, Tripura, Manipur (stilt houses, bamboo).
- **Hot nights in cities:** Delhi, Ahmedabad, Kolkata, Chennai and Hyderabad. The site already has who-is-doing-what profiles for these; link them.

Sources to use:
- the repository's own India heat action plan archive (`research/india-hap-archive/`) and the plan texts in `research/hap-text/`, read for traditional and local practices, each with page and quote;
- NIDM, NDMA, NIUA, the state disaster management authorities;
- CEPT University, the IITs, IIPH Gandhinagar, the Indian Journal of Traditional Knowledge;
- Shodhganga theses;
- SEWA, Mahila Housing Trust, NRDC India, CSE and Down To Earth (as leads to original sources);
- local-language searches in Hindi, Gujarati, Marathi, Bengali, Odia, Tamil, Telugu and Malayalam.

### Wave 2: Bangladesh, Pakistan, Nepal and Sri Lanka

- **Bangladesh:** rural homesteads and courtyards; char and coastal houses; Dhaka's informal workers, garment workers and older people; Red Crescent early action.
- **Pakistan:** Jacobabad and Sindh; the Karachi heat action plan; vernacular Sindh and Balochistan dwellings; windcatchers (manghs) in Hyderabad, Sindh.
- **Nepal:** Terai houses (Tharu mud houses); outdoor workers.
- **Sri Lanka:** Jaffna courtyards; dry-zone tank villages; Colombo's humid heat.

Languages: Bangla, Urdu, Sindhi, Nepali, Sinhala and Tamil.

### Wave 3: Southeast Asia in depth

- **Singapore:**
  - public housing (HDB) design and shaded walkways;
  - shophouse five-foot ways; kampong houses (historical);
  - NEA heat stress advisories and their WBGT basis;
  - the Cooling Singapore project; Heat Resilience and Performance Centre research.
- **Indonesia:**
  - rumah panggung (raised houses); Javanese joglo; Bugis, Toraja and Minangkabau houses;
  - Jakarta and Surabaya kampungs;
  - the Palu and Simalungun studies, followed up in full text.
- **Philippines:** bahay kubo and bahay na bato; Manila informal settlements; DepEd school heat measures.
- **Thailand:** ruean Thai (raised timber houses); Bangkok canal communities; sugarcane and construction workers.
- **Viet Nam:** tube houses; Hội An's courtyard houses; Mekong delta stilt houses.
- **Malaysia:** rumah Melayu (the Malay house; the 1994, 2012 and 2024 leads); air-well terraces; Malacca shophouse courtyards.
- **Cambodia, Myanmar, Lao PDR and Timor-Leste:** raised houses, monastery and pagoda shade, and community water.

Sources:
- Garuda (Indonesia), ThaiJO (Thailand) and the Philippine e-journals portal;
- university repositories in each country;
- UN-Habitat, ADB, World Bank (the *Unlivable* report and its city annexes), WHO WPRO and SEARO, IFRC.

Languages: Bahasa Indonesia, Bahasa Melayu, Filipino, Thai, Vietnamese, Khmer and Burmese.

### Wave 4: Learning from elsewhere, Africa (after the owner's decision)

- **Sahel:** Niger, Mali, Burkina Faso, Chad.
  - Nubian vaults, banco and adobe, terracotta roofs;
  - zeer pot-in-pot coolers (link the existing solutions library record);
  - nomadic shelter practices.
- **Sudan, South Sudan and Ethiopia:** earthen houses, highland and lowland contrasts.
- **Nigeria and Ghana:** Kano's mud architecture; Accra and Lagos informal settlements; market traders.
- **Senegal:** Dakar's heat and the work and rest habits of the Ramadan months, only where sourced.
- **East African coast:** Swahili stone houses, Lamu and Mombasa (coastal humid heat, a strong analogue for India's coasts).
- **North Africa (if in scope):** Egyptian windcatchers (malqaf) and mashrabiya; Moroccan courtyards.
- **Southern Africa:** cool roof interventions in informal settlements. The first edition found the Umlazi community study; use it as an analogue only.

Sources: AJOL (African Journals Online), the IFRC Climate Centre, WHO AFRO, UN-Habitat, AfDB, the Global Center on Adaptation, CDKN, the Sahel climate observatories.

Languages: French, Hausa, Arabic, Amharic and Swahili, each with translation status.

Each African record links to its Asian analogues through `links_between`, with conditions compared.

### Wave 5: Domains the first edition could not fill

Run these across all regions, with their own searches, so architecture papers do not crowd them out again:

- **Clothing and textiles:** work wear, head coverings, fabric and weave studies, measured clothing insulation (clo) where they exist.
- **Food and diet:** seasonal foods with their cultural explanations; physiological claims kept out unless measured; affordability.
- **Care and recovery:**
  - pregnancy and postpartum (follow the Heat in Pregnancy India findings once published);
  - infants; older people; disability;
  - night heat and sleep; caring labour.
- **Work and rest:** informal workers' own arrangements, collective rest places, shifted hours with pay protected or not, unions' and cooperatives' measures.
- **Schools and children:** timetables, shaded yards, uniforms, water.
- **Shared and sacred spaces:** temple tanks, mosque courtyards, community halls, banyan and peepal shade, only where documented.
- **Warning knowledge:** local indicators of heat, set beside official warnings, never presented as forecasts.
- **Agriculture and livestock:** shelter, water, work timing; keep crop adaptation apart from protecting people.

## 5. Search protocol upgrades

- **Platforms:**
  - Europe PMC and Crossref (as now);
  - OpenAlex (free REST API, strong for architecture, engineering and social science);
  - DOAJ, CORE and BASE (open repositories);
  - Shodhganga, AJOL, Garuda and ThaiJO;
  - official sites of WHO and its regional offices, UNICEF, UNFPA, the World Bank, ADB, AfDB, ILO, UN-Habitat, IFRC and the Global Heat Health Information Network;
  - national disaster agencies.
- **Log everything:** extend `search.js` with an OpenAlex function and a `--wave` option, so every query, platform, date, filter, hit count and first results are logged. Totals that are not meaningful (Crossref relevance search) are marked as such.
- **Local-language searches:** a person-supplied or carefully constructed term list per language, kept in the wave folder. Results keep original titles, and a translation is labelled a working translation.
- **Follow citations:** backwards and forwards, from the strongest studies.
- **Corrections and retractions:** check Crossref `update-to` and the Retraction Watch data in Crossref for every source. Record the date of that check separately from the date the content was checked.
- **Blocked sources:** use the legitimate fallbacks already proven, in order:
  1. Europe PMC full text;
  2. the publisher-deposited abstract on Crossref (`check_url`);
  3. an archived copy;

  then record what was read: full text or abstract only. Never infer content from a title.

## 6. Appraisal at scale

- One short appraisal per source, using a checklist per design (qualitative, field measurement, simulation, survey, policy document, review). Record what it can and cannot support.
- Separate four things: no evidence found, evidence of no benefit, mixed findings, and inadequate reporting. Keep disagreements side by side.
- **Measured results:**
  - keep instrument, period, sample (one house is one house) and comparator;
  - distinguish surface, air, operative and radiant temperature;
  - never combine numbers across studies.
- **Second coding:** for each wave, mark a random 10% of claims for a person to re-check against the source. Record the result, and never fill it in with AI.

## 7. Knowledge rights and community authority at scale

- Research the CARE Principles for Indigenous Data Governance, free, prior and informed consent, and the Local Contexts TK labels. Propose how Common Shade adopts them in `rights.md`, for the owner to approve.
- Summarise published sources only. Never republish photographs, drawings or restricted knowledge. Keep source licences on every record, export and print.
- **Outreach is drafted, never sent.** Prepare, for the owner, a one-page invitation for knowledge holders, practitioners and researchers to review records. It covers attribution choices, the right to correct and withdraw, and paid participation as an option to fund, not a promise.
- No new community contributions until a consent-based route exists. The route uses existing infrastructure: the join form, the corrections page, a person reviewing each one.

## 8. Product changes

- **Browse:** filter by region (Asia or Elsewhere), country, state or province, heat type, coastal, family, domain, evidence kind, setting and water. State stays in the address.
- **Family pages** (`/living-knowledge/family/<id>/`): every local version side by side, with the conditions under which each was documented, measured results kept apart, and the links between places.
- **"Learn from elsewhere"** on each record: analogues and contrasts, each saying what matches, what differs and what to test before trying it. Never "do what X did".
- **India state views** and country views, for regions that have records, integrated with existing state, city and country pages through the established context blocks. Africa stays inside Living Knowledge; no country pages for it.
- **Fit questions** gain heat type, coastal or inland, and hot nights. The rules stay explainable, and there is still no safety verdict.
- **Printable packs** per region and per stakeholder group, with citations, limits and review dates intact.
- **Performance:** paginated or deferred cards; a search index loaded on demand; pages fast on 3G; no sideways scroll at 320px with text at 200%.
- **Integrations:**
  - link records to solutions library entries;
  - link to Heat Tool Finder entries where a tool measures what a practice affects;
  - link to Signals and plans where a plan adopts a practice, using the documented, assigned, budgeted, implemented and evaluated ladder from the Churu example;
  - link to funding programmes where a remit fits, without inventing eligibility.
- **Worked examples like Churu:** add one per wave where a plan writes local practice into measures. Candidates include Ahmedabad's cool roofs with Mahila Housing Trust, Odisha's state plan, and a Southeast Asian city plan if one exists.

## 9. Operations

- One pull request per phase or wave, never merged without approval. Each describes:
  - what was searched and what was found;
  - what was held back and why;
  - coverage before and after;
  - checks run.
- **Verification batches:** split each wave's sources into runs that finish within the workflow's 60 minutes. Use `recheck` to re-read specific sources. Never push while a verification run is writing to the branch.
- **Parallel research (if the owner agrees):** subagents may research one country or domain each and return candidate records, with sources and exact terms, to a staging folder. One reviewing session assembles, deduplicates and appraises. No subagent's record is published without the same gate.
- **Monthly refresh:** extend `living-knowledge-refresh.yml` to cover OpenAlex and each wave's queries. It stays a review pull request that publishes nothing.
- After each wave, update `growth.json` (inserted as text, in the file's own formatting), the CLAUDE.md section, the data README, share messages and the progress file.

## 10. Acceptance criteria per wave

- Every new practice has traceable provenance, a supported classification, local terms with language, and claims that all passed the gate.
- Every number has its comparator, setting, period and method, and was re-read against the source.
- Coverage before and after is published. Thin cells are named. "None located" is never shown as "none exists".
- Clothing, food, care and work have their own searches and results, and are not crowded out.
- Families and links between places name the conditions that match and differ.
- No unverified attribution, no household location, no remedy presented as advice, no unsupported badges.
- The full `node tools/check-all.js` passes, including the browser checks, or the exact blocker is stated.
- The page weight budget holds, or a deliberate increase is recorded with its reason.

## 11. Stop and ask the owner

- Whether and how Africa, or other places outside Asia, appear (section 3, item 5).
  - Decided by the owner, 28 November 2026: African records go in as full records under "Learning from elsewhere" (region `Elsewhere`). Wave 1 takes breadth first: practices in more Indian states before deeper transfer evidence.
- Any outreach, review invitation, partnership or payment.
- Any new dependency, service or paid API.
- Adopting the CARE principles or TK labels in the published rights statement.
- Translating pages (the owner's standing choice for the briefing is English only).
- Conditions across practices (decided 29 November 2026, the owner leaving the detail to judgement): a cross-practice page, `conditions/`, reads the conditions sources name; the six conditions stay fixed, a new one needs two sources from two places, and a condition named in one place so far is listed on `coverage/` as a lead, labelled one source.

## 12. The final report for each wave

- What was built and how to preview it.
- Practices, studies, countries, states or provinces and languages added, with what each count means.
- The most useful findings, especially where one region could learn from another, and the conditions that limit it.
- The biggest remaining gaps.
- Sources not read in full, and claims held back.
- Reviews performed, and which still need people.
- Checks run and results.
- Whether scheduled refreshes run.
- Documentation and code inconsistencies found.
