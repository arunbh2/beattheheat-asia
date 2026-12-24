# Evidence reconciliation: an operator's guide

When a source behind the site changes, which sentences need another look, and who decides? `tools/reconcile/` answers that from the records already in this repository. It reads, compares and traces by script. It never decides, never edits a page by itself and never publishes. It needs no Claude session, key or paid service.

## The weekly rhythm

`.github/workflows/evidence-reconcile.yml` runs every Thursday at 02:41 UTC. It:

1. asks Crossref about every staged DOI: corrected, retracted, or under an expression of concern?
2. re-reads the sources that are due and compares the sentence each line rests on, word for word
3. every four weeks, asks OpenAlex for new work on heat that cites a study the pages show
4. lists one institution's catalogue and notes addresses it did not hold before

Its position is kept on the branch `reconcile-state`. When something is new, one pull request opens or is updated with `data/reconcile/packet.md`. When nothing is new, there is no pull request; the run's summary says so. The study harvest (`evidence-weekly.yml`, Mondays) stays the only way a new study enters the review queue.

## Your ten minutes

1. Open `data/reconcile/packet.md` in the pull request. Part 1 is urgent, part 2 could change a line readers use, part 3 is upkeep.
2. For each item in parts 1 and 2, say what you decide in a comment. A sentence is enough.
3. Someone with a checkout records it and applies it:

```
node tools/reconcile/cli.js sync
node tools/reconcile/cli.js decide chg-1036ac911b correct --by "Site owner" --receipt "comment on the pull request, 21 December 2026"
node tools/reconcile/cli.js apply singapore-rest --preview
node tools/reconcile/cli.js apply singapore-rest
node tools/reconcile/cli.js rebuild
node tools/reconcile/cli.js verify singapore-rest
```

A decision is tied to the evidence and the uses you saw (its `binding`). If either changes first, the tool refuses the decision and asks for a new reading. A name such as "Claude" or "script" is refused as the decider.

The actions: `preserve`, `reject`, `defer` and `investigate` change no page. `correct`, `narrow`, `supersede` and `add support` make exact edits to a data or text file, never to a built page. `withdraw` puts the source in `holds.json`; every line that rests on it leaves the site at the next build.

## Everyday cases

| What happened | Command |
| --- | --- |
| A new PDF arrived | `node tools/reconcile/cli.js add ~/paper.pdf` (stays in a private folder outside the checkout; prints whether the work is here, what it cites that we hold, and the next step) |
| A public address to look at | `NODE_USE_ENV_PROXY=1 node tools/reconcile/cli.js add https://example.org/report` |
| A source moved or changed | `node tools/reconcile/cli.js refresh pages --source <id>` |
| What rests on this source? | `node tools/reconcile/cli.js impact <id, DOI or address>` (`--json` for everything) |
| Where does this page's claim come from? | `node tools/reconcile/cli.js explain /act/workplace-heat-law/` |
| More records arrive for a stream (here C, health, first read in December 2026) | `node tools/reconcile/cli.js import --stream C records.json`, then the same with `--batch 2027-01-health --write`, then `verify-sources.yml` with `month: 2027-01-health` |
| A claim was reworded | rebuild, then `node tools/reconcile/cli.js impact <claim id>` |
| Two sources disagree | add the pair to `relations.json` with `"status": "open"`; it joins the packet with both sides |
| Two records are one work, or a wrong merge | `aliases.json`, under `merge` or `split`; a split always wins |
| The source itself issued a correction | it arrives as `correction` or `erratum`; read the notice beside the line before deciding |
| A run was cut off | `node tools/reconcile/cli.js resume` |
| A service is down | nothing to do: its queue and its date of last success are kept. Retry one with `refresh notices`, `pages`, `discover` or `cites` |
| Undo a decision | `node tools/reconcile/cli.js withdraw <batch>`, `verify-restore <batch>`, then `rebuild` |
| Stop the weekly job | `node tools/reconcile/cli.js pause` (and `unpause`), or switch off one reader in `config.json` |

`--dry-run` on any refresh says what would be read. Behind a proxy, put `NODE_USE_ENV_PROXY=1` in front of a command that uses the network.

## The files in `data/reconcile/`

Written by the tool: `state.json` (cursors), `events.json` (changes found), `leads.json`, `ids.json`, `known/` (addresses already listed, as fingerprints), `packet.md`, `packet.json`, `inventory.json`, `NEXT.md`. Written by a person or a session: `decisions.json`, `holds.json` (through `apply` only), `aliases.json`, `relations.json`, `notes.json` (readings prepared for the packet, labelled as such), `streams.json`, `config.json`. `applied/` holds one reversible journal per batch. All of it is public metadata: no document text beyond the short passages already kept with each source check, and no private path.

## How far it sees

- **Direct**: a link to the source on a built page, or a registered claim's own words there; a staged id in canonical data; an address in an open file; an id in build code.
- **Possible**: a page that shares a claim's figures and does not cite it. Shown by `impact`, never counted as a use.
- **Not seen**: links to sources that were never staged; text inside XLSX, DOCX, PPTX, PDF and film files (they are made from the same records); how many separate studies lie behind several publications.
- A hold removes lines that ask `tools/source-gate.js`. Some older collections keep their own confirmed lists. `verify <batch>` names every page that still links a held source, so an edit can follow.
- A page that does not open is recorded as not read. It is never taken as evidence for or against a line.

## If something goes wrong

`node tools/reconcile/cli.js validate` names a broken record. `git checkout -- data/reconcile/<file>` restores one. Reverting the pull request that added a batch restores the site; `node tools/check-reconcile.js` runs every rule on fixtures.

## The chain, tested on real records (21 December 2026)

In a throwaway copy, with nothing published:

- **One sentence corrected.** The prepared edit to the Singapore rest-break line changed `/practical-actions/`, its Markdown copy, `llms-full.txt` and the map's `data.js`. No other page's content changed. Undoing it gave back the same file, byte for byte.
- **One source withdrawn.** Before the build, `impact p63-c40-maharashtra` named six pages and seven open files. After it, those six pages and seven files had changed, and so had the homepage's count of checked sources (2,252 to 2,251). Lifting the hold restored every word.
