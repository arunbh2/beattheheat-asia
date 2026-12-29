# CLAUDE.md: working on Common Shade

Common Shade is a free, open, non-commercial evidence platform on extreme heat. Its evidence so far comes mainly from South and Southeast Asia; that describes the evidence, never a limit on the platform (`docs/platform-scope.md`). Readers are city officials, health workers, unions, community organisations, funders and researchers, many of them on low-end Android phones and slow networks. This file holds the rules every change follows. How each part is built is in `docs/` (start at `docs/README.md`): read the page for the part you are changing before you change it.

## The first rule
Every decision elevates the reader's experience (UX), the maintainer's experience (DX) and the AI agent's experience (AX) at once, without breaking anything. A change that helps one at the cost of another is not finished: for example, a feature that adds weight to the homepage for a page most readers never open, a check whose failure does not say what to fix, or page text that differs from what llms-full.txt says. Test what already works before shipping.

## What the site is, and is not
- Heat is read as a failure of continuity: cooling, power, water, clinics, livelihoods, food and public finance can fail together in one hot spell. Institutional views (treasuries, regulators, investors) sit beside lived reality (informal workers, tin-roof homes, hot nights, unpaid care, disability).
- It is not a weather-warning service, an advocacy blog or a single-sector library. It gives no medical, legal, financial or investment advice.
- Four hubs, the same in the menu, breadcrumbs and footer: Understand, Act, Fund, Evidence. One home per subject; add to an existing page before making a new one.
- In prose the site is always "Common Shade". "Beat the Heat" is also the name of a UNEP Cool Coalition initiative, and the site is independent of it.
- Counts are calculated from data at build time. Never type a count into a page.

## Hard rules
1. **Zero budget.** GitHub Pages only: no paid APIs, servers, databases or accounts. The one exception is the read-only partner API in `workers/api/` (free plan, its own pinned packages).
2. **No new dependencies without asking.** Pages are plain HTML, CSS and vanilla JS. The Node scripts in `tools/` generate the pages, and the output is committed. Ask before adding any library to pages or tools.
3. **Privacy first.** Visitor input stays in the browser (localStorage or the URL). Fonts are served from the site itself (`/fonts/`: WOFF2 files and `fonts.css` for Anton, Hanken Grotesk and Newsreader, `noto.css` for the Arabic, Sinhala and Thai titles on /how-heat-is-reported/, each family's OFL licence beside them); no page loads a font service. Already in use, and nothing else without asking:
   - GoatCounter, cookieless analytics, only through the site's own `/visits.js` (`data/site/analytics.json` lists every event; `docs/analytics.md`)
   - Open-Meteo and data.gov.sg (live heat)
   - Europe PMC (recent papers on /news/, a fixed search in `news.js`)
   - Microsoft Forms (the join form embed on /join/)
   Change `/privacy/` (`tools/build-privacy.js`) in the same pull request as any change to these.
4. **Every claim needs a checked source.** Never invent statistics, studies, URLs or quotes. Label illustrative numbers "illustrative". Links are verified on GitHub with `verify-urls.yml` or `verify-sources.yml` (Europe PMC for publisher pages that block bots). A research batch stages its sources in `data/inbox/<batch>/`, runs `verify-sources.yml` with `month: <batch>`, and lets a claim reach a page only when every term it rests on was found; a page that only opened is not evidence.
5. **Humble, diplomatic voice.** The aim is awareness, blind spots and solutions, never blame.
   - In the site's own voice: no "should" or "must", no em dashes (use "-"), and no words that suggest wrongdoing, even when denied. `tools/check-voice.js` enforces this.
   - Editorial neutrality on everything compiled (pages, meta and JSON-LD, llms files, open JSON, the API bundle): no blame words (failed, ignores, neglect), no advocacy in the site's voice ("needs to", "the only answer"), no loaded framing (merely, battle), and an evaluative claim (proven, the main cause) says whose finding it is. A gap is a structural constraint, never neglect; an action without a documented side effect says so and points to its solutions' limits. `npm run lint:editorial` (`scripts/editorial-lint.mjs`, in check-all and on GitHub) enforces it; a verbatim title, quote or URL goes in `scripts/editorial-allowlist.json` with its reason, never site prose. `git config core.hooksPath .githooks` runs it before each commit. A field the sources read do not cover says "Not documented in the sources read." (`tools/gap-words.js`, shared by the solution and funding programme cards), and `tools/check-card-fields.js` fails when a card hides or blanks a field its record holds, such as a record stored in a shape the card builder cannot read.
   - Name no individuals or journalists. Use drawn, faceless figures only.
   - Never rank or score countries, cities, governments, organisations, languages or tools.
   - Be ready to say sorry and correct (/corrections/).
6. **Keep data and existing content as they are** unless asked. Never delete content without asking.
7. **Accessibility and speed.** Semantic HTML, keyboard access, AA contrast, tap targets of at least 24px, no sideways scroll at 390px, and fast on 3G.
8. **Funders.** Every funder stays in the funder records. Evidence briefs do not promote or single out a funder.

## Where things are
- `data/`: the content. `data/core/` is the systems map, `data/site/` the site's words and settings, `data/inbox/` staged sources with their checks. `tools/build-data.js` writes `data.js`; never edit `data.js`.
- `data/site/origin.json`: the site's address and the namespace of published ids (`docs/site-origin.md`). Ids never move.
- `tools/`: a builder per section (`tools/build-static.js` runs them all), the shared words (`tools/*-text.js`, used by the page and by llms-full.txt), and the checks (`tools/checks.js`).
- Page folders hold a generated `index.html` and, where there is one, the page's own script.
- `research/`: search logs, screening, claims and what was left out, kept so that a finding can be traced. Published as files, never presented as pages.
- `workers/api/`: the read-only REST API and MCP server.
- The interactive systems map is protected (`/story/`, `#map-stage`): `tools/check-story.js` fails when an added rule or script could reach it.
- Published taxonomy editions, manifests, checksums and State of the field editions are never regenerated or rewritten.

## Every change
1. Edit the source (data, builder or page script), never only the generated HTML.
2. Build with `node tools/build-static.js`.
3. Run the checks: `git add -A`, then `node tools/check-all.js` (or `npm run check`). It runs every check in `tools/checks.js` in order and prints one summary; `--list` shows what each guards, `--fast` leaves out the slow browser checks (a partial run, never a full pass) and `--only name,name` runs a few. It starts the local server on port 8765 for the contrast and target checks when nothing answers there. It never stages files: the site check reads tracked pages only, so it reports "incomplete" while pages are untracked (`--stage` stages them for you). A deliberate change in page weight is recorded by hand with `node tools/check-weight.js --update`. A new `tools/check-*.js` goes into `tools/checks.js`, or into its EXCLUDED list with a reason, or check-all fails. On GitHub, `check-data.yml` runs the same list with `--fast` on every push and pull request, with no path filter (Node 22; the workflows pin actions/checkout and actions/setup-node by commit SHA, with the version in a comment), so the slow browser checks stay a local step.
4. The cache version `?v=N` moves by itself: the build's last step (`tools/asset-version.js`) fingerprints every stylesheet, script and data file pages load with `?v=N` (the number blanked out), and when one has changed it raises N by one in every served file (`?v=`, `data-v=""`, `v=""`, `"v":""`), records it in `data/site/asset-version.json` and builds once more. Never change N by hand. `node tools/asset-version.js --status` says what changed; `tools/check-asset-version.js` fails when a stylesheet or script changed without a new N (a data file a workflow rewrote between builds is a note).
5. Commit with a clear message, push to a working branch, open a pull request, and merge once the checks pass. Never force-push. Never run git stash or pull while a film render is writing files. Do not push while a workflow that commits its results back is running (`verify-sources.yml`, `verify-urls.yml`, `open-data-probe.yml`, `city-districts.yml`, `city-history.yml`, `date-sources.yml`, `heat-news.yml`, `evidence-weekly.yml`, `open-data.yml`, `heat-pulse.yml`, `water-pulse.yml`): its push fails if the branch has moved. Wait for its commit, then fast-forward.

## Conventions that apply everywhere
- When the documentation and existing code disagree, follow the code's conventions, and in your final reply, list all the inconsistencies you found.
- IDs are stable and never renumbered. Each source has a label or title and a url.
- Where a page and `llms-full.txt` say the same thing, one text module holds the words for both.
- Drafts, records and proposals may be prepared with AI; a person approves before anything is published, and no AI pass stands in for a human reviewer or second coder. Never fill in an approval, a review or a decision that nobody gave.
- Pages speak about the evidence, never about how they were made: no AI assistance, research batches, GitHub, file paths or maintenance steps in a page's own words.
- Page scripts are IIFEs with "use strict". With no JavaScript, the page still shows its content. Every data widget handles loading, no network, error and empty states.
- The site's own classes, colour tokens and type decide the look. `docs/design-system.md` and `docs/maintaining/conventions.md` hold the scales, and the checks keep them.
- Add a check for any calculation or import. Keep each change to what was asked, and prefer targeted edits to rewrites.

## What stays out of this repository
The repository and its history are public. Prompts, briefs, plans, progress reports, account or hosting set-up notes, credentials, personal contact details and anything shared in confidence stay outside it. A Git-ignored folder or a Pages exclusion is not private storage. `tools/check-repo-hygiene.js` fails when one of these comes back.

## Recurring work
- `/monthly-heat-update [YYYY-MM]` researches, verifies and publishes a month across the site.
- `/ingest-study <file.pdf>` reads a study into pages that already exist.
- Scheduled jobs open review pull requests. They never approve or merge anything.
- Read only the files a task needs. Write one script to process many files. End by listing the files changed and the checks run.
