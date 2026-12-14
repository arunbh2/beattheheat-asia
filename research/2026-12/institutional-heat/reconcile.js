#!/usr/bin/env node
// Reconciles each report's in-text author-year citations with its printed reference list, in both directions,
// and writes the occurrence ledger (ledger-<key>.json): one row per citation found in the body, with its
// printed page, PDF page and the reference entry it resolves to (or "unresolved").
//   node research/2026-12/institutional-heat/reconcile.js <dir of per-page -layout text, p<N>.txt> wp|bh
// The per-page text stays outside the repository; only the ledger and its counts are kept here.
"use strict";
const fs = require("fs"), path = require("path");
const [dir, key] = process.argv.slice(2);
const CFG = { wp: { body: [13, 68], off: 12 }, bh: { body: [15, 90], off: 14 } }[key];
const refs = JSON.parse(fs.readFileSync(path.join(__dirname, `refs-${key}.json`), "utf8"));
const fold = s => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
// a reference's citation key: first author's surname (or the body's name) + year label
function surname(a) {
  const acr = a.match(/\(([A-Z][A-Za-z-]{1,12})\)/);                     // "Asian Development Bank (ADB)" is cited as ADB
  const first = a.split(/,| and | et al/)[0].trim();
  return { name: fold(first.split(" ").length > 3 ? first : first.replace(/^(de|van|von|da) /i, m => m)), acr: acr ? fold(acr[1]) : "", whole: fold(a.replace(/\(.*?\)/g, "")) };
}
const R = refs.map(r => Object.assign({}, r, surname(r.author)));
// Settled by reading the page: text that is not a citation, a citation whose year or spelling differs from its
// entry (resolved to that entry, flagged), and works cited in the body that the reference list does not hold.
const ADJ = {
  wp: { not: /^(Issued|The|Their|Children|Year|Southeast|February|In April|India|Making Cities)/, differs: { "Clarke et al. 2023": null, "Shaw et al. 2024": 145, "Vries et al. 2024": 36, "Knowlton et al. 2024": 84, "Webster 2023": 174, "Kath et al. 2021": 80, "Vliet et al. 2023": 163, "Vliet 2023": 163, "TERI 2017": 154, "WEF 2024": 182 }, absent: ["ILO 2024", "Clarke et al. 2023"] },
  bh: { not: /^(Average Daily|The 2015|Country City|Lao PDR|Mean April|ADB’s Strategy|Strategy 2030)/, differs: { "Qui and Yan 2020": 149, "Watts et al. 2020": 194, "Borthakur, 2021": 16, "Sett and Sahu 2019": 162, "Hebbert (2014": 66, "Chu 2018": 33, "IPCC 2022": 75, "UN DESA 2018": 186, "Zscheischler et al. 2017": 211, "Foster et al. 2021": null, "Foster et al. (2021": null }, absent: ["Imran and Mehmood 2020", "NWS 2020", "WHO 2015", "Barrett et al. 2016", "Rothfusz 1990", "Yaglou and Minard 1957", "Lemke and Kjellstrom (2012", "Lemke and Kjellstrom 2012", "ISO 2017", "NIOSH 2016", "Foster et al. 2021", "Foster et al. (2021", "Havenith and Fiala 2015"] },
}[key];
const occ = []; const PAT = /([A-Z][\p{L}'’\-]+(?: [A-Z][\p{L}'’\-]+){0,6}?)(?:,? et al\.?|,? and [A-Z][\p{L}'’\-]+(?:,? and [A-Z][\p{L}'’\-]+)?|,? [A-Z][\p{L}'’\-]+, and [A-Z][\p{L}'’\-]+)?,? \(?((?:19|20)\d\d[a-z]?)(?=[);,:\s])/gu;
for (let p = CFG.body[0]; p <= CFG.body[1]; p++) {
  const f = path.join(dir, `p${p}.txt`); if (!fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, "utf8").replace(/-\n\s*/g, "-").replace(/\s+/g, " ");
  let m; while ((m = PAT.exec(t))) {
    const who = m[1], year = m[2], fw = fold(who.split(" ").slice(-1)[0]), fa = fold(who);
    if (/^(In|By|Since|From|During|Until|Between|Before|After|January|February|March|April|May|June|July|August|September|October|November|December|Figure|Table|Box|SSP|RCP|Phase|Report|Summer|Winter)$/.test(who.split(" ")[0]) && !/ et al| and /.test(m[0])) continue;
    let hit = R.find(r => String(r.year_label) === year && (r.name === fw || r.name === fa || r.acr === fa || r.acr === fw || r.whole.startsWith(fa) || (fa.length > 6 && r.whole.includes(fa))));
    // a co-author or a surname with a particle ("Perez" for "Coughlan de Perez", "Peng" for "Anderson, Bell, and Peng")
    if (!hit && fw.length > 3) { const c = R.filter(r => String(r.year_label) === year && r.whole.includes(fw)); if (c.length === 1) hit = c[0]; }
    const as = m[0].replace(/^\(/, ""); let rel = hit ? "cites" : "unresolved", ref = hit ? hit.n : null;
    if (!hit && ADJ.not.test(as)) continue;                                   // a date or a heading, not a citation
    if (!hit && ADJ.differs[as]) { ref = ADJ.differs[as]; rel = "cites (year or spelling differs from the entry)"; }
    else if (!hit && ADJ.absent.includes(as)) rel = "cited in the body, absent from the reference list";
    occ.push({ printed_page: p - CFG.off, pdf_page: p, cited_as: as, ref, relationship: rel });
  }
}
const cited = new Set(occ.filter(o => o.ref).map(o => o.ref));
const left = occ.filter(o => o.relationship === "unresolved");
if (left.length) { console.error("unsettled:", left.map(o => o.cited_as).join(" | ")); process.exitCode = 1; }
const out = { about: "Occurrence ledger: one row per author-year citation found in the body of the report, resolved to the printed reference entry (ref = its n in refs-" + key + ".json). Rows marked unresolved are text that looks like a citation and matched no entry: some are dates or names in running text; each was looked at (see README).", occurrences: occ, refs_never_matched: R.filter(r => !cited.has(r.n)).map(r => ({ n: r.n, author: r.author, year: r.year_label })) };
fs.writeFileSync(path.join(__dirname, `ledger-${key}.json`), JSON.stringify(out, null, 1) + "\n");
console.log(`${key}: ${occ.length} citation occurrences in the body; ${occ.filter(o => o.ref).length} resolved to ${cited.size} of ${R.length} entries; ${occ.filter(o => o.relationship.startsWith("cited in the body")).length} cite works absent from the list; ${occ.filter(o => /differs/.test(o.relationship)).length} differ in year or spelling from their entry; ${out.refs_never_matched.length} entries matched by no body citation`);
