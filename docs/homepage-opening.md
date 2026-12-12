# The homepage opening and the shared header

## December 2026: the homepage as a front door (the owner's approval, 12 December 2026)

The five-act story, which was the homepage, moved whole to `/story/` (`story/index.html`, its opening, acts, films and map unchanged). Old addresses keep working: an inline script on the new homepage sends any `/#…` that is not one of its own bands to `/story/#…`, and links across the site point at `/story/#…`. The rules below about the opening now apply to the story's opening.

The homepage (`/`) is built by `tools/build-home.js` from `tools/home-text.js`, with `home.css`. It answers three questions within seconds (authority, relevance, utility) in six bands:

1. **Extreme heat in Asia**: the title (retitled from "wicked"; the story keeps that word one tap away), search, and the map itself, captured at rest from the interactive map by `tools/home-map/render.js` into `tools/home-map/map.svg` and inlined, every dot a link into `/story/`. The page loads no `data.js` or `script.js`.
2. **The scale of Common Shade**: the collections and their counts, the same list as the exit card (`tools/collections.js`).
3. **Explore heat by sector**: the six lenses (`LENSES`), each with the wedge of the map it sits closest to (an editorial reading, drawn, not stated).
4. **What can you do with it?**: Plan, Fund, Brief.
5. **How far does the evidence go?**: the evidence map's studies by kind and the word-for-word source check, as charts with conclusion titles, sources and downloads; kinds of evidence are told apart by tints of ink, never ranked by colour.
6. **Spend a day in the heat**: the eight hours, each opening its film in the story, then the whole story.

Every number is read from data at build time. Presses on the homepage's doors are counted by GoatCounter under `home-…` names (`/privacy/` says so). `tools/check-home.js` fails when the map snapshot no longer matches the map's data (rerun the render script), a link has no page, or old addresses stop forwarding. The map's look is the brand: the same wedges, colours and dots everywhere it appears.

## November 2026: the opening (now the story's opening)

The owner's request, November 2026. Moved here from CLAUDE.md word for word; CLAUDE.md keeps a short pointer. The styles are the last two blocks of `styles.css`, and the header fitting is in `tools/site-nav.js`.

the homepage opening uses five colours only (`--ink`, `--canvas`, `--orange`, `--grey-500`, `--line`; secondary text on ink is canvas at 78%), the spacing scale `--s-1` to `--s-8` (4 to 64px) and the house type roles, with no gradients, glows or grain (the last block of styles.css). Its order puts the title, what "wicked" means, the promise and the two ways in on the first phone screen. In the header Signals is green (the owner's choice), the map is an ink outline and Start here is filled orange; the header fits itself to the space it has (`csn--f1` to `csn--f9` in `tools/site-nav.js`): a small script steps controls to icons and then into the menu sheet, in a fixed order, until the brand and the controls share one row, and the bar wraps to a second row rather than overlapping. The brand, Start here and Menu are never hidden; the brand box never shrinks below its words. Em-based media queries set the first-paint guess before the script runs; without JavaScript the header shows the section links (wrapping onto their own row on narrow screens). Below the opening, the display face is kept for the head of each story (`h2.story__h`) and the epilogue; folded-row, panel and text-version heads are Hanken bold 22, headings inside a section Hanken bold 18 in sentence case, and figures in the display face stay. Every homepage band is canvas except the opening, the role door and "happening today" (ink); each act opens with a 1px `--line-strong` rule and 64px of space, other bands with a hairline; stories have 48px of padding on phones and 64px wider (the second block from the end of styles.css).
