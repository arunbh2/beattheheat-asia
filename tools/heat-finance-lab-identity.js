"use strict";
// The Heat Finance Lab's public identity for the builders: name, short name, address, question and descriptor.
// Defined once in fund/heat-finance-lab/c2c-core.js (LAB), which the browser loads too, so the pages, the homepage,
// the menu words, the share messages, the search index and every downloadable file read the same words.
// To rename the lab, change LAB there, move the folder with git mv, add the old address to TREES in tools/moved.js
// and rebuild.
module.exports = require("../fund/heat-finance-lab/c2c-core.js").LAB;
