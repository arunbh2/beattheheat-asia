#!/usr/bin/env node
// Confirms the claims in claims.js whose every term the source check found (on the page or in its excerpts), trying the
// alternative source set when the first fails. Writes confirmed.json and dropped-after-check.json.
"use strict";
const fs = require("fs"), path = require("path");
const HERE = __dirname, INBOX = path.join(HERE, "..", "..", "..", "data", "inbox", "2026-12-research-ecosystem-2");
const { sources, claims } = require("./claims.js"), S = Object.fromEntries(sources.map(s => [s.key, s]));
const L = JSON.parse(fs.readFileSync(path.join(INBOX, "link-check.json"), "utf8")), T = L._terms || {};
const X = fs.existsSync(path.join(INBOX, "_excerpts.json")) ? JSON.parse(fs.readFileSync(path.join(INBOX, "_excerpts.json"), "utf8")) : {};
const said = k => { const e = X["src-re2-" + k] || {}; return [e.title || "", ...(e.around || [])].join(" ").toLowerCase(); };
const ok = (k, t) => !!(T[S[k].url] || {})[t] || said(k).includes(t.toLowerCase());
const test = set => { const miss = set.filter(([k, t]) => !ok(k, t)).map(([k, t]) => `${k}: "${t}"`); return { pass: !miss.length, miss, used: [...new Set(set.map(([k]) => k))] }; };
const confirmed = [], dropped = [];
for (const c of claims) {
  const tries = [c.rests_on, ...(c.alt ? [c.alt] : [])].map(test), win = tries.find(t => t.pass);
  if (win) confirmed.push({ id: c.id, where: c.where, sources: win.used.map(k => ({ key: k, label: `${S[k].publisher}: ${S[k].title}${S[k].year ? ", " + S[k].year : ""}`, url: S[k].url })) });
  else dropped.push({ id: c.id, where: c.where, missing: tries.flatMap(t => t.miss) });
}
fs.writeFileSync(path.join(HERE, "confirmed.json"), JSON.stringify(confirmed, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "dropped-after-check.json"), JSON.stringify(dropped, null, 1) + "\n");
console.log(`${confirmed.length} of ${claims.length} claims confirmed`); dropped.forEach(d => console.log(`  dropped ${d.id}: ${d.missing.join("; ")}`));
