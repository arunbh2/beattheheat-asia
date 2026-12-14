#!/usr/bin/env node
// Reads the printed reference lists of two ADB reports into refs-<key>.json (one entry per printed entry):
//   wp: Extreme Heat: The Emerging Science and Its Implications for Asia and the Pacific (SDWP 114, 2025), printed pp. 57-69
//   bh: Beating the Heat: Investing in Pro-Poor Solutions for Urban Resilience (2022), printed pp. 77-87
// Input is `pdftotext` (no -layout) of those pages, kept outside the repository; pass the two text files as arguments:
//   node research/2026-12/institutional-heat/parse.js <wp-refs.txt> <bh-refs.txt>
// A second, independent pass (blank-line blocks in the -layout text for wp; a line-start pattern for bh) was compared
// with this one and every difference settled by looking at the printed page; the settled cases are SETTLED and STARTS.
"use strict";
const fs = require("fs"), path = require("path");
const FURNITURE = /^(References|REFERENCES|\d{1,3}|Beating the Heat: Investing in Pro-Poor Solutions for Urban Resilience|ADB Sustainable Development Working Paper Series No\. 114|Extreme Heat: The Emerging Science and Its Implications for Asia and the Pacific(\s+\d+)?|\d+\s+References|References\s+\d+)$/;
const YEAR = /(?:^|[\s.,)(])((?:19|20)\d\d[a-z]?|n\.d\.)(?=\)?[.,]?\s)/;
// lines with the printed page each sits on (pages are separated by form feeds; FIRST is the printed number of the first page)
function lines(txt, first) { const out = []; txt.split("\f").forEach((pg, i) => pg.split(/\n/).map(s => s.trim()).filter(s => s && !FURNITURE.test(s)).forEach(s => out.push({ s, p: first + i }))); return out; }
// an entry starts with authors ("Surname, X." / "Surname, X. et al." / an organisation) and its year within the first 140 characters
function starts(l, prev, next) {
  if (prev && /[-/_,]$/.test(prev)) return false;                      // a URL, a word or an author list broken across lines                       // a URL or word broken across lines
  if (/^(https?:|www\.|doi|\(|[0-9])/.test(l)) return false;
  // an organisation with an undated web page: "Walchem. Managing ... https://..."
  if (/^[A-Z][\p{L}&'’ ]{1,60}\. [A-Z][^.]{3,}\. https?:/u.test(l) && /[.)]$|\/$/.test(prev || ".")) return true;
  let m = l.slice(0, 200).match(YEAR), joined = l;
  // a long author list wraps before its year: only a line shaped "Surname, X." (or a named body with its acronym) may borrow the next line
  if (!m && next && prev && /[.)]$|\/$/.test(prev) && (/^(de |van |von )?[\p{Lu}][\p{L}'’\-]+(?: [\p{Lu}][\p{L}'’\-]+)?, (?:[\p{Lu}]\.[\s-]?)+/u.test(l) || /^[A-Z][\p{L} ]+ \([A-Z]{2,}\),/u.test(l))) { joined = l + " " + next; m = joined.slice(0, 320).match(YEAR); } if (!m) return false;
  const head = joined.slice(0, m.index + 1).trim();
  if (!/[.)]$/.test(head)) return false;                                // the year follows the author block's full stop
  if (/^[a-z]/.test(l) && !/^(de|van|von|da|du|le|la|der|den|ten|al-|el-) /.test(l)) return false;
  return /^[\p{L}][\p{L}'’.\- ]*,\s?[A-ZÀ-Þ]/u.test(head) || /et al\.?$/.test(head) || /^[A-Z0-9][\p{L}\p{N}&'’.,:\- ()]{0,160}[.)(]$/u.test(head);
}
// cases settled by looking at the printed page: a line that pass A would read as a new entry but continues the one before
const SETTLED = [/^Lau, and L\. Mareshet Admasu\. 2023\./];
// and lines that do start an entry, though the line above ends in a URL
const STARTS = [/^ModRoof\. \(n\.d\.\)\./, /^Modroof\. \(n\.d\.\)\./, /^Moench, M\. et al\. 2017\./];
function split(txt, first) {
  const LL = lines(txt, first), L = LL.map(x => x.s), out = [], pages = []; let prev = "";
  for (let i = 0; i < L.length; i++) { const l = L[i]; if (!out.length || STARTS.some(r => r.test(l)) || (starts(l, prev, L[i + 1]) && !SETTLED.some(r => r.test(l)))) { out.push(l); pages.push(LL[i].p); } else out[out.length - 1] += (/[-/]$/.test(out[out.length - 1]) && /^[a-z0-9]/.test(l) ? "" : " ") + l; prev = l; }
  return out.map((c, i) => ({ c, p: pages[i] }));
}
function dashes(list) {
  const out = [];
  for (const { c, p: pg } of list) {
    const parts = c.split(/\s_{3,}\s?\.\s?/); out.push({ c: parts[0], p: pg });
    const author = (parts[0].match(YEAR) ? parts[0].slice(0, parts[0].match(YEAR).index + 1) : "").trim();
    for (const p of parts.slice(1)) out.push({ c: author + " " + p, p: pg, dash: true });              // the dash stands for the authors of the entry above
  }
  return out;
}
function fields({ c: cite, p: page, dash }, n) {
  const m = cite.match(YEAR); const year = m ? m[1] : "";
  const author = m ? cite.slice(0, m.index + 1).replace(/[\s.,]+$/, "").trim() : "";
  const rest = m ? cite.slice(m.index + 1 + m[1].length).replace(/^[.,]?\s*/, "") : cite;
  const title = (rest.match(/^(.+?[.?!])(?=\s|$)/) || [, rest])[1].replace(/\.$/, "").trim();
  const url = (cite.match(/https?:\/\/\S+/) || [""])[0].replace(/[.,;)]+$/, "");
  const doi = (cite.match(/\b10\.\d{4,9}\/[^\s,;]+/) || [""])[0].replace(/[.,;)]+$/, "");
  const words = title.replace(/[^\p{L}\p{N}' ]+/gu, " ").split(/\s+/).filter(Boolean);
  return { n, page, repeated_author_dash: !!dash || undefined, cite, author, year: /^\d/.test(year) ? parseInt(year, 10) : year, year_label: year, title, url, doi, term: words.slice(0, 6).join(" ") };
}
const FIRST = { wp: 57, bh: 77 };      // printed page of the first reference page
const [wpF, bhF] = process.argv.slice(2);
if (!wpF || !bhF) { console.error("usage: parse.js <wp-refs.txt> <bh-refs.txt>"); process.exit(1); }
for (const [key, f] of [["wp", wpF], ["bh", bhF]]) {
  const txt = fs.readFileSync(f, "utf8"), A = dashes(split(txt, FIRST[key])).map((c, i) => fields(c, i + 1));
  const out = path.join(__dirname, `refs-${key}.json`);
  fs.writeFileSync(out, JSON.stringify(A, null, 1) + "\n");
  console.log(`${key}: ${A.length} entries; ${A.filter(r => !r.year).length} without a year; first "${A[0].author} ${A[0].year}", last "${A[A.length - 1].author} ${A[A.length - 1].year}"`);
}
