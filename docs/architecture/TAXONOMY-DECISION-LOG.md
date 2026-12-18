# Heat vocabulary: decision log

The decisions are recorded in `research/2026-12/heat-taxonomy/decision-log.csv` (kit columns). D-0001 to D-0012 are `proposed`; D-0013 is the owner's approval. Summary:

| Id | Decision |
| --- | --- |
| D-0001 | Prompt 01 writes research files only; no public output changes. |
| D-0002 | CS-C ids are assigned once (`ids.json`) and never renumbered. |
| D-0003 | A reference is a checked term in a staged source, or a site file and id that exist. |
| D-0004 | Framework sources staged as batch `2026-12-heat-taxonomy`; earlier checked sources reused by id. |
| D-0005 | Unresolved concepts are kept as drafts and quarantined in `review-queue.csv`; release builds exclude them. |
| D-0006 | "Modelled" is a method, not a status; Announced and Adopted added; Status unknown is a non-counting flag. |
| D-0007 | Finance facet split into six subfacets; kinds of amount never added. |
| D-0008 | Two merges, two splits, one rejection among the candidates (see `dispositions.csv`). |
| D-0009 | Local-language aliases only from originals; Marathi heatwave added; Hindi लू and Bangla held. |
| D-0010 | Four agricultural intervention concepts added after the pilot. |
| D-0011 | Independent evaluation pending an assessor chosen by the owner. |
| D-0012 | Staging the batch changes the counted sources at the next build (read from data); no page text changes. |
| D-0013 | 18 December 2026: the site owner approved the 232 release candidates as drafted, without an item-by-item review. Bound to each concept's content: an edit returns it to draft. |

Add a decision by appending a row with the next id, then a line here. A decision that replaces another names it in `supersedes`.
