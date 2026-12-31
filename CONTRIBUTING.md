# Contributing

Corrections and suggestions are welcome from anyone, and need no knowledge of code: use the [corrections](https://commonshade.asia/corrections/) or [join](https://commonshade.asia/join/) page.

## Changing the site

1. Read [CLAUDE.md](CLAUDE.md). It is the short list of rules every change follows, whoever makes it. [docs/](docs/README.md) explains each part of the site.
2. Edit the source: data in `data/`, builders and shared words in `tools/`, or a page's own script. Generated HTML is overwritten by the next build.
3. Run `npm run build`, then `git add -A`, then `npm run check`. A failing check names the file and what to fix.
4. Open a pull request that says what changed and which sources a new claim rests on.

## Adding a claim

A claim is published only after `verify-sources.yml` has opened its source and found the words it depends on. [docs/maintaining/evidence.md](docs/maintaining/evidence.md) describes the steps. Please do not copy whole articles or restricted documents into this repository: a link, a short quotation and its licence are enough.

## What stays out of this repository

Everything here is public, and so is its history. Please keep out:

- keys, passwords, tokens and account details
- people's names, addresses, phone numbers and email addresses
- working notes, prompts, plans and progress reports for a piece of work
- anything shared with you in confidence

A Git-ignored folder, or a folder the website does not serve, is not a private place to keep these.
