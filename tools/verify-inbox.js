#!/usr/bin/env node
// Verifies a month of incoming research against the real web. Runs on GitHub (.github/workflows/verify-sources.yml),
// where outside sites can be reached. For every source record in data/inbox/YYYY-MM/:
//   1. opens the link: OK, REDIRECT, BLOCKED (the site refuses robots but may work in a browser) or FAIL;
//   2. finds an archived copy on the Internet Archive, or asks it to save one, and writes it into the record;
//   3. looks for each of the record's expected terms on the page (or, if the page is blocked, on the archived copy);
//   4. saves short excerpts of the real text around each term to _excerpts.json, so the reviewer writes from what
//      the page says, not from memory.
// Results go to link-check.json ({ url: status, _terms: { url: { term: true|false } } }), which gate 2 reads.
// PDFs are read through pdftotext (poppler-utils, installed by the workflow), so a report's own words can be checked;
// without it a PDF's terms read as missing. Archived copies are fetched raw (the archive's "id_" form, without its toolbar).
// Usage: node tools/verify-inbox.js 2026-11            the month's inbox, data/inbox/2026-11/
//        node tools/verify-inbox.js 2026-11-some-topic a separate batch, data/inbox/2026-11-some-topic/ (not merged monthly)
"use strict";
const fs = require("fs"), path = require("path");
const month = process.argv[2];
if (!/^\d{4}-\d{2}(-[a-z0-9-]+)?$/.test(month || "")) { console.error("usage: node tools/verify-inbox.js YYYY-MM[-topic]"); process.exit(2); }
const DIR = path.join(__dirname, "..", "data", "inbox", month);
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith(".json") && !f.startsWith("_") && f !== "link-check.json") : [];
if (!files.length) { console.error(`no records in data/inbox/${month}`); process.exit(2); }

const { get, rendered, rawArchive, text, norm, archiveOf, europePmc, around } = require("./source-read.js");   // shared with tools/reconcile/
const contact = require("./contact-details.js");
(async () => {
  const lf = path.join(DIR, "link-check.json"), links = fs.existsSync(lf) ? JSON.parse(fs.readFileSync(lf, "utf8")) : {};
  links._terms = links._terms || {};
  const ef = path.join(DIR, "_excerpts.json"), excerpts = fs.existsSync(ef) ? JSON.parse(fs.readFileSync(ef, "utf8")) : {};
  // results are saved after every source, so a run that stops early keeps its work, and the next run resumes:
  // a source already checked, with an archived copy, is skipped (FORCE=1 checks everything again)
  const save = () => { fs.writeFileSync(lf, JSON.stringify(links, null, 1) + "\n"); fs.writeFileSync(ef, JSON.stringify(excerpts, null, 1) + "\n"); };
  for (const f of files) {
    const fp = path.join(DIR, f), raw = JSON.parse(fs.readFileSync(fp, "utf8")), list = Array.isArray(raw) ? raw : [raw];
    let changed = false;
    for (const r of list.filter(x => x.type === "source" && x.url)) {
      const prevFound = links._terms[r.url] && Object.values(links._terms[r.url]).some(Boolean);
      // RECHECK (a pattern of source ids, e.g. "src-fo-nrdc-.*") reads those again even when done: listings closing soon are re-read
      const recheck = process.env.RECHECK && new RegExp("^(?:" + process.env.RECHECK + ")$").test(r.id);
      // a source whose every term was found is done too, with or without an archived copy: re-reading it only risks a
      // passing bot wall or timeout erasing what the source itself showed (a recheck still reads it again)
      const prevAll = links._terms[r.url] && Object.keys(links._terms[r.url]).length && Object.values(links._terms[r.url]).every(Boolean);
      if (process.env.FORCE !== "1" && !recheck && ((r.archive && prevFound) || prevAll) && excerpts[r.id]) { console.log(`done     ${r.id}  (checked in an earlier run)`); continue; }
      const page = await get(r.url);
      const status = page.ok ? (new URL(page.url).host !== new URL(r.url).host ? "REDIRECT" : "OK") : [401, 403, 429, 999].includes(page.status) ? "BLOCKED" : "FAIL";
      links[r.url] = status;
      if (!r.archive) { const a = await archiveOf(r.url); if (a) { r.archive = a; changed = true; } }
      let body = page.ok ? text(page.body) : "";
      const has = b => (r.expect || []).some(t => norm(b).includes(norm(t)));
      if (r.render && !has(body)) body += " " + text(rendered(r.url));
      // a site that answers with a wall (cookies, a robot check) gives text but not the page: then read the archived copy too
      if (!has(body) && r.archive) { const ar = await get(rawArchive(r.archive), 90000); if (ar.ok) body += " " + text(ar.body); }
      // PubMed, PMC and many journals turn robots away; Europe PMC serves the same record (title, journal, dates, abstract) openly, by PMID, PMCID or DOI
      if (!has(body)) { const ep = await europePmc(r.url); if (ep) body += " " + ep; }
      const nb = norm(body), found = {};
      (r.expect || []).forEach(t => { found[t] = nb.includes(norm(t)); });
      links._terms[r.url] = found;
      const title = (page.body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ""])[1].replace(/\s+/g, " ").trim();
      // checked: the day this page was actually read, so a record's "Source checked" date never moves because another source was read
      // contact details in a page's margins are no evidence and are never saved (tools/contact-details.js)
      excerpts[r.id] = { url: r.url, status, http: page.status, checked: new Date().toISOString().slice(0, 10), archive: r.archive || "", title, found,
        around: around(body, nb, (r.expect || []).filter(t => found[t])).map(contact.strip),
        opening: contact.strip(body.slice(0, 1500)) };
      console.log(`${status.padEnd(8)} ${r.id}  archive: ${r.archive ? "yes" : "NO"}  terms: ${Object.entries(found).map(([t, v]) => (v ? "✓ " : "✗ ") + t).join(" · ")}`);
      if (changed) fs.writeFileSync(fp, JSON.stringify(Array.isArray(raw) ? list : list[0], null, 1) + "\n");
      save();
    }
    if (changed) fs.writeFileSync(fp, JSON.stringify(Array.isArray(raw) ? list : list[0], null, 1) + "\n");
  }
  save();
  console.log(`wrote data/inbox/${month}/link-check.json and _excerpts.json`);
})();
