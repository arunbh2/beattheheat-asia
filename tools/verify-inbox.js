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
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const month = process.argv[2];
if (!/^\d{4}-\d{2}(-[a-z0-9-]+)?$/.test(month || "")) { console.error("usage: node tools/verify-inbox.js YYYY-MM[-topic]"); process.exit(2); }
const DIR = path.join(__dirname, "..", "data", "inbox", month);
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith(".json") && !f.startsWith("_") && f !== "link-check.json") : [];
if (!files.length) { console.error(`no records in data/inbox/${month}`); process.exit(2); }

async function get(u, ms = 30000) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(u, { redirect: "follow", signal: ctl.signal, headers: { "User-Agent": UA, "Accept": "text/html,application/pdf,*/*" } });
    const body = r.ok ? bodyText(Buffer.from(await r.arrayBuffer()), r.headers.get("content-type") || "") : "";
    return { ok: r.ok, status: r.status, url: r.url, body, headers: r.headers };
  } catch (e) { return { ok: false, status: e.name === "AbortError" ? "timeout" : (e.cause && e.cause.code) || e.message, url: u, body: "" }; } finally { clearTimeout(t); }
}
// A page built by scripts arrives without its words. A record marked "render": true is also read through the Chrome that
// GitHub's runners already carry (no package): --dump-dom prints the page once its scripts have run.
function rendered(u) {
  for (const bin of [process.env.CHROME_BIN, "google-chrome", "chromium"].filter(Boolean)) {
    try { return execFileSync(bin, ["--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=30000", "--timeout=45000", ...(process.env.CHROME_BIN && process.env.HTTPS_PROXY ? ["--proxy-server=" + process.env.HTTPS_PROXY] : []), "--dump-dom", u], { maxBuffer: 64 * 1024 * 1024, timeout: 90000, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8"); } catch (e) {}
  }
  return "";
}
// a response as text: a PDF through pdftotext (its text is plain, so it is wrapped to pass through text() unchanged)
function bodyText(buf, type) {
  if (!/pdf/i.test(type) && buf.subarray(0, 5).toString() !== "%PDF-") return buf.toString("utf8");
  const f = path.join(os.tmpdir(), `verify-${process.pid}-${Date.now()}.pdf`);
  try { fs.writeFileSync(f, buf); return execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8").replace(/</g, " "); }
  catch (e) { return ""; } finally { try { fs.unlinkSync(f); } catch (e) {} }
}
const rawArchive = a => a.replace(/(\/web\/\d+)(?:[a-z]{2}_)?\//, "$1id_/");   // an archived copy as it was saved, without the archive's toolbar
const text = html => html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ")
  .replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&#8216;|&lsquo;/g, "‘").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
async function archiveOf(u) {
  const a = await get("https://archive.org/wayback/available?url=" + encodeURIComponent(u), 30000);
  try { const s = JSON.parse(a.body).archived_snapshots.closest; if (s && s.available && s.url) return s.url.replace(/^http:/, "https:"); } catch (e) {}
  const save = await get("https://web.archive.org/save/" + u, 120000);   // asks the archive to capture the page now
  const loc = save.headers && (save.headers.get("content-location") || "");
  if (loc && loc.startsWith("/web/")) return "https://web.archive.org" + loc;
  if (/^https:\/\/web\.archive\.org\/web\/\d+/.test(save.url || "")) return save.url;
  return "";
}

// the DOI inside a journal link (most publishers put it in the path; Nature's article ids are DOIs without the prefix)
function doiOf(u) {
  const d = decodeURIComponent(u), m = d.match(/\b(10\.\d{4,9}\/[^\s?#&]+)/); if (m) return m[1].replace(/\/(full|abstract|pdf)$/i, "");
  const n = d.match(/nature\.com\/articles\/(s\d{5}-\d{3}-\d+-\w+)/); return n ? "10.1038/" + n[1] : "";
}
// the Europe PMC record for a PubMed, PMC or DOI link, as plain text, or "" (publishers that turn robots away are still checked)
async function europePmc(u) {
  const m = u.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/) || u.match(/(PMC\d+)/i), doi = m ? "" : doiOf(u); if (!m && !doi) return "";
  const q = doi ? `DOI:"${doi}"` : /^PMC/i.test(m[1]) ? `PMCID:${m[1].toUpperCase()}` : `EXT_ID:${m[1]} AND SRC:MED`;
  const r = await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=core&format=json`, 30000);
  try { const x = JSON.parse(r.body).resultList.result[0]; if (!x) return "";
    return [x.title, x.authorString, x.journalInfo && x.journalInfo.journal && x.journalInfo.journal.title, x.pubYear, x.firstPublicationDate, x.electronicPublicationDate, x.abstractText].filter(Boolean).join(" ").replace(/<[^>]+>/g, " ");
  } catch (e) { return ""; }
}
// every passage where an expected term appears (past the site's menus), merged where they overlap, up to about 8,000 characters
function around(body, nb, terms) {
  const spans = [];
  terms.forEach(t => { let i = -1; const k = norm(t); while ((i = nb.indexOf(k, i + 1)) > -1) spans.push([Math.max(0, i - 600), Math.min(body.length, i + 900)]); });
  spans.sort((a, b) => a[0] - b[0]);
  const merged = []; spans.forEach(s => { const m = merged[merged.length - 1]; if (m && s[0] <= m[1]) m[1] = Math.max(m[1], s[1]); else merged.push(s.slice()); });
  const out = []; let n = 0; for (const [a, b] of merged.slice(1).concat(merged.slice(0, 1))) { if (n > 8000) break; out.push(body.slice(a, b)); n += b - a; }
  return out;
}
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
      excerpts[r.id] = { url: r.url, status, http: page.status, checked: new Date().toISOString().slice(0, 10), archive: r.archive || "", title, found,
        around: around(body, nb, (r.expect || []).filter(t => found[t])),
        opening: body.slice(0, 1500) };
      console.log(`${status.padEnd(8)} ${r.id}  archive: ${r.archive ? "yes" : "NO"}  terms: ${Object.entries(found).map(([t, v]) => (v ? "✓ " : "✗ ") + t).join(" · ")}`);
      if (changed) fs.writeFileSync(fp, JSON.stringify(Array.isArray(raw) ? list : list[0], null, 1) + "\n");
      save();
    }
    if (changed) fs.writeFileSync(fp, JSON.stringify(Array.isArray(raw) ? list : list[0], null, 1) + "\n");
  }
  save();
  console.log(`wrote data/inbox/${month}/link-check.json and _excerpts.json`);
})();
