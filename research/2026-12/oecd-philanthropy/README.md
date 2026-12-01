# Private philanthropy for heat, from the OECD's data (1 December 2026)

**What came in.** The site's editor shared a copy of the OECD Creditor Reporting System's data on private philanthropy for development: 152,728 rows, 2009 to 2025, from 46 foundations. One row is one grant in one year, with donor, recipient country, purpose, amounts in millions of US dollars (commitments and disbursements are reported separately), climate markers and the foundation's own descriptions. The file itself (116 MB) stays out of the repository. The OECD website blocks automated reading, so the site's content check cannot confirm it directly.

**What was done.**
- `extract.py` reads the file and writes:
  - `donors.json`: every foundation, with counts of rows, rows to South and Southeast Asia, and those marked for climate adaptation. These are counts only; no money is added up.
  - `heat-grants.json`: the 68 rows to South and Southeast Asian recipients whose titles or descriptions name heat, cooling or heat stress, with the matched words and the OECD references.
- `coding.json`: a person's reading of each project.
  - **Direct:** about heat or cooling (32 rows).
  - **Related:** heat is one part of a wider aim (35 rows).
  - **Out:** heat named only as background (1 row).
- `grants.js`: the direct grants that could be confirmed on the funder's own public record. Wellcome's are confirmed on Europe PMC's grant register (GrantNav blocks the content check), Gates' on its committed-grants pages. That is 8 grants: 6 from Wellcome and 2 from Gates.
- `stage.js` stages them in `data/inbox/2026-12-oecd-philanthropy/` for `verify-sources.yml`.

**What reaches the site.** Each confirmed grant appears under its funder in "Funders and investors" on `/heat-economy/money/`. It shows the title, recipient, year and amount as the funder's record publishes it, with a link to that record. Grants are never converted or added together.

**What does not reach the site yet, and why.**
- Three Wellcome grants are held: the Bangladesh garment-worker heat stress grant (no Europe PMC grant record) and the two awards for extreme heat and maternal health in India (GrantNav and Europe PMC disagree on recipients and amounts).
- Direct grants by the Children's Investment Fund Foundation (cooling, India), IKEA Foundation (Clean Cooling Collaborative), MacArthur (smart surfaces in Bhopal), Rockefeller (heat waves and women, India) and Laudes (drought and heatwave response; climate-proofing apparel supply chains in Bangladesh) appear only in the OECD file. No funder-side page was found that the content check could read. They stay in `heat-grants.json` as leads.
- Related grants are recorded but not published as heat funding.

**Limits.**
- The keyword search finds grants whose own words name heat or cooling. Grants that protect people from heat under other words (water, shade, social protection) are missed.
- The OECD data covers only the foundations that report to it.
- Indian foundations, including those most active on heat in India, mostly do not report to the OECD.
