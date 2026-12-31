# The site's address

One file says where Common Shade lives: `data/site/origin.json`. Everything that writes or checks an address reads it through `tools/site-origin.js`.

| Setting | What it is | Changes when the site moves |
|---|---|---|
| `canonical` | where pages live: canonical links, sitemap, robots.txt, feed links, share links, citations, open files, `CNAME` | yes |
| `api` | where the partner API answers (`data/site/api.json` says whether it is live) | set separately |
| `identifiers` | the namespace of ids already published: heat taxonomy terms, statements and schema, feed entry ids, calendar UIDs, the dataset's `@id` | never |
| `contact` | the address given to services that ask automated readers for one | only when a mailbox exists |
| `own` | every domain that is the site itself, so a page is never cited to itself | when a domain is added |

## Why ids do not move

An id is a name, not a link. A taxonomy term downloaded in December 2026 is `https://beattheheat.asia/evidence/heat-taxonomy/concept/CS-C-000112/` in every published edition, with checksums. Writing the same term under a second address would make two names for one thing, so newer files would no longer join with older ones. Feed readers and calendars use ids to tell a new entry from one already seen; new ids would show every old entry as new. After the move the earlier address redirects, path by path, so each id still opens its page.

## How a move works

1. Set `canonical` to the new address.
2. Run `node tools/build-static.js`. It first runs `tools/site-address.js`, which brings the files kept by hand (page shells, page scripts, `CNAME`, `robots.txt`, the API's notes) into line, then writes every page.
3. Run `node tools/check-site-origin.js --list`. It fails on any mention of the earlier address that is not one of the kinds it explains, and lists how many of each kind remain.
4. Run every check, then release.

Moving back is the same with the earlier address. No page address (path) changes in either direction.

## What stays with the earlier address on purpose

Published taxonomy editions and their checksums; ids, as above; the line that says the site was first published as BeatTheHeat.Asia; research batches, source checks and other records of past work; films and images already made; the repository's name; the analytics account name, so visit counts stay continuous.

## What a move cannot carry by itself

Saved plans, shortlists and assessments live in the reader's own browser, under the address they were saved at. A browser never shows one site's storage to another. Three parts carry it across, and nothing is ever sent anywhere:

- `/my/#backup` makes one file of every Common Shade store in that browser and restores it elsewhere. Nothing already there is overwritten unless the reader ticks it, and a restore can be undone. The rules and the list of stores are `my/backup-core.js`; `tools/check-backup.js` fails when a page starts using a store the list does not name.
- Before the move, `/my/` says to make a backup, and every page's footer links to it; after the move the same footer link leads to the restore.
- After the move, the earlier address keeps one page, `/saved-work/` (`tools/saved-work-page.js`), served by the API's Worker, so a reader who came late can still download what is there. The redirect rule therefore leaves out paths that start with `/saved-work` at the earlier address itself, because redirect rules run before Workers; `www.` redirects in full, since the page answers only without it.
