# Evidence reconciliation: where it stands

Written by the tool after each run. Guide: docs/evidence-reconciliation.md.

- Last run: 2026-12-31T09-54-47, at commit 89ee8f902
- Steps: ids: 1 of 1 PubMed and PMC numbers have a DOI | notices: 1059 of 1072 DOIs answered; 13 are not Crossref's (another registry, or a wrong DOI) | pages: {"blocked":7,"moved":1}; 0 left in this run; 8 were due | cites: next due 2027-01-18 | discover B: not read (Error: https://coolcoalition.org/sitemap.xml gave no addresses (status 403); try again, never read this as an empty list)
- Requests: {"europepmc":1,"crossref":27,"pages":8,"discover":1}; 155 seconds
- Inputs: 3646 staged records, fingerprint 8c343b7c65ab
- Waiting: no queue
- Errors: none
- Decisions waiting: 0 urgent, 4 that could change a line, 20 for upkeep

Next command:

    read data/reconcile/packet.md, record decisions, then node tools/reconcile/cli.js decisions
