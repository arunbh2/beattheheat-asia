# Living Knowledge, Wave 3: Southeast Asia in depth (November 2026)

The third wave of `briefs/living-knowledge-100x-prompt.md` (section 4, Wave 3). 17 practices from 18 sources across Indonesia, the Philippines, Thailand, Viet Nam, Malaysia, Singapore, Cambodia and Lao PDR. Batch `2026-11-lk-wave3-southeast-asia`; nothing is public until `verify-sources.yml` finds every term.

## How it was searched
- `search.js` (Europe PMC, open access, full-text queries by country): too broad to screen; kept as a log.
- `lookup.js` (Europe PMC title-and-abstract): the useful health, work and settlement studies.
- `openalex.js` (OpenAlex, open access): vernacular architecture, schools and kampung studies that Europe PMC does not index.
- `fetch.js`: which hosts serve full text here; `read.js`: sentences from Europe PMC full text.
- `check-terms.js`: a dry run of the checker (same `pdftotext` reading and user agent as `tools/verify-inbox.js`); every staged term was found.
- `dedupe.js`: no wave 3 source or practice repeats an earlier one (first edition, Wave 1 India, Wave 2).

## Read and used
| Source | Country | Practice |
|---|---|---|
| PMC8609203 (Makassar informal settlements) | Indonesia | makassar-fans-nights |
| PMC12876849 (Yogyakarta adolescents) | Indonesia | yogya-water-cover |
| Tesa Arsitektur 2019 (Bugis houses, PDF) | Indonesia | bugis-raised-houses |
| IOP J. Phys. Conf. Ser. 953 012238 (joglo roof, PDF) | Indonesia | joglo-roof-openings |
| JICE 2026 (East Sumba construction, PDF) | Indonesia | sumba-site-pace |
| TU Delft thesis 2019 (bahay kubo, PDF) | Philippines | bahay-kubo-strategies |
| IJASE 2025 (Isabela State University, PDF) | Philippines | isabela-campus |
| PMC12018072 and PMC13272210 (Nakhon Sawan sugarcane) | Thailand | sugarcane-shade-layers |
| PMC13582530 (Tak Province, migrants from Myanmar) | Thailand | tak-night-work |
| IJCUA 2021 (Hoi An, PDF) | Viet Nam | hoian-alleys-houses |
| PMC11636927 (central Viet Nam weather information) | Viet Nam | central-vn-heat-info |
| AIJ J. Technol. Des. 2013 (Pontian Malay houses, PDF) | Malaysia | malay-raised-houses |
| PMC13156233 (Segamat school mapping) | Malaysia | segamat-school-mapping |
| PMC7663197 (health workers in PPE, Singapore and India) | Singapore | sg-rest-ice-ppe |
| PMC12023358 (Phnom Penh garment workers) | Cambodia | phnompenh-garment-relief |
| Atlantis Press 2025 (Cambodian houses, PDF) | Cambodia | khmer-eaves-roofs |
| Souphanouvong Univ. J. 2026 (Tai Dam houses, PDF) | Lao PDR | taidam-thatch-houses |

## Read and not used
- PMC11251149 (Klang Valley indoor heat vulnerability): risk factors, no practice.
- PMC12087182 and the ETH older-adults study (Singapore outdoor comfort and cognition): no practice.
- PMC9408380 (three cities, including Navotas): heat barely mentioned for the Philippine city.
- IOP 1587 012014 (Philippine classroom wind catchers): an engineering design adapted from Persian wind catchers, not a local practice.
- IOP 1199 012038 (Phnom Penh houses, comfort survey): kept as a lead; the Cambodian house survey covers the forms.
- PMC12065142 (Thai delivery riders), PMC7544155 (Thai salt farms), PMC7503547 and PMC9539147 (sugarcane): overlap with the two sugarcane studies used, or no practice detail.

## Hosts that could not be read here
- Cloudflare challenge: scholarhub.ui.ac.id (the Kesmas study of Philippine schoolchildren in a heat wave), nottingham-repository.worktribe.com (two Myanmar vernacular housing papers).
- 403: mdpi.com, e3s-conferences.org, matec-conferences.org, doaj.org, tandfonline.com, researchgate.net, preventionweb.net, ifrc.org, nccs.gov.sg; weather.gov.sg (WAF).
- No answer: ejournal.undip.ac.id, repositori.usu.ac.id, eprints.utm.my.
- 404 or moved: NEA and MOM heat stress pages (Singapore), the Jakarta kampung outdoor comfort PDF on talenta.usu.ac.id.
- Two OJS journals (ijase.org, ijcua.com) serve a JavaScript challenge to unusual user agents but the PDF to the checker's own browser-like agent.

## Gaps
- Brief targets not reached: Singapore's HDB, five-foot ways and the NEA advisories (hosts blocked); Toraja and Minangkabau houses, Surabaya kampungs; bahay na bato and Manila settlements; ruean Thai and Bangkok canal communities; Viet Nam tube houses and Mekong stilt houses; Malacca shophouse courtyards; Myanmar (papers on a blocked host); Timor-Leste (nothing reachable on heat).
- Local-language searches (Bahasa Indonesia, Malay, Filipino, Thai, Vietnamese, Khmer, Burmese) not started; several Indonesian theses and journals found by OpenAlex are in Indonesian and could be read next.
- Two conditions named in one place only, carried as `emerging` on tak-night-work: safety when working at night, and legal status to change work or seek support.
