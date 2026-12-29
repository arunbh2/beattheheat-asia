# Common Shade

**Protection from extreme heat, built together.**

Common Shade is an open evidence platform on extreme heat: how it affects the systems people rely on, who it reaches first, and what helps. It is free and non-commercial. The evidence gathered so far comes mainly from South and Southeast Asia, and it grows place by place, source by source. Read it at **[commonshade.asia](https://commonshade.asia/)**.

## What Common Shade does

Heat rarely stays in one place. A hot week can strain power, water, clinics, crops, wages and homes at the same time, and each strain can feed the next. Common Shade traces those connections and sets beside each one what is known to protect people, where the evidence is thin, who holds the decision and who could pay.

The name refers to shade that people share. The site describes what helps and where the gaps are. It does not rank countries, cities or organisations, and it does not give medical, legal, financial or investment advice.

## Who it serves

City and district officials, health workers, unions and worker groups, community organisations, funders, researchers, journalists and students. Many read on low-cost phones and slow connections, so pages are plain HTML that still show their content without JavaScript.

## Core platform capabilities

- **Understand:** an interactive systems map of consequences, vicious cycles and the points where a cycle can be broken, with city and country pages and readings of major reports.
- **Act:** a solutions library with conditions, limits and side effects, guides for workplaces and homes, planning workbooks, printable checks and field-visit tools.
- **Fund:** how protection is paid for, heat insurance, public and private finance, and open calls and jobs with the date each was checked.
- **Evidence:** an evidence map of studies, a shared vocabulary for heat, dated records of commitments, a monthly briefing and a public list of corrections.

What a reader types into a tool stays in their own browser.

## Evidence and research standards

- Every claim rests on a source that was opened and found to contain the words the claim depends on. A page that merely loads is not evidence.
- What was observed, modelled, planned and announced are kept apart, and so are money promised and money spent.
- Missing evidence is written as "not found" or "not assessed", never as zero or as failure.
- Illustrative examples are labelled as illustrative.
- Software helps to prepare drafts, and a maintainer authorises each release. That is not an independent review; where a collection has had none, its page says so.

The [approach](https://commonshade.asia/approach/) page explains the method. The records behind it are here: checked sources in `data/inbox/`, and research protocols, screening decisions and items left out in `research/`.

## Open data, licensing and citation

Text, data, films and illustrations are under [CC BY 4.0](LICENSE). Code is under the [MIT licence](LICENSE-CODE). Linked sources, quotations, and the names and logos of other organisations keep their own terms, and some datasets carry their own licence, named beside them.

- [Cite and reuse](https://commonshade.asia/cite/) gives a ready citation. Please also cite the original source of any figure.
- [Sources and references](https://commonshade.asia/sources/) lists what the site draws on.
- Published editions of the heat vocabulary stay available with their checksums, and identifiers are never reused or renumbered.

## Public API and MCP access

The site's open files need no key: [llms.txt](https://commonshade.asia/llms.txt), [llms-full.txt](https://commonshade.asia/llms-full.txt) and the JSON and CSV files listed on [For AI agents](https://commonshade.asia/for-ai/).

A read-only REST API and MCP server is in `workers/api/`. The same page says whether it is live and gives its address once it has been tested in use.

## Working on the code

Pages are generated: edit the source in `data/` or `tools/`, never the built HTML. Node 22 or later is needed.

```sh
npm install
npm run build        # writes every page
npm run check:fast   # the checks that also run on GitHub
npm run check        # adds the browser checks
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers making a change, and [docs/](docs/README.md) explains how each part is built.

## Contribution and corrections

- **Found an error?** Use the [corrections](https://commonshade.asia/corrections/) page. What was changed, and why, is listed there.
- **Have a source, a practice or a translation to offer?** Start at [Join](https://commonshade.asia/join/).
- **Found a security problem?** Follow [SECURITY.md](SECURITY.md).

Common Shade was first published as BeatTheHeat.Asia. It is independent of the Beat the Heat initiative of UNEP's Cool Coalition.
