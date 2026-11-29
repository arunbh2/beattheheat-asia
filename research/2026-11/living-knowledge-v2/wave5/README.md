# Living Knowledge Wave 5: domains the first edition could not fill (November 2026)

Wave 5 of `briefs/living-knowledge-100x-prompt.md` runs its own searches by domain (clothing, food, care, work and rest, schools, shared spaces, warning knowledge, agriculture), so architecture papers do not crowd them out. Scope here: South and Southeast Asia only. Southeast Asian practices found in these searches were left to Wave 3, which covers that region in depth; Africa is Wave 4.

Batch: `2026-11-lk-wave5-domains`. Records: `../../living-knowledge/records-wave5.js`, `sources-wave5.js`, `links-wave5.js`. Nothing is public until `verify-sources.yml` finds every term.

## Files

- `search.js`: one Europe PMC query family per domain (heat words in the title, a country in the abstract, open access only), logged to `search-log.json`.
- `lookup.js`: one-off logged Europe PMC searches.
- `read.js`: fetches Europe PMC full text and prints matching sentences (`OUT=` a scratch folder).
- `check-terms.js`: a local dry run of the source check over `sources-wave5.js`. All 6 sources passed with every term found.

## Read and used (6 sources, 6 practices)

| Practice | Source | Domain |
|---|---|---|
| `garment-line-water`: water bottles and lunch breaks on Bangladesh's garment lines | `bd-rmg-factories` (PMC12188113) | Work and rest |
| `kiln-clothing`: saris, churidars and head towels at brick kilns near Chennai | `chennai-kilns` (PMC5854725) | Clothing (estimated clo) |
| `traffic-police-rest`: rest breaks, lassi and buttermilk among Ahmedabad's traffic police | `ahmedabad-traffic-police` (PMC6309351) | Work and rest |
| `satkhira-water-summer`: drinking water and pond bathing in coastal Satkhira | `satkhira-women` (PMC12234526) | Water; care |
| `buffalo-sprinkling`: hosing and sprinkling dairy buffaloes in Punjab, Pakistan | `punjab-buffalo-cooling` (PMC10649221) | Agriculture and livestock |
| `sg-work-rest-cycles`: water parades and work-rest cycles in Singapore's military training | `sg-military-heat` (PMC9858648) | Work and rest (an institutional contrast) |

## Read and left to Wave 3 (already in its working files)

- Thai sugarcane workers' layered shirts (PMC13272210) and Phnom Penh garment workers' heat relief (PMC12023358), Central Viet Nam weather information (PMC11636927): Wave 3 has these sources and practices.
- Thai cane cutters resting under trees or in cane shade, 3.8 L fluid per shift, half saying income was not sufficient (PMC7503547): a second source for Wave 3's sugarcane shade practice, offered to it as extra claims.

## Read and not used

- Buttermilk measured in a climate chamber (PMC5889929, Industrial Health 2018): adds to the existing "Summer foods and drinks" record; offered as a proposed claim, not a new practice.
- Kitchen heat and women's "thermal labor" in Nepal's Madhesh Province (PMC12328437, a perspective): describes a condition, not a practice; offered as a proposed claim for "Cooking early and late".
- Livestock adaptation surveys in Punjab, Pakistan (PMC10272481), Gandaki, Nepal (PMC11799652) and coastal West Bengal (PMC12830859); a review of dairy cattle heat mitigation in Indonesia (PMC10420724): climate adaptation in general, not heat practices described for a place.
- Indoor heat in Klang Valley, Malaysia (PMC11251149), Makassar informal settlements (PMC8609203), pregnant women in Tamil Nadu (PMC13595756), home births in heatwaves in India (PMC12635589), children's heat and learning in South Asia (PMC13132106), school absenteeism in rural Bangladesh (PMC12652679), caregivers' views of infant illness in Bangladesh (PMC12564575): risks and conditions, no practice described.
- Traditional food practices in pregnancy in Eastern Gujarat (PMC12088553) and food in the Indian Sundarbans (PMC13285281): hot and cold food beliefs and daily meals, not tied to heat in the source.
- Out of scope by place: school recess in Arizona (PMC13754130), waste workers in Egypt (PMC11070406).
- Healthcare workers' PPE in India and Singapore (PMC7663197): already a Wave 3 source.

## Gaps

- **Schools and children:** no open-access source found describing school timetables, shaded yards, uniforms or water in a covered place.
- **Shared and sacred spaces:** temple tanks, mosque courtyards and banyan or peepal shade returned nothing usable beyond the Angkor temples study already in the first edition.
- **Warning knowledge:** no source sets local heat indicators beside official warnings.
- **Pregnancy, postpartum, infants, older people, disability, sleep:** sources describe risks, not practices; the Heat in Pregnancy India findings are not yet published.
- **Food:** fermented rice (pakhala, panta bhat), sattu and aam panna appear only in food-science papers without heat context.
- Local-language searches have not started; Shodhganga and Indian journal hosts remain unreachable from this session.

## One finding for the conditions page

Two sources in two places now name clothing expected of women as adding heat (Bangladesh's garment factories and the brick kilns near Chennai). Both entries carry `emerging: "Clothing women are expected to wear that adds heat"`; under the two-places rule this condition is ready to join `CONDITION`, and the check will ask for it once both claims are confirmed.
