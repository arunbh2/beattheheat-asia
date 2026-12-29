# The live temperature ticker

One line above the header on every page. `tools/build-ticker.js` writes `/ticker.js`; the rules it runs are in `tools/ticker-core.js`, copied in as they stand. `/story/` mounts the same ticker from `script.js` with its own links. There is no second copy. The page file is written without its comments and spare spaces; read the builder, not `/ticker.js`. The strip's styles live in `styles.css`; `tools/build-nav.js` puts a copy inline only on pages that do not load that stylesheet.

## What it shows
- **Order.** Cities by modelled air temperature now, highest first, compared before rounding. Equal values go by name, then id. Feels-like is shown beside it on wider screens and never changes the order; the coloured dot follows the air temperature too.
- **"Hottest among tracked cities"** (on phones "Hottest tracked") stands before the first three cities, never after one: the strip moves, so a label after a city reads as a heading for the next. It appears only when at least half the tracked cities have a usable reading.
- **Coverage.** "All 25 tracked cities reporting" or "18 of 25", counted from the readings in use.
- **About these readings** (the "i" button, in its own file `/ticker-about.js`, loaded only when a reader opens it): coverage, the time the model's values stand for, the time they were fetched, what each figure means, limits and source.

## Where the numbers come from
1. One request to Open-Meteo for every city in `LIVE_CITIES` (`data.js`). Its `current` values are modelled in 15-minute steps, not measured at a station. `parse()` matches each place in the answer to its city and leaves out an error, an empty value, another unit or a point more than a degree away.
2. The answer is kept in the browser for 30 minutes (`bth-live-v1`), with each city's own model time and UTC offset. Other parts of the site read the same key, so its shape stays as it is.
3. `readings()` picks what may be shown: a real number, and a model time no more than an hour old. An hour matches the wet-bulb wall: with a 15-minute step and a 30-minute hold, an older value means the refreshes have failed.
4. `rank()` orders that list. `paint()` draws the order, the figures and the count from it, all at once. The homepage's city snapshot asks `CSTicker.now(id)`, so it shows the same reading.
   Everything else that says "now" keeps the same hour. `/story/` (cards, city view, opening line) asks `CSTicker.fresh(reading)`; the note on city links asks `CSTicker.now(id)`; a city page (`city-heat/city-heat.js`) and the atlas make their own request, so each carries the rule itself. All of them look again once a minute, so a page left open drops a reading when it expires.
5. Once a minute, and when the reader returns to the page, expired readings go and a new request is made if it is due. After a "too many requests" answer or five failures it waits ten minutes. With nothing usable the line says "Live readings unavailable just now."

Open-Meteo's free service has limits by address (about 10,000 calls a day). Readers behind one shared address share that limit.

## Adding a city
Add it to `LIVE_CITIES` and build. The count and the order follow.

## Checks
`tools/check-ticker.js` tests the rules; `tools/check-ticker-ui.js` tests the drawn strip in a browser with a set clock. Both compare with an order worked out separately from the raw values, and the second shows that a ticker made wrong on purpose is caught.
