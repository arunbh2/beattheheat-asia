"use strict";
// One study, counted once. The Evidence map keeps one row per study and cycle, so a study that speaks to two cycles has
// two rows; every headline count reads the distinct studies from here (tools/build-pages.js, tools/build-home.js), and
// tools/check-counts.js counts them again from evidence-map/studies.json.
// Two rows are one study when their titles are the same, when they name one PubMed Central article, or when they share an
// address and one title begins the other.
// A shared address alone is not enough: two chapters of one book can share a book's DOI and still be two studies.
const title = t => String(t || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const address = u => String(u || "").toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[/#?]+$/, "");
const pmc = u => (String(u || "").match(/PMC\d+/i) || [""])[0].toUpperCase();
const same = (a, b) => { const x = title(a.title), y = title(b.title); return x === y || (!!pmc(a.url) && pmc(a.url) === pmc(b.url)) || (!!address(a.url) && address(a.url) === address(b.url) && (x.startsWith(y) || y.startsWith(x))); };
// the first row of each study, in the order given
const distinct = rows => rows.reduce((kept, r) => { if (!kept.some(k => same(k, r))) kept.push(r); return kept; }, []);
module.exports = { distinct, same };
