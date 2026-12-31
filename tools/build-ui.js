#!/usr/bin/env node
// Common Shade: writes the shared small button from tools/ui-rules.js into styles.css, and into the two page sheets whose
// pages do not load styles.css, between the same two markers. The build runs it first.
//   node tools/build-ui.js
"use strict";
const fs = require("fs"), path = require("path"), { SHEETS } = require("./ui-rules.js");
const A = "/* >> small button: tools/build-ui.js */", B = "/* << */";
module.exports = function buildUi() {
  for (const [f, css] of Object.entries(SHEETS)) {
    const F = path.join(__dirname, "..", f), t = fs.readFileSync(F, "utf8"), i = t.indexOf(A), j = t.indexOf(B);
    if (i < 0 || j < i) throw new Error(`${f} has lost the markers of the shared small button (tools/build-ui.js)`);
    const out = t.slice(0, i) + A + "\n" + css + "\n" + t.slice(j);
    if (out !== t) fs.writeFileSync(F, out);
  }
};
if (require.main === module) { module.exports(); console.log("shared small button written to " + Object.keys(SHEETS).join(", ")); }
