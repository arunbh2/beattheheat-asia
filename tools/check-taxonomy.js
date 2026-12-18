// Heat taxonomy registries (Phase 6.0, Prompt 02 with the 6.0A.1 amendment): runs tools/taxonomy/test.js, which validates
// data/taxonomy/ against data/schema/taxonomy/ and the cross-record rules, applies every invalid fixture (each must fail on
// its named rule), round-trips the kit contracts, checks the id lifecycle, rebuilds twice for determinism and confirms
// that no site builder reads the taxonomy while config.json says integration: false. A failure names what to rerun.
"use strict";
const cp = require("child_process"), path = require("path");
const r = cp.spawnSync(process.execPath, [path.join(__dirname, "taxonomy", "test.js")], { stdio: "inherit" });
process.exit(r.status === null ? 1 : r.status);
