# Heat vocabulary: data architecture (Prompt 02, under the 6.0A.1 amendment)

Built 18 December 2026. Nothing here is served: `_config.yml` keeps `data/taxonomy/` and `data/schema/taxonomy/` off GitHub Pages, and `config.json` says `integration: false`, so no site builder reads them and every page is exactly as before.

## Where things live

| Path | What it holds | Written by |
| --- | --- | --- |
| `data/schema/taxonomy/*.schema.json` | The repository's contracts (concept, mapping, assignment, relationship, registry entry, source, entity, framework, framework mapping, economic activity, screening criterion) | `tools/taxonomy/schemas.js` |
| `data/schema/taxonomy/kit/` | The kit's contracts and predicates, copied unchanged (hashes checked against the kit's `SHA256SUMS`) | copied once |
| `data/taxonomy/config.json` | The switch (`integration: false`) and version | `tools/taxonomy/build.js` |
| `data/taxonomy/registry/ids.json` | Append-only id register: key, dimension, state, successors, URI, events | `build.js` from `research/2026-12/heat-taxonomy/ids.json` |
| `data/taxonomy/registry/approvals.json` | Decisions and per-concept content hashes (D-0013) | copied from research |
| `data/taxonomy/concepts/approved.json` | Approved concepts only | `build.js` |
| `data/taxonomy/candidates/concepts.json` | Draft and quarantined concepts, kept apart | `build.js` |
| `data/taxonomy/sources.json`, `entities.json` | Every cited source with its content check; records outside the vocabulary (`<collection>:<original id>`) | `build.js`, `adapters.js` |
| `data/taxonomy/assignments/`, `assertions/`, `mappings/` | Explicit tags, relationships with the kit's predicates, SKOS mappings with validity periods | `build.js` |
| `data/taxonomy/frameworks/` | Framework registry (India's framework, December 2026, current; May 2025 draft, superseded), six framework relationships, India provisions | `build.js`, `research/2026-12/india-cft/provisions.js` |
| `data/taxonomy/framework-mappings/` | Contextual readings against a framework; `officialClassification` always null | `build.js` from the 6.0A.1 delta |
| `data/taxonomy/economic-activities/` | NIC-2025 and ISIC Rev. 5 codes read from the official files | `research/2026-12/india-cft/economic-activities.js` |
| `data/taxonomy/screening-criteria/` | Official screening (criteria not published as read; DNSH) apart from Common Shade safeguards | `build.js` |
| `data/taxonomy/homonyms.json`, `predicates.json` | Terms with several senses; the kit's eighteen predicates | `build.js` |
| `data/taxonomy/fixtures/` | Invalid patches (each names the rule it fails) and the fifteen illustrative India cases | `tools/taxonomy/fixtures.js` |
| `data/taxonomy/extracts/slice.json` | The end-to-end slice, deterministic | `tools/taxonomy/slice.js` |

## Identity

- Ids are `CS-C-` and six digits, opaque, allocated once from `next` and never reused (`allocate()` in `tools/taxonomy/lib.js`). Dimension is stored in the registry as well as on the concept, and the validator fails when they differ.
- A label edit or a dimension move keeps the id and logs the change. A merge leaves a tombstone that redirects to one successor. A split leaves a tombstone that names its successors; `resolve()` returns a choice and `reconcileAssignments()` queues every tag for a person, never picking. See `TAXONOMY-ID-LIFECYCLE.md`.
- Each id has a reserved URI, `https://beattheheat.asia/evidence/heat-taxonomy/concept/CS-C-nnnnnn/`. The namespace is `identifiers` in `data/site/origin.json` and stays as it was published when the site moves to commonshade.asia: the earlier address redirects to the page, so each id keeps one name and still opens (`docs/site-origin.md`).
- Records outside the vocabulary keep their own ids: an entity is `<collection>:<original id>` and `adapters.js` finds the original record again unchanged.

## Rules the validator enforces (`validateAll()`)

Every failure prints `rule | record | what to fix`. Schema rules come from the files in `data/schema/taxonomy/`, read by a small JSON Schema interpreter with no dependency. Cross-record rules:

- **Identity:** unique typed ids across every registry, collection prefixes, original ids, URIs, registry `next`, tombstones with successors or a reason, active successors, dimension agreement.
- **Approval:** an approved concept needs a recorded decision whose hash matches its content; a string alone (`reviewRef`) never approves. Approved concepts only in `concepts/approved.json`. No tag, mapping or relationship is approved in Prompt 02.
- **Graph:** no self-link, no broader cycle (related links may cycle, since feedback loops are real), no concept both broader and related to another, broader within one dimension, no active link to a retired concept, relationships match the kit's predicate signatures.
- **Tags:** the record exists, the concept exists and is active, no duplicate, no stored inference (`expand()` computes ancestors from broader links only).
- **Mappings:** dated (`validFrom`, optional `validTo`); a current mapping on a retired concept fails until closed; a financial framework is never a SKOS match target.
- **Frameworks (6.0A.1):** supersession recorded both ways, version and jurisdiction must match, every provision's words found by the source check, every activity code in the official files, `officialClassification` null, one of the eight analytical states, no words that state approval, certification, compliance, eligibility, a guarantee or verification, and an official criterion names its provision while a Common Shade safeguard never says it is required by a government.
- **Warnings:** an approved concept linking to a draft (CS-C-000093 to CS-C-000027) is kept, since its approval is hash-bound, and `publicView()` leaves the link out (D-0024).

## Kit crosswalk

| Kit contract | Repository record | Repository additions | Conversion |
| --- | --- | --- | --- |
| `concept-schema.json` | `concepts/*.json` | `uri`, optional `labels` by language | `toKit("concept")` drops them; `fromKit` restores them |
| `mapping-schema.json` | `mappings/*.json` | `validFrom`, `validTo` | as above |
| `assignment-schema.json` | `assignments/*.json` | `quote`, `collection` | as above |
| `relationship-schema.json` | `assertions/*.json` | none | identical |
| `predicates.json` | `predicates.json` | none (the six framework relationships live apart in `frameworks/predicates.json`) | identical |
| (none) | `frameworks/`, `framework-mappings/`, `economic-activities/`, `screening-criteria/` | 6.0A.1 records | repository contracts only |

The tests convert every record to the kit contract, validate it against the kit's schema and convert back with no loss.

## The end-to-end slice

Source → adapter → taxonomy → validator → local preview → JSON, for three records:

- **A market measure:** public shade structures (`solution:passive_public_shade_structures`). It has four tags, each on words in the record: Shade structure, Reduce solar exposure, Market or vending area and Exposure duration. Its relationships are studiedIn, usesMechanism and reducesExposureTo.
- **A finance scheme:** VimoSEWA's revised heat policy (`insurance-product:prod-vimosewa-heat-v2`). It has three tags: Parametric insurance, Women and gender-excluded groups, and Informal workers. Its trigger and its risk carrier are not tagged, because the record says "not disclosed" and "not found".
- **A study:** street market shades in Pathum Thani (`study:src-mh-jareemit`). It has one tag, Market or vending area, from a checked term.

Lookups show the homonyms (trigger, protection, enabling), two aliases (hawkers, UHI) and an unknown (heat dome), which stays unknown.

Run `node tools/taxonomy/slice.js`. It writes `data/taxonomy/extracts/slice.json` and a local preview in `research/taxonomy-preview/`, which is git-ignored.

## Commands

```
node tools/taxonomy/schemas.js          # contracts
node tools/taxonomy/build.js            # registries (deterministic; --out <dir> writes elsewhere)
node tools/taxonomy/fixtures.js         # fixtures
node tools/taxonomy/slice.js            # slice extract and local preview
node tools/taxonomy/lifecycle.js        # id lifecycle demonstration
node tools/taxonomy/migrate.js --dry-run
node tools/taxonomy/test.js             # or: node tools/check-all.js --only taxonomy
```

The sequence: edit the research source, rerun the script that writes it, run `test.js` and commit both together.
