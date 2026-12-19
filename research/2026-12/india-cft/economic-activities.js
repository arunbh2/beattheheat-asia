// Common Shade Phase 6.0A.1 / 02: the economic-activity reference, read only from the official files.
//   ISIC Rev. 5: UNSD structure file (ISIC_Rev_5_english_structure.csv), titles verbatim.
//   NIC-2025: MoSPI, National Industrial Classification 2025 (All Economic Activities), released November 2025;
//             class and sub-class titles and the PDF page they are printed on; Part III concordance to NIC-2008.
// Only the codes in WANT are written. A code that is not in the official file stops the run: nothing is typed by hand,
// so no code can be invented. The official files stay outside the repository (size and licence); their SHA-256 is
// recorded so a rerun can be compared, and both are staged in data/inbox/2026-12-india-cft/ with their titles as terms.
// Run: ISIC_CSV=<csv> NIC_PAGES=<per-page text JSON of the NIC-2025 PDF> NIC_PDF=<pdf> ISIC_FILE_SHA=... \
//      node research/2026-12/india-cft/economic-activities.js
// Writes data/taxonomy/economic-activities/classifications.json
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const OUT = path.join(__dirname, "..", "..", "..", "data", "taxonomy", "economic-activities", "classifications.json");

// Codes the Phase 6.0A.1 test cases and the end-to-end slice name. A 4-digit code is read in both ISIC Rev. 5 and
// NIC-2025 (NIC-2025 keeps ISIC Rev. 5 classes at four digits); a 6-digit code is a NIC-2025 sub-class only.
const WANT = ["0161", "016102", "2651", "265104", "2750", "275003", "2819", "281902", "2821", "2910", "3312", "3314",
  "3320", "3512", "3600", "4100", "4220", "4321", "4322", "4330", "4719", "4721", "4921", "4922", "492203", "5210",
  "6512", "6520", "7110", "7120", "7210", "7499", "749902", "8130", "8411", "8423", "8430", "8520", "8531", "8610",
  "8699", "8810", "8890"];

const sha = f => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const clean = s => s.replace(/\u01ef|\u02bc/g, "'").replace(/\s+/g, " ").trim();

function readIsic(file) {
  const rows = fs.readFileSync(file, "utf8").split(/\r?\n/).slice(1).filter(Boolean)
    .map(l => { const m = l.match(/^"([^"]*)","(.*)"\s*$/); if (!m) throw new Error("ISIC row not read: " + l); return [m[1], clean(m[2])]; });
  const out = {}; let section = null;
  for (const [code, title] of rows) {
    if (/^[A-Z]$/.test(code)) section = code;
    out[code] = { title, section };
  }
  return out;
}

function readNic(pages) {
  const sub = {}, cls = {}, conc = {};
  // detailed structure: PDF pages 53 to 255 (printed 30 to 231)
  for (let i = 52; i < 255; i++) {
    const L = pages[i].split("\n").map(s => s.trim());
    for (let j = 0; j < L.length; j++) {
      const code = L[j];
      if (!/^\d{4}(\d{2})?$/.test(code)) continue;
      const desc = [];
      for (let k = j + 1; k < L.length && desc.length < 4; k++) {
        const t = L[k];
        if (!t) { if (desc.length) break; continue; }
        if (/^\d{4,6}$/.test(t) || /^This class/.test(t) || /^Group$|^Class|^Sub-Class|^Description/.test(t) || /^\d+\s*$/.test(t)) break;
        desc.push(t);
      }
      if (!desc.length || /^-/.test(desc[0]) || /see \d/.test(desc.join(" "))) continue; // a cross-reference, not the entry
      const rec = { title: clean(desc.join(" ")), pdfPage: i + 1, printedPage: String(i + 1 - 23) };
      const bin = code.length === 6 ? sub : cls;
      if (!bin[code]) bin[code] = rec;
    }
  }
  // Part III concordance: PDF pages 256 to 262, pairs of lines (NIC-2025 code, NIC-2008 code or codes)
  for (let i = 255; i < 262; i++) {
    const L = pages[i].split("\n").map(s => s.trim()).filter(Boolean).filter(s => !/^NIC 20|^Code$|^\d{3}$/.test(s));
    for (let j = 0; j + 1 < L.length; j++) {
      if (/^\d{4}$/.test(L[j]) && /^[\d(p)+ ]+$/.test(L[j + 1]) && /\d{4}/.test(L[j + 1])) {
        let v = L[j + 1]; while (/\+$/.test(v) && j + 2 < L.length && /^[\d(p)+ ]+$/.test(L[j + 2])) { v += L[j + 2]; j++; }
        if (!conc[L[j]]) conc[L[j]] = { nic2008: v.replace(/\s+/g, ""), pdfPage: i + 1 };
        j++;
      }
    }
  }
  return { sub, cls, conc };
}

function main() {
  const { ISIC_CSV, NIC_PAGES, NIC_PDF } = process.env;
  if (!ISIC_CSV || !NIC_PAGES || !NIC_PDF) {
    if (!fs.existsSync(OUT)) { console.error("official files not given and no reference written yet"); process.exit(1); }
    console.log("official files not given: kept", path.relative(process.cwd(), OUT)); return;
  }
  const isic = readIsic(ISIC_CSV), nic = readNic(JSON.parse(fs.readFileSync(NIC_PAGES, "utf8")));
  const missing = [], entries = [];
  for (const code of WANT) {
    if (code.length === 4) {
      const i = isic[code], n = nic.cls[code], c = nic.conc[code];
      if (!i) missing.push("ISIC Rev. 5 " + code); if (!n) missing.push("NIC-2025 class " + code);
      if (!i || !n) continue;
      entries.push({ id: "isic-rev5:" + code, system: "isic", version: "Rev. 5", level: "class", code, section: i.section,
        division: code.slice(0, 2), group: code.slice(0, 3), title: i.title, locator: "structure file, row " + code });
      entries.push({ id: "nic-2025:" + code, system: "nic", version: "2025", level: "class", code, section: i.section,
        division: code.slice(0, 2), group: code.slice(0, 3), title: n.title, locator: "PDF page " + n.pdfPage,
        isic: "isic-rev5:" + code, nic2008: c ? { codes: c.nic2008, partial: /\(p\)/.test(c.nic2008), locator: "Part III concordance, PDF page " + c.pdfPage } : null });
    } else {
      const n = nic.sub[code];
      if (!n) { missing.push("NIC-2025 sub-class " + code); continue; }
      entries.push({ id: "nic-2025:" + code, system: "nic", version: "2025", level: "subclass", code, section: isic[code.slice(0, 4)] ? isic[code.slice(0, 4)].section : null,
        division: code.slice(0, 2), group: code.slice(0, 3), class: "nic-2025:" + code.slice(0, 4), title: n.title, locator: "PDF page " + n.pdfPage });
    }
  }
  if (missing.length) { console.error("not found in the official files, so not written:\n  " + missing.join("\n  ")); process.exit(1); }
  const doc = {
    _meta: {
      what: "Economic-activity classes read from the official files, for the codes Common Shade's taxonomy work names. Not a full copy of either classification.",
      rule: "An activity code is used only if it is here. A heat measure usually spans several activities; the code of the project, the implementer, the supplier and the beneficiary are recorded apart.",
      systems: {
        "isic-rev5": { title: "International Standard Industrial Classification of All Economic Activities, Revision 5", issuer: "United Nations Statistics Division",
          endorsed: "UN Statistical Commission, 54th session (2023)", file: path.basename(ISIC_CSV), sha256: sha(ISIC_CSV), sourceId: "isic-rev5-structure" },
        "nic-2025": { title: "National Industrial Classification 2025 (All Economic Activities)", issuer: "Ministry of Statistics and Programme Implementation, National Statistics Office",
          released: "2025-11", aligned: "ISIC Rev. 5 at the four-digit class", file: path.basename(NIC_PDF), sha256: sha(NIC_PDF), sourceId: "nic-2025" },
        "nic-2008": { title: "National Industrial Classification 2008", issuer: "Ministry of Statistics and Programme Implementation",
          status: "superseded by NIC-2025; its codes appear here only as printed in the NIC-2025 concordance, '(p)' meaning part of the class" }
      },
      frameworkUse: "The Framework of India's Climate Finance Taxonomy (6.4) maps activities to ISIC and/or NIC without naming a version. Both NIC-2025 and its NIC-2008 concordance are kept so either reading is possible."
    },
    entries
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + "\n");
  console.log("economic activities written:", entries.length, "entries from", WANT.length, "codes");
}
if (require.main === module) main();
module.exports = { WANT };
