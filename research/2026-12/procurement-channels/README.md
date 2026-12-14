# Public procurement channels for heat work (December 2026)

Step 1 of reaching organisations whose heat work never appears on a careers page: test whether public procurement portals in India and Bangladesh, and the regional banks and UN buyers that tender there, can be read from GitHub's runners without an account. The weekly harvest admits a channel only when it is "a public feed or API offered for reuse; nothing behind a login, CAPTCHA or paywall" (`data/funding/registry.json`).

## Files

- `channels.json`: the 29 candidate channels.
- `probe.js`: the reachability test (robots.txt first, then each channel; writes nothing). Run it from the Actions tab: "Weekly funding harvest" with `channels: true`.
- `probe2.js`, `probe3.js`, `probe4.js`: the closer looks at Bangladesh e-GP and AIIB described below, kept as the record of how each finding was made.

## Outcome (runs of 13 and 14 December 2026)

No channel passed, so the registry is unchanged.

| Channel | What the runners saw | Reading |
| --- | --- | --- |
| India: CPPP, GeM, GePNIC state portals (Maharashtra, Delhi, Tamil Nadu, West Bengal, Odisha, Rajasthan, Uttar Pradesh), Gujarat nProcure, Telangana, Karnataka KPPP, NDMA | Connection reset, refused, timed out or server error 500 on every portal | Not reachable from GitHub's runners (likely limited to Indian addresses). A route from inside India, or data.gov.in (needs a key), is the owner's decision. |
| India: IMD tenders | 404 | Address moved; not pursued while the other portals are unreachable. |
| Bangladesh: e-GP (eprocure.gov.bd) | Pages load; the CAPTCHA is on the login form only; the public tender list loads through the site's own `TenderDetailsServlet` call | Readable, but an internal page call, not a feed offered for reuse. The page advertises RSS (`RSS/RSS_eGP.xml`, `DailyTender.xml`, `WeeklyTender.xml`), and every one returned 404. |
| Bangladesh: BPPA | CAPTCHA marker | Not used. |
| Bangladesh: data.gov.bd e-GP dataset | A 2018 pointer to the e-GP search | No data of its own. |
| Bangladesh: DDM, DNCC, DSCC | TLS certificate chain does not verify | Not used (TLS checks are never switched off). |
| ADB tenders | 403 | Refused; the ADB tenders feed is already in the registry's `removed` list. |
| UNDP procurement notices | robots.txt disallows | Not used. |
| UNGM | Search needs a session token | Not used; tokens and session protections are not worked around. |
| AIIB project procurement | The page loads its list from a data file (`ppo-data-all.js`, notices for India and Bangladesh among them); robots.txt does not disallow it | Readable, but a page's own data file, not a feed offered for reuse. The owner's decision. |

## Decisions for the owner

1. AIIB's procurement data file and the e-GP public tender list: readable without an account, but not offered for reuse. Admit them as discovery-only channels, or leave them out.
2. Indian portals: unreachable from GitHub's runners. A manual monthly read, a request to the portal teams for a feed, or no channel.
