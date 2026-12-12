# Common Shade: positioning and product direction

The owner's positioning brief (6 December 2026), kept with the corrections agreed the same day. It guides copy, information
architecture, search ranking, data and the partner API. Where it and CLAUDE.md differ, CLAUDE.md's hard rules win, and this
file says where it was corrected to fit them.

This is an internal record. Phrases such as "shared intelligence infrastructure" and "whitespace" describe the strategy;
they are not the site's own voice, which stays humble, never ranks, and never claims to be the only one doing anything.

## 1. North star
Common Shade (at beattheheat.asia, moving to commonshade.asia) is an open, integrated evidence platform that connects
extreme heat, equity, practical protection, finance and institutional action across South and Southeast Asia. In prose the
site is always "Common Shade": "Beat the Heat" is also the name of a UNEP Cool Coalition initiative, and the site is
independent of it. The old name appears only as the current web address and in "first published as BeatTheHeat.Asia".

It is not a weather-warning portal, an advocacy blog or a single-sector library. It connects how heat breaks connected
systems to who is exposed, what works and its limits, who can pay, and which institutions hold the levers.

## 2. Mental model and voice
- **Central frame: heat as continuity failure.** Cooling, electricity, water, clinics, informal livelihoods, food systems
  and public finance can fail together in the same hot spell.
- **Two views at once.** Institutional lenses (finance ministries, central banks and regulators, private capital and
  markets, food and cold chains, continuity of essential services) sit beside lived reality (informal workers, tin-roof
  homes, very warm nights, small towns, unpaid care, disability). An institutional page asks how those actors see heat and
  what their models do not yet see about ordinary people, written as a gap in the evidence, never as blame.
- **Security framing (corrected).** The brief proposed a "National security & continuity" lens. Following the owner's
  earlier decision on the 2021 intelligence estimate and the 2022 Army University Press book (one labelled note on
  /heat-economic-risk/, their framing of countries as risks not adopted), the lens is **Continuity of essential
  services**: power, water, clinics, supply chains and public order through heat, centred on people.
- **Heat and security page** (the owner's draft and 26 documents, 6 December 2026): /heat-and-security/ sits in Understand
  (tier 2, on the hub page). It reads defence and intelligence documents in their own checked words and asks what their
  models do not yet see about ordinary people, as a labelled reading; their framing of countries as threats is not adopted.
- **Epistemic discipline.** Plain language, no hype, every claim sourced, limits stated ("where evidence is thin, say so";
  "not verified"; missing public evidence is not missing action). Non-advisory notes stay prominent on finance,
  insurance, medical and regulatory pages.

## 3. Information architecture
- **Four hubs, one set of labels:** Understand, Act, Fund, Evidence, the same in the menu, breadcrumbs and footer.
- **Five links per hub in the menu** (the owner's decision, 6 December 2026, replacing "every page one tap away"): each
  group in `data/site/nav.json` has exactly five tier 1 items, and the menu carries no "More in" list. Every other page is
  tier 2 and listed on its hub page (/understand/, /act/, /fund/, /evidence/), so every page is at most two taps away.
  `tools/check-nav-coverage.js` keeps both rules.
- **Homepage (phase 3, done 12 December 2026):** built as a front door in six bands (the map with search, the scale of
  the collections, heat by sector, plan, fund and brief, how far the evidence goes, a day in the heat), the owner's
  brief of that day, in place of the five doors first planned here; the five-act story is kept whole at /story/. See
  `docs/homepage-opening.md`.
- **One home per concept.** Every job, grant, tender and fellowship is on /opportunities/ (done). Counts come from the
  build: `data/site/counts.json` (corrected: the brief named `data/stats.json`, which does not exist).
- **Search** ranks guides and syntheses above directories of businesses and organisations.

## 4. Lenses
Built (6 December 2026): two system lenses in Understand, the cooling trap (/understand/cooling-trap/) and food, seeds and
cold chains (/understand/food-and-agriculture/); intelligence and defence (/heat-and-security/, Understand); and three
lenses on money in the Fund section, /fund/public-finance/, /fund/banks-regulators/ and /fund/private-capital/, each read
from its own checked batch. The Understand menu is Systems and consequences, Vicious cycles and break points, and the three
Understand lenses; Understand's hub carries one grid of all six at /understand/#lenses, so each lens has one home and no
copy. Not yet built: "Continuity of essential services" (/a-city-under-strain/ is the nearest page). It needs its own
research batch and source check before it is a page or a menu item.

## 5. Open and accessible
- Static first; text and data CC BY 4.0, code MIT. A major dataset or reading has JSON or CSV downloads, an `index.md`
  twin and a section in llms-full.txt.
- **Partner API and MCP server (corrected):** prepared in `workers/api/` with ten read-only tools, **not yet live**.
  No page says it is live, or that others run on it, until `data/site/api.json` has `live: true` with a confirmed date.
- **Accessibility (corrected):** WCAG 2.2 AA, the site's existing target (2.1 in the brief): keyboard access, polite live
  regions for filter results, AA contrast, skip links, 24px tap targets, and a table or text twin for every map or chart.
- JSON files a page loads stay small (the brief's aim is under 100 KB per slice); larger downloads are offered, not loaded.
