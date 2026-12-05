#!/usr/bin/env node
// Reads bibliography.txt (the report's printed bibliography, pages 68 to 72, extracted column by column with
// `pdftotext -layout` so real hyphens at line ends are kept) and writes refs-escap.json: one record per printed entry,
// in printed order, with the entry as printed, its title, year, link (where printed) and a term from its own title.
// A "__________" entry takes the author of the entry above it, as printed.
//   node research/2026-12/escap-heat/parse.js
"use strict";
const fs = require("fs"), path = require("path");
const lines = fs.readFileSync(path.join(__dirname, "bibliography.txt"), "utf8").split("\n").map(s => s.trim()).filter(s => s && s !== "Bibliography");
const YEAR = /\((\d{4}[a-z]?\s*|n\.d\.)[),]/;
const isStart = (l, next) => {
  if (/^_{5,}/.test(l)) return true;
  if (!/^[A-Z]/.test(l) || /^(Available|Accessed|Press|Database|Blog)\b/.test(l)) return false;
  const cand = l + " " + (next || ""), m = cand.match(YEAR); if (!m) return false;
  const before = cand.slice(0, m.index);
  if (/\b(vol|No)\.|\d|:|Available|https?/.test(before) || before.length > 160) return false;
  if (m.index <= l.length + 2 || /^\(/.test(next || "")) return true;
  const tail = (next || "").slice(0, m.index - l.length - 1);   // an organisation's name running onto the next line
  return /^[A-Z][a-z]/.test(tail) && tail.length < 30 && !/\./.test(tail) ? "two" : false;
};
const join = parts => parts.reduce((a, l) => (!a ? l : /[-\/_]$/.test(a) || /^https?:\/\/\S*$/.test(a.split(" ").pop()) && !/\s$/.test(a) && /^[^A-Z\s]/.test(l) ? a + l : a + " " + l), "");
const entries = []; let cur = null;
let skip = false;
lines.forEach((l, i) => {
  if (skip) { skip = false; cur.push(l); return; }
  const st = isStart(l, lines[i + 1]);
  if (st) { cur = [l]; entries.push(cur); skip = st === "two"; } else if (cur) cur.push(l);
});
// titles too general to show the page is the one cited ("Homepage", "Overview"): the name the page carries instead
const TERM = { 19: "Emergency Situations", 87: "atmosphere", 104: "RIMES", 167: "North Eurasia Climate Centre" };
let lastAuthor = "";
const out = entries.map((parts, i) => {
  const cite = join(parts).replace(/\s+/g, " ").trim();
  const m = cite.match(YEAR);
  let author = cite.slice(0, m.index).trim().replace(/\.$/, "");
  if (/^_{5,}/.test(author)) author = lastAuthor; else lastAuthor = author;
  const year = /\d{4}/.test(m[1]) ? +m[1].slice(0, 4) : null;
  const rest = cite.slice(m.index + m[0].length).replace(/^[\s.,]*(?:(?:January|February|March|April|May|June|July|August|September|October|November|December)\s*\d{0,2}\)?)?\.?\s*/, "");
  const um = rest.match(/Available at:?\s*(https?:\/\/\S+)/) || rest.match(/(https?:\/\/\S+)/);
  const url = um ? um[1].replace(/#:~:text=.*$/, "").replace(/[.,]$/, "") : "";
  const title = rest.replace(/\s*(Available at|https?:\/\/).*$/, "").split(/(?<=[a-z0-9)’'?”"])\.\s+(?=[A-Z0-9])|\?\.\s/)[0].replace(/\.$/, "").trim();
  // a run of words from the title: up to six, stopping before a colon or a dash (pages print those differently)
  const run = ws => { const o = []; for (const w of ws) { if (/[–—]/.test(w) || w === "-" || w === "|") break; o.push(w); if (/[:?]$/.test(w) || o.length === 6) break; } return o.join(" ").replace(/[:,;.?]$/, ""); };
  const words = title.split(/\s+/);
  let term = TERM[i + 1] || run(words);
  if (!TERM[i + 1] && term.split(" ").length < 3 && /:/.test(title)) term = run(title.slice(title.indexOf(":") + 1).trim().split(/\s+/)) || term;
  return { n: i + 1, cite, author, title, year, url, term };
});
fs.writeFileSync(path.join(__dirname, "refs-escap.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} entries, ${out.filter(r => r.url).length} with a link`);
