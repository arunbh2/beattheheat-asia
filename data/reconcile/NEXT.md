# Evidence reconciliation: where it stands

Written by the tool after each run. Guide: docs/evidence-reconciliation.md.

- Last run: 2026-12-24T09-26-42, at commit 22a5c30a6
- Steps: ids: 24 of 25 PubMed and PMC numbers have a DOI | notices: 1057 of 1070 DOIs answered; 13 are not Crossref's (another registry, or a wrong DOI) | pages: {"blocked":7,"unchanged":6,"moved":1}; 0 left in this run; 14 were due | cites: next due 2027-01-18 | discover C: 107 listed, first list kept as the baseline
- Requests: {"europepmc":1,"crossref":27,"pages":14,"discover":1}; 239 seconds
- Inputs: 3577 staged records, fingerprint 5820b6ddba71
- Waiting: no queue
- Errors: none
- Decisions waiting: 0 urgent, 4 that could change a line, 19 for upkeep

Next command:

    read data/reconcile/packet.md, record decisions, then node tools/reconcile/cli.js decisions
