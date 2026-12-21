# Evidence reconciliation: where it stands

Written by the tool after each run. Guide: docs/evidence-reconciliation.md.

- Last run: 2026-12-21T22-50-39, at commit a663d26f7
- Steps: notices: 1013 of 1026 DOIs answered; 13 are not Crossref's (another registry, or a wrong DOI) | pages: {"unchanged":6}; 0 left in this run; 7 were due | cites: next due 2027-01-18 | discover B: not read (Error: https://coolcoalition.org/sitemap.xml gave no addresses (status 403); try again, never read this as an empty list)
- Requests: {"crossref":26,"pages":6,"discover":1}; 94 seconds
- Inputs: 3439 staged records, fingerprint 91099963f6fd
- Waiting: no queue
- Errors: none
- Decisions waiting: 3 urgent, 5 that could change a line, 18 for upkeep

Next command:

    read data/reconcile/packet.md, record decisions, then node tools/reconcile/cli.js decisions
