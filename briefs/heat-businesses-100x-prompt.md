# Heat businesses, 100x: implementation brief for Common Shade

You are working on Common Shade at https://beattheheat.asia/. The section to transform is `/heat-economy/businesses/`.

## Mission

Common Shade exists to help humanity adapt to and survive climate change while protecting health, dignity, livelihoods and the conditions for a liveable future.

The businesses section answers one practical question for city officials, NGOs, worker organisations, funders, investors and people starting a business:

**Who already sells or delivers protection from heat in South and Southeast Asia, what does it actually do, who pays, who can use it, and what should I ask before I buy, fund, partner with or copy it?**

The section is a map of the supply side of heat protection. It is not a catalogue of endorsements, a ranking or a sales channel.

## Where it stands today

Confirmed from the code and data on 30 November 2026:

- **Data:** `research/2026-10/economy/businesses.json` holds 91 records, built by `tools/build-economy.js` with plain-language words from `tools/economy-plain.js`. Each record has:
  - id, name, url, hq_country, countries, segment, founded, stage, kind and side
  - problem, product, business_model, customer and user
  - loops, levers and settings
  - link_it_cuts
  - price (local, currency, usd, year, fx, source)
  - reach (text, date, source)
  - suits and suits_why, tradeoffs
  - evidence (status, kind, text, source)
  - partners, reaches_poorest and reaches_poorest_why, risks
  - operating_status, last_checked
- **Links:** outside links are checked on GitHub, and failed links are left out (`research/2026-10/link-status.json`).
- **Thin spots:**
  - **By segment:** six of the 19 kinds of protection have no business at all: safe servicing of cooling gases, shade and greenery, drinking water in the heat, workplace heat safety, heat-tolerant farming, and ways to pay for cooling. Cold chains (21) and efficient AC (16) dominate.
  - **By kind:** 44 corporate product lines, 37 SMEs, but only 6 startups and 4 social enterprises.
  - **By country:** 42 records are in India, 8 in Singapore, and only one or two each in Bangladesh, Pakistan, Sri Lanka and Malaysia. None at all in Nepal, Vietnam, Thailand, the Philippines, Cambodia, Myanmar, Laos, Bhutan, the Maldives or Timor-Leste.
  - **Who it serves:** almost no record says whether a product reaches women, persons with disabilities, informal workers or the poorest households.
- **Rules that already hold, and stay:**
  - Companies describe their own products; nothing is tested by Common Shade.
  - Being listed is not a recommendation, partnership or ranking.
  - No financial advice; no figure is added to another.

## The goal: 100x more useful, not just more rows

1. **At least 100 new businesses,** each a verified record, bringing the total to 190 or more. Priority goes to:
   - **startups and social enterprises:** at least 40 of the new records
   - **the countries with no records:** at least 40 new records outside India and Singapore, with at least 3 in each of Bangladesh, Pakistan, Nepal, Sri Lanka, Indonesia, Vietnam, Thailand, the Philippines and Cambodia where real businesses exist
   - **every one of the 19 segments:** at least 3 businesses each, or a recorded "searched, not found" with what was searched
   - **businesses run by or for women, persons with disabilities and informal workers,** and businesses whose customers are low-income households
2. **A sharper reader experience on the same page.** Keep the existing URL, anchors and classes, and add:
   - filters by country, kind of protection, kind of business (startup, SME, social enterprise, cooperative, corporate product line), who pays (household, employer, city, programme), stage, and "reaches low-income users, as the source shows"
   - for each business, what it offers, who buys it, who uses it, where, price (only as published, with currency and date), reach (only as published), evidence status, the "Who could be left out" question from its segment, and the questions to ask (`/heat-economy/conditions/`)
   - a "what the market has not built yet" view: segments and countries with few or no businesses, written as opportunities and linked to `/heat-economy/opportunities/`
   - one page per business (`/heat-economy/businesses/<id>/`), so a record can be shared, cited and found by search
   - downloads: an updated `businesses.csv` and a versioned `businesses.json`, both in llms-full.txt
3. **Connections across the site:**
   - each business's country page and city pages ("Businesses offering protection here")
   - the solution records and map levers it serves
   - the heat network (`data/core/ORGANISATIONS.json`), where it is also an organisation working on heat
   - funding and deals (`/heat-economy/money/`), where a checked source shows a business received money
   - Living Knowledge, where a business sells a product rooted in a documented local practice (a source has to say so)

## Research: how to find businesses

Run this as a targeted search, with a logged protocol, in `research/2026-12/heat-businesses/`.

**Sources for discovery:**
- **Accelerator and prize portfolios:** for example climate and cooling challenges, incubators in each country, and university incubators.
- **Programme reports from development banks and agencies** that name suppliers: ADB, the World Bank, IFC, UNDP, UNEP's Cool Coalition, SEforALL, GIZ and the national energy efficiency agencies.
- **Industry bodies and directories:** solar and cooling associations, cold-chain and refrigeration bodies, and green building councils.
- **News and trade press:** for leads only.
- **The other places on the site:** the heat network, funding records, Signals, city ecosystem profiles and Living Knowledge.
- **PMC and Frontiers,** for peer-reviewed evaluations of products. These are rare, so record when one exists.

**Discovery is not evidence.** A business enters only when:
1. its own website, or an official registry, confirms that it exists and describes the product
2. the product's heat-protection use is stated by the business or an independent source, not inferred
3. it shows signs of operating within the last two years (recent activity, product pages, contact details), recorded as `operating_status` with the date
4. the source is staged in `data/inbox/2026-12-heat-businesses/` and passes `verify-sources.yml`, with the exact terms the record rests on (the name, the product, the country)

**Kept apart in every record:**
- what the company claims, what an independent source reports, and what an evaluation measured
- installed or sold units, and people reached; a website counter or a target is never reach
- a product that could serve a place, and one in use there
- an announced price, and a quote
- a corporate product line, and a business whose core work is heat protection

**Equity fields, filled only from sources:**
- whether the source shows the product reaching low-income households, women, persons with disabilities or informal workers
- who pays and who uses it
- "Not found in the sources read" where nothing is said; never guessed

**Rights and voice:**
- Name businesses and products; name no individuals (founders appear only as "the founders").
- No ranking, scores or "top" lists.
- No "should" or "must"; no em dashes.
- Use the formal disability terms (`tools/disability-terms.js`).
- No production notes on pages.
- Never copy marketing claims as facts. "The company says" is the default frame for its own claims.

## Data model

- **Keep the existing record shape and every existing id.** New records go in a new file per research wave, for example `research/2026-12/heat-businesses/wave-a/records.json`. The builder merges them at build time, as the heat insurance waves do. Do not rewrite `businesses.json` by hand.
- **New optional fields:**
  - `kind`, which adds `cooperative`
  - `payer` (household, employer, city, programme, mixed)
  - `founder_led_by` (women-led, led by persons with disabilities, community-owned), only where a source states it
  - `serves` (low-income households, women, persons with disabilities, informal workers, farmers, schools, clinics), each with the source passage
  - `evaluation` (an independent study, with what it measured)
  - `wave`
- **A record shows on the page only when every core term has passed the source check.** Held records are named in the build output.
- **Validation in `tools/check-heat-businesses.js`:**
  - unique ids, no duplicates across waves (by url and name)
  - every record has a segment, a country and a passed source
  - no price without a currency and year
  - no reach without a source and date
  - equity fields only with a passage
  - formal terms
  - the page, the per-business pages, the filters (in a browser check), the downloads and the llms twin

## Reader experience

- **Phone first:** 390px with no sideways scroll, 200% text at 320px, 24px tap targets, AA contrast.
- **Fast on 3G:** the first page shows the first records and an index of every business, and the rest loads as `cards.json` when a reader filters or asks for all (the Living Knowledge pattern).
- **Works without JavaScript:** every business is reachable through the index and its own page.
- **Empty filter states** describe the records, not the market. "No business found yet for this country and kind" links to the opportunities page and the join form.
- **Existing design system only:** `cs-card`, `cs-note`, `he-*` classes, the type and colour roles. No new one-off box styles.

## Phases

Each phase merges once its checks pass, under the owner's standing approval for the heat economy work.

0. **Baseline:**
   - read the builder, the data and the checks
   - write `BASELINE.md`: counts by segment, country, kind and payer, and the six empty segments
   - write the protocol
1. **The model and the page:**
   - wave merging, new fields, the per-business pages, the filters, the empty states, the "not built yet" view and the downloads
   - the check and the browser check
   - no new businesses yet
2. **Wave A,** 35 or more businesses: the six empty segments, and startups in Bangladesh, Pakistan, Nepal and Sri Lanka.
3. **Wave B,** 35 or more: Southeast Asia (Indonesia, Vietnam, Thailand, the Philippines, Cambodia, Malaysia, Myanmar and Laos where sources exist) and social enterprises.
4. **Wave C,** 30 or more: India beyond the existing records (women-led businesses, worker cooling, water, servicing), and the remaining segment gaps.
5. **Connections:**
   - country and city pages, the heat network, funding, solutions, levers, Living Knowledge
   - the Growing entry and CLAUDE.md
6. **Report:** counts before and after, coverage by segment and country, what was searched and not found, held records and why, and the gaps that remain.

## Definition of done

- At least 190 businesses on the page, every one from a passed source, with at least 40 startups or social enterprises.
- Every segment has at least 3 businesses, or a recorded "searched, not found".
- Every country in scope has a record, or a stated search.
- Every business has its own page, appears in the downloads and llms-full.txt, and is reachable without JavaScript.
- Full `node tools/check-all.js` passes, including the new checks.
- Nothing on the page ranks, endorses, advises or invents.

## Final test

Could a city official in Dhaka, a garment union in Phnom Penh, a funder in Singapore or a young founder in Kathmandu use this section to find who already does what, see who gets left out, ask better questions, and spot what nobody has built yet?
