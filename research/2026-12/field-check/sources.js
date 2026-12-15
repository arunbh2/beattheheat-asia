// Phase 5.4 ("What should we check on the ground?"): the five documents the owner shared on 14 December 2026.
// One record per document: its id, the address readers are given, the licence as the document states it, and the
// SHA-256 of the copy that was read (the PDFs themselves stay out of the repository and off the site).
// `reuse` says what Common Shade may do with the document's words; `exports` says whether a claim from it may travel
// in CC BY exports, open data and AI feeds (CEEW's report is CC BY-NC 4.0, so it may not).
"use strict";
const DOCS = [
  { doc: "A", id: "gc-ceew-hri", alias: "fo-ceew-hri", title: "How Extreme Heat is Impacting India: Assessing District-level Heat Risk", sha256: "8034049cdb4a9727688eb7d4ecb00841aa02592522d0564a8899816592a97151",
    publisher: "Council on Energy, Environment and Water (CEEW)", year: 2025, date: "2025-05", kind: "report",
    url: "https://www.ceew.in/sites/default/files/ceew-madrehow-extreme-heat-is-impacting-india-final-web-file.pdf",
    read: "https://www.ceew.in/publications/mapping-climate-risks-and-impacts-of-extreme-heatwave-disaster-in-indian-districts",
    pages: 68, licence: "CC BY-NC 4.0", reuse: "short quotation with credit; non-commercial", exports: false },
  { doc: "B", id: "gc-chaitra", title: "CHAITRA - City Heat Action Intelligence and Risk Atlas: scaling data-driven heat action planning", sha256: "98a65eb053ce7e1b5467cd696949f79f73a96a95822bdfca840ff2925aa3dc06",
    publisher: "India Energy and Climate Center, UC Berkeley", year: 2026, date: "2026-09", kind: "report",
    url: "https://iecc.gspp.berkeley.edu/wp-content/uploads/2026/09/IECC-CHAITRA-Report-SEP-26-web-FINAL.pdf",
    read: "https://iecc.gspp.berkeley.edu/resources/heat-action-planning-chaitra/", pages: 45,
    licence: "not stated in the document", reuse: "short quotation with credit; tables and figures not reproduced", exports: false },
  { doc: "C", id: "gc-ehin", title: "EHI-N*: A Modified Extended Heat Index for Laboring Populations", sha256: "2e0be1c489719f3ee2069a44d8218f0cf9ea8ad96324cf8927adff2d7398c620",
    publisher: "India Energy and Climate Center, UC Berkeley", year: 2026, date: "2026-09", kind: "working paper",
    url: "https://iecc.gspp.berkeley.edu/wp-content/uploads/2026/09/IECC-EHI-N-Tech-ReportSEP26-Web.pdf",
    read: "https://iecc.gspp.berkeley.edu/resources/heat-stress-monitoring/", pages: 69,
    licence: "not stated in the document", reuse: "short quotation with credit; zone tables and time-to-temperature tables not reproduced", exports: false },
  { doc: "D", id: "gc-khanduri", title: "Extreme heat events increase stroke risk among India's older adults: evidence from longitudinal ageing study in India", sha256: "36b29746781e672017201116bc011466cf59f6c6bdeac32e36d41a77e56e5a2a",
    publisher: "Environmental Research: Health (IOP Publishing)", year: 2026, date: "2026", kind: "study", doi: "10.1088/2752-5309/ae4b60",
    url: "https://api.crossref.org/works/10.1088/2752-5309/ae4b60",
    read: "https://iopscience.iop.org/article/10.1088/2752-5309/ae4b60", pages: 15, checked: "the abstract registered with Crossref (the publisher refuses automated reads)",
    licence: "CC BY 4.0", reuse: "reuse with credit", exports: true },
  { doc: "E", id: "gc-critical", title: "Critical Perspectives on Extreme Heat in India", sha256: "3dd43e0271fade4b38e5e5e767cfd5f1421d133cfeeb46072dfd8f9f71d93ee8",
    publisher: "Salata Institute for Climate and Sustainability, Harvard University", year: 2026, date: "2026-04", kind: "report",
    url: "https://clje.law.harvard.edu/app/uploads/2026/04/April-2026-Critical-Perspectives-on-Extreme-Heat-in-India_web.pdf",
    read: "https://salatainstitute.harvard.edu/rethinking-how-india-adapts-to-extreme-heat/", pages: 56,
    licence: "not stated in the document", reuse: "short quotation with credit to the chapter's authors", exports: false },
];
// Companion addresses staged so each tool the reports describe is checked on its own page (never assumed live).
const EXTRA = [
  { id: "gc-shram", doc: "C", title: "SHRAM: heat stress monitoring for outdoor workers", publisher: "India Energy and Climate Center, UC Berkeley", year: 2026, kind: "tool", url: "https://shram.info/" },
];
module.exports = { DOCS, EXTRA, byDoc: d => DOCS.find(x => x.doc === d) };
