# Visit counting

How Common Shade counts visits, what it never counts, and how to read the numbers. The public account is on /privacy/, under "What is counted, and what is not" (`tools/build-privacy.js`); this page is for whoever maintains the site.

## The parts

| File | What it holds |
|---|---|
| `data/site/analytics.json` | the one list: every event, the pages where only the visit counts, the campaign words, the on and off switch |
| `data/core/SITE_ANALYTICS.json` | the names of the two GoatCounter accounts: `goatcounter` (`beattheheat`, every count since the site began, so it keeps its name) and `goatcounter_growth` (`commonshade`, which counts from the release that named it) |
| `tools/visits-core.js` | the script itself: what may leave the browser, and when |
| `tools/build-visits.js` | writes `/visits.js` from the three above |
| `tools/build-nav.js` | puts `/visits.js` on every page it gives a menu to, once, with the page's address in `data-visit-page` and that page's own actions in `data-visit-acts` |
| `tools/check-visits.js`, `tools/check-visits-ui.js` | keep all of this true (rules on every page, then a browser with every request read) |

A new page is counted because it gets the menu; nobody adds anything. A page with no menu (a hand-over to a moved page, a sheet offered as a file) is not counted.

## Two records

| | The first record (`goatcounter`) | The growth record (`goatcounter_growth`) |
|---|---|---|
| Pages | the seven it has always counted | every page |
| Events | those the seven pages already sent, under names that no longer hold a choice | every event listed |
| What it is for | its history, read on without a jump | the baseline for growth |

One script cleans what may be said once, then sends the same few fields to each account the page belongs to. So no page loads a second script, no account hears of the same thing twice, a page outside the seven sends one request, and one of the seven sends two. Both follow every rule on this page. The accounts know nothing of each other; never add their totals together.

**Naming the growth record.** `commonshade` is a second site in GoatCounter under the same login, and [completely separate](https://www.goatcounter.com/help/domains) from the first. Its name (the part before `.goatcounter.com`) is in `goatcounter_growth`. If that is ever emptied, only the seven pages are counted, `/privacy/` says so, and `check-visits.js` prints a note. The build stops if both names are the same. After release, write the first full UTC day in `expanded_coverage_from`.

**GoatCounter's own snippet stays off the pages.** The `count.js` tag its dashboard offers would count every visit a second time and pass on addresses these rules leave out.

**Its settings.** Your site: `commonshade.asia`. Data retention: 0 days, which keeps everything. Public view and visitor counters: off.

## What is sent

One request per page opened and per action to each account that holds it, at GoatCounter's documented [`/count` address](https://www.goatcounter.com/help/pixel). No code from another site runs on any page.

| Field | Value |
|---|---|
| `p` | the page's address as the build wrote it, or an event name from the list |
| `t` | the page's published title, or the event name |
| `r` | the name of the referring site (`https://www.example.org/`), never its page or query. The site's own pages are sent as `https://commonshade.asia/` |
| `q` | `utm_source` and `utm_campaign`, only from the lists below, and only with a page view |
| `s` | screen width |
| `e` | `true` for an event |
| `rnd` | a random number so the answer is not cached |

Nothing is sent when the page is not on the published address over https (a local server, a preview, a saved copy, the earlier address), sits in a frame, is opened by an automated browser, is not visible yet, or when the browser sends Do Not Track or Global Privacy Control, or the reader has turned counting off on /privacy/ (or with `#toggle-goatcounter` at the end of any address: use it once on each device you maintain the site from).

`honour_privacy_signals: false` in the config would count browsers that send those signals. Change the words on /privacy/ in the same pull request.

## Events

`data/site/analytics.json` is the dictionary: name, group and meaning for each. The rules it follows:

- An event is an action, never an answer: `solutions-filter`, not which filter. Names that once held a choice (a city in a plan, a person in the week in the heat) are folded into one name.
- A name that ends in `*` carries a word the site publishes (`file-…` a public file, `watch-…` a film, `brief-…` a cycle or action, `plan-example-…` a worked example, `home-…` a door on the homepage).
- Each name counts once per page opened, so a count reads as "visits in which this happened".
- A name that is not listed is dropped in the browser. `check-visits.js` fails when a script uses one.
- `page_only` pages count the visit and no action, because what is pressed there is about someone's own situation.

To add one: add a record with `name`, `group`, `means`, and either `in`, `on`, `at` (an address, `click`, `change` or `submit`, a selector) or a `window.goatcounter.count({ path, event: true })` call in the page's script. Build, and run the two checks.

GoatCounter does not record which page an event came from, so the name carries the part of the site.

## Campaign links

GoatCounter reads two things from an address: a [source and a campaign name](https://www.goatcounter.com/help/campaigns). It has no field for medium, term or content, and it applies them to page views, not to events.

```
https://commonshade.asia/solutions/?utm_source=whatsapp&utm_campaign=launch-2027-01
```

- `utm_source`: facebook (fb), instagram (ig), linkedin, youtube (yt), whatsapp (wa), newsletter, email, partner, event, outreach, print (qr).
- `utm_campaign`: a theme, or a theme and a month. Themes: launch, signals, state-of-the-field, heat-season, solutions, finance, cities, countries, taxonomy, tools, opportunities, maps, plan, evidence, films, ai.
- Anything else, including `fbclid`, `gclid`, `utm_medium` and an unlisted word, is left out before sending.

| Where the visit came from | How it shows |
|---|---|
| Facebook, Instagram, LinkedIn, YouTube, with a tagged link | the source word, and the campaign |
| the same, without a tag | the site's name when the app passes one; often nothing |
| WhatsApp, email, a QR code | only with a tagged link: these pass no referrer in most cases |
| Search (Google, Bing and others) | the referrer; needs no tag. The words searched for are never available |
| A partner's website | the referrer, by name; a tagged link shows as `partner` |

A tagged source takes the place of the referrer for that visit. A new source or theme is added to the config first, or it is not counted.

## Reading the numbers

**Baseline.** The growth record starts at zero; `expanded_coverage_from` holds its first full UTC day. Growth is read there, from whole weeks and whole months after that day. The first record holds seven pages (`/`, `/story/`, `/plan/`, `/finance/`, `/practical/`, `/together/`, `/a-week-in-the-heat/`): use it to compare those pages with their own past, and expect them to read a little lower from the release, because browsers that ask not to be tracked are no longer counted. The growth record's larger totals are wider coverage, not growth over the first.

**Weekly (ten minutes).** Same seven days against the seven before:

| Question | Measure |
|---|---|
| Discovery: are people finding the site? | visits in total; visits from search, from each tagged source, from other sites by name |
| Engagement: which parts are read? | visits by family (`/cities/`, `/solutions/`, `/evidence/`, `/fund/`, `/signals/` and so on); `*-filter`, `*-detail`, `map-topic` |
| Practical use: does it help someone do something? | `*-to-plan`, `plan-print`, `plan-save`, `plan-copy`, `national-plan-file`, `finance-lab-file`, `field-check-print`, `heat-tools-shortlist_export` |

**Monthly (half an hour).** The same, and:

| Question | Measure |
|---|---|
| Knowledge adoption: is the evidence taken further? | `file-*`, `evidence-map-file`, `taxonomy-profile-file`, `cite-copy`, `source-open`, `share-*`, `ai-*` |
| Institutional interest | visits to `/cite/`, `/for-ai/`, `/fund/`, `/heat-network/`, `/opportunities/`; referrers that are public bodies, universities or funders; `funding-*` and `opportunities-*` |
| Machine use | requests to the partner API and MCP server, read from Cloudflare's own totals and kept in a separate column |

Useful ratios, each within one family and one period: actions per 100 visits (`solutions-shortlist` over visits to `/solutions/`), and practical use per 100 visits to the site. Below about 100 visits in a period, give the numbers and no percentages.

**What the numbers cannot say.** A visit is not a person: GoatCounter joins repeat opens of a page for about eight hours and knows nobody after that. Blockers, privacy signals and closed pages mean the true figure is higher. An event is a press, not a result: a printed plan is not an adopted one. Referrers name a site, not an institution's intent. Nothing here is evidence that heat harm fell.

**API and MCP.** Cloudflare counts requests to `api.commonshade.asia` in the Worker's own metrics, with no code in the Worker and nothing about the question asked. Those totals do not separate REST from MCP. They are not visits and are never added to them.

## Turning it off, and going back

- Stop all counting at once: set `"enabled": false` in `data/site/analytics.json`, build, check and release. Pages then send nothing, and each account keeps its history.
- Stop only the growth record: empty `goatcounter_growth` and release. The first record goes on unchanged.
- Undo the whole change: revert its merge commit on a branch, build, check and release. No page address, saved work or data file depends on it.
- Neither account needs a change in any case. Export them from their settings first if you want a copy.
