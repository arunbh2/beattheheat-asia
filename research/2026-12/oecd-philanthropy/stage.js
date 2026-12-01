#!/usr/bin/env node
// Writes data/inbox/2026-12-oecd-philanthropy/sources.json from grants.js. Then run verify-sources.yml with
// month: 2026-12-oecd-philanthropy; tools/build-economy.js shows a grant only when its source passed.
"use strict";
const fs = require("fs"), path = require("path"), { G } = require("./grants.js");
const dir = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-oecd-philanthropy");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "sources.json"), JSON.stringify(G.map(g => ({ id: g.id, type: "source", title: `${g.funder}: ${g.title}`, publisher: g.url.includes("europepmc") ? "Europe PMC grant register" : g.funder, year: g.year, url: g.url, kind: "grant record", where: "Heat economy: funders and investors", expect: g.expect })), null, 1) + "\n");
console.log(`staged ${G.length} grant records`);
