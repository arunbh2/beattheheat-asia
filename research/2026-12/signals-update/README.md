# Signals update, December 2026

The owner's request of 11 December 2026: research what has moved and update /signals/.

- `records.js`: the sources read on 11 December 2026, each with the exact words its use rests on.
- `stage.js`: stages them in `data/inbox/2026-12-signals-update/`; `verify-sources.yml` (`month: 2026-12-signals-update`) checks them.
- `apply.js`: adds three records (ILO experts' conclusions on safety and health in extreme weather, the 2026 Lancet Countdown, the International Accord's heat stress pilot), patches four (Singapore in force from 1 December 2026, the Philippine delivery riders advisory as reported, how COP31 closed, the December El Niño outlooks) and renews review dates on ten records read again with no new step found. It writes nothing if any term was not found. Run `node tools/signals-sync.js` after.

Searched and not used: the ILO Governing Body's decision on the conclusions (not found; the record page still says they will be submitted); new outcomes for the COP31 health platform, the Antalya Compact and the health theme (none found); a trade report on the Accord pilot (did not open in the source check, so the record rests on the Accord's own update); UCL, ENB, UNEP speech, Manila Standard and DOLE pages (refused automated readers); a Hong Kong heat plan campaign (outside the places covered).
