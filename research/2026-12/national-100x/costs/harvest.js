#!/usr/bin/env node
// Common Shade: the national workbook's unit-cost library (briefs/national-workbook-100x-prompt.md, Phase 2).
// Reads awarded contracts published as open contracting data (OCDS) through the Open Contracting Partnership's data
// registry, keyless, and keeps only awards whose tender title names one item and states how many were bought, so a
// unit price can be read as the award value divided by that count. Nothing is converted between currencies or
// adjusted for inflation; buyers appear as a level of government; suppliers are never named.
//   node research/2026-12/national-100x/costs/harvest.js --fetch   download the registry files into cache/raw (git-ignored)
//                                                                  and write the matched awards to cache/matched.json
//   node research/2026-12/national-100x/costs/harvest.js           rebuild data/static/heat-unit-costs-<country>.json
//                                                                  from cache/matched.json only (what reproduce.js reruns)
// A unit cost shows a median only where one item, one country and one year band hold three or more awards; otherwise
// each award is listed. Each output file stays under 100 KB.
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib"), readline = require("readline");
const ROOT = path.join(__dirname, "..", "..", "..", "..");
const DIR = __dirname, RAW = path.join(DIR, "cache", "raw"), MATCHED = path.join(DIR, "cache", "matched.json");
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const REG = "https://data.open-contracting.org/en/publication/";

// The registry publications read, each with its licence as the registry page states it (staged as nw-ocds-<pub>).
const FEEDS = [
  { pub: 77, country: "india", source: "nw-ocds-77", publisher: "CivicDataLab (Himachal Pradesh e-procurement)", licence: "Creative Commons Attribution 4.0 International (CC BY 4.0)", files: ["full.jsonl.gz"], level: () => "State government department" },
  { pub: 131, country: "india", source: "nw-ocds-131", publisher: "Assam State Government Finance Department", licence: "Government Open Data License - India", files: ["full.jsonl.gz"], level: () => "State government department" },
  { pub: 101, country: "indonesia", source: "nw-ocds-101", publisher: "Indonesia Corruption Watch (opentender.net)", licence: "Open Data Commons Open Database License (ODbL)", files: ["2021.jsonl.gz", "2022.jsonl.gz", "2023.jsonl.gz"],
    level: b => /\bprovinsi\b/i.test(b) ? "Provincial government" : /\bkota\b/i.test(b) ? "City government" : /\bkab(upaten)?\b\.?/i.test(b) ? "District (regency) government" : "National government or other public body" }
];

// Items: one row per kind of thing a heat plan budgets, read only where the title holds a count of that thing.
const ITEMS = [
  { id: "hand-pump", country: "india", name: "Hand pump installed (a drinking water point)", unit: "per hand pump",
    match: /hand\s*-?\s*pumps?/i, skip: /repair|maint|spare|rejuven|ring\s*well|solar|platform|lift\s*water|supply\s*scheme|tube\s*well|flushing|re-?boring|dismantl/i,
    count: [/\b(?:installation|providing)\s*of\s*(\d{1,3})\s*nos?\b/i, /\btotal\s*(\d{1,3})\s*nos?\.?\s*(?:of\s*)?(?:deep\s*well\s*)?hand\s*-?\s*pumps?/i, /\b(\d{1,3})\s*nos?\.?\s*(?:of\s*)?(?:deep\s*well\s*)?hand\s*-?\s*pumps?/i, /\b(\d{1,3})\s*nos?\.?\s*india\s*mark/i] },
  { id: "borehole", country: "indonesia", name: "Borehole built for water (sumur bor)", unit: "per borehole",
    match: /sumur\s*bor/i, skip: /perencanaan|pengawasan|\bDED\b|konsultan|supervisi|jaringan\s*pipa|\bSPAM\s*JP\b|rehab|pemeliharaan|kajian|studi|survey|survei|pipa|serta|\bJIAT\b|irigasi/i,
    count: [/\b(\d{1,3})\s*(?:unit|titik)\b/i] }
];

const yearOf = r => { const d = (r.awards && r.awards[0] && r.awards[0].date) || (r.tender && r.tender.tenderPeriod && r.tender.tenderPeriod.startDate) || r.date || ""; const y = +String(d).slice(0, 4); return y >= 2000 && y <= 2100 ? y : null; };

async function fetchFeeds() {
  fs.mkdirSync(RAW, { recursive: true });
  const out = [];
  for (const f of FEEDS) for (const name of f.files) {
    const file = path.join(RAW, `${f.pub}-${name}`);
    if (!fs.existsSync(file)) {
      const r = await fetch(`${REG}${f.pub}/download?name=${name}`, { headers: { "user-agent": UA } });
      if (!r.ok) throw new Error(`registry ${f.pub} ${name}: HTTP ${r.status}`);
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    }
    const rl = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()), crlfDelay: Infinity });
    for await (const line of rl) {
      if (!line.trim()) continue;
      const rec = JSON.parse(line), r = rec.compiledRelease || rec, t = r.tender || {}, title = String(t.title || "").replace(/\s+/g, " ").trim();
      const aw = (r.awards || []).filter(a => a.value && a.value.amount > 0);
      if (!title || aw.length !== 1) continue;            // one award, so the value belongs to this tender alone
      for (const it of ITEMS.filter(i => i.country === f.country)) {
        if (!it.match.test(title) || it.skip.test(title)) continue;
        const m = it.count.map(re => title.match(re)).find(Boolean); if (!m) continue;
        const n = +m[1]; if (!(n >= 1 && n <= 500)) continue;
        out.push({ item: it.id, country: f.country, pub: f.pub, ocid: r.ocid, title, count: n, amount: aw[0].value.amount, currency: aw[0].value.currency, year: yearOf(r), level: f.level((r.buyer && r.buyer.name) || "") });
      }
    }
  }
  out.sort((a, b) => a.item.localeCompare(b.item) || a.ocid.localeCompare(b.ocid));
  fs.writeFileSync(MATCHED, JSON.stringify({ about: "Awards matched by harvest.js from the OCDS registry files named in FEEDS; the cached input reproduce.js reruns. Supplier names are not kept.", read: new Date().toISOString().slice(0, 10), awards: out }, null, 1) + "\n");
  console.log(`matched ${out.length} awards`);
}

const median = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const band = y => y == null ? "year not stated" : `${y - (y % 3)}-${y - (y % 3) + 2}`;   // three-year bands, fixed edges
const round = x => Math.round(x);                                                          // whole currency units, as published amounts are

function build(matched) {
  const files = {};
  for (const country of [...new Set(ITEMS.map(i => i.country))].sort()) {
    const items = ITEMS.filter(i => i.country === country).map(it => {
      const aw = matched.awards.filter(a => a.item === it.id && a.country === country).map(a => ({ ...a, unit_price: round(a.amount / a.count) }));
      const groups = {};
      for (const a of aw) (groups[`${a.currency} ${band(a.year)}`] = groups[`${a.currency} ${band(a.year)}`] || []).push(a);
      const ranges = Object.entries(groups).sort().map(([k, g]) => {
        const p = g.map(a => a.unit_price), [currency, ...yb] = k.split(" ");
        return { currency, years: yb.join(" "), awards: g.length, median: g.length >= 3 ? round(median(p)) : null, low: Math.min(...p), high: Math.max(...p),
          list: g.length >= 3 ? undefined : g.map(a => ({ unit_price: a.unit_price, count: a.count, year: a.year, level: a.level, ocid: a.ocid })) };
      });
      return { id: it.id, name: it.name, unit: it.unit, awards: aw.length, ranges, records: aw.map(a => ({ ocid: a.ocid, pub: a.pub, year: a.year, level: a.level, count: a.count, amount: a.amount, currency: a.currency, unit_price: a.unit_price, title: a.title })) };
    });
    const feeds = FEEDS.filter(f => f.country === country).map(f => ({ source: f.source, publisher: f.publisher, licence: f.licence, url: `${REG}${f.pub}` }));
    files[country] = { about: "Unit costs read from awarded public contracts published as open contracting data: the award value divided by the count the tender title states. A reference for a team to accept, change or ignore, never a default, a price list or a quote. Nothing is converted between currencies or adjusted for inflation. A median shows only where three or more awards share an item, currency and three-year band. Buyers are shown as a level of government; suppliers are not named.",
      method: "research/2026-12/national-100x/costs/harvest.js (rerun by reproduce.js)", country, feeds, items };
  }
  return files;
}

function write(files) {
  for (const [c, d] of Object.entries(files)) {
    const f = path.join(ROOT, "data", "static", `heat-unit-costs-${c}.json`), s = JSON.stringify(d, null, 1) + "\n";
    if (Buffer.byteLength(s) > 100 * 1024) throw new Error(`${f} is over 100 KB`);
    fs.writeFileSync(f, s);
    console.log(`  ${path.relative(ROOT, f)}: ${d.items.map(i => `${i.id} ${i.awards} awards`).join(", ")}`);
  }
}

module.exports = { build, FEEDS, ITEMS, MATCHED };
if (require.main === module) (async () => {
  if (process.argv.includes("--fetch")) await fetchFeeds();
  write(build(JSON.parse(fs.readFileSync(MATCHED, "utf8"))));
})().catch(e => { console.error(e.message); process.exit(1); });
