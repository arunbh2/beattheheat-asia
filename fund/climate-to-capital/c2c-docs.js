/* Common Shade: Climate to Capital, the project pack (window.CS_C2C_DOCS; module.exports in Node for the checks).
   Builds every downloadable file for one project document from the engine's results, the reader's own words
   (doc.memo) and, for a teaching case, the case's illustrative words. Loaded only when a reader asks for a file.
     files(doc, words, scenario)  [{name, data, kind, note}] : proposition (DOCX and print HTML), memo (DOCX),
                                  pitch (PPTX, 8 slides with presenter notes), workbook (XLSX), registers (CSV), JSON
     pack(doc, words, scenario)   one ZIP with every file and a manifest of versions and limitations
     findings(doc, scenario)      the result sentences every file repeats, so no file can differ from the page
   A section with no words stays "Not yet written." Nothing is invented to fill it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./c2c-core.js"), require("./c2c-export.js"));
  else root.CS_C2C_DOCS = factory(root.CS_C2C, root.CS_C2C_EXPORT);
})(typeof self !== "undefined" ? self : this, function (C, E) {
  "use strict";
  var F = function (x) { return C.fmt(x); };
  function stamp(doc) { var s = JSON.stringify((doc.inputs || []).map(function (i) { return [i.id, i.value]; })), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function scen(doc, id) { var s = (doc.scenarios || []).filter(function (x) { return x.id === id; })[0]; return s ? s.label || s.id : "Base (no overrides)"; }
  function minD(r) { return r.dscr && r.dscr.ok ? r.dscr.rows.filter(function (x) { return typeof x.value === "number"; }).map(function (x) { return x.value; }) : []; }
  function state(r) { return r && r.ok ? null : (r ? (r.state === "unavailable" ? "Not available: " : r.state === "ambiguous" ? "Ambiguous: " : "Not applicable: ") + r.reason : "Not available."); }

  // the result sentences, in words, for the stated entity, scenario and rate
  function findings(doc, scenario) {
    var r = C.results(doc, scenario), out = [];
    if (!r.ok) return [state(r)];
    var cur = doc.currency || "currency not stated", ent = doc.entity || "the entity";
    out.push("Scenario: " + scen(doc, scenario) + ". Entity: " + ent + ". Horizon: " + r.ev.T + " years. Discount rate: " + (r.ev.rate * 100).toFixed(2) + "% (" + (doc.mode === "own" ? "entered by the team" : "illustrative") + ").");
    out.push(r.npv.ok ? "Net present value of pre-finance cash for " + ent + ": " + F(r.npv.value) + " " + cur + ". A negative figure for a public body describes spending, not a judgement of worth." : "Net present value: " + state(r.npv));
    var g = r.gap.slice(1).filter(function (x) { return x !== null; });
    if (g.length) { var mx = Math.max.apply(null, g); out.push(mx > 0 ? "Annual operating gap (running cost less the budget line, before any charge): up to " + F(mx) + " " + cur + " a year." : "No annual operating gap: running cost is covered in every year, with at least " + F(-mx) + " " + cur + " to spare."); }
    out.push(r.irr.ok ? "Internal rate of return: " + (r.irr.value * 100).toFixed(2) + "% a year." : "Internal rate of return: " + state(r.irr));
    out.push(r.payback.ok ? "Simple payback: " + r.payback.value.toFixed(2) + " years (it leaves out the timing of money and what happens afterwards)." : "Payback: " + state(r.payback));
    if (r.dscr) { var d = minD(r); if (d.length) out.push("Lowest debt service cover ratio: " + Math.min.apply(null, d).toFixed(2) + (Math.min.apply(null, d) < 1 ? " (below 1: operations cannot meet the payments due in that year)." : ".")); }
    if (r.costPerUnit) out.push(r.costPerUnit.ok ? "Present cost per discounted unit of service: " + C.fmt(r.costPerUnit.value, { dp: 2 }) + " " + cur + " per " + (doc.outcomeUnit || "unit of service") + "." : "Cost per unit: " + state(r.costPerUnit));
    return out;
  }

  function memoText(doc, words, key) {
    var own = doc.memo && doc.memo[key];
    if (own) return { text: own, label: "" };
    var ill = words && words.memo && words.memo[key];
    if (ill) return { text: ill, label: "Illustrative teaching text" };
    return { text: (words && words.missing) || "Not yet written.", label: "Missing" };
  }

  function header(doc, words, scenario, compact) {
    var lab = words && words.labels ? words.labels : {}, modes = lab.modes || {};
    var stale = doc.memo && doc.memo.stamp && doc.memo.stamp !== stamp(doc);
    return [
      { label: (modes[doc.mode] || doc.mode || "Own project") + " · " + (lab.pilot || "Educational pilot.") },
      compact ? { p: "Scenario: " + scen(doc, scenario) + ". Currency: " + (doc.currency || "currency not stated") + ". Price basis: " + (doc.priceDate || "not stated") + ". Horizon: " + (C.inputMap(doc).horizon || "not stated") + " years. Model " + C.VERSION + "." } : { table: [["Scenario", scen(doc, scenario)], ["Currency", doc.currency || "currency not stated"], ["Price basis", doc.priceDate || "Not stated"], ["Horizon", String(C.inputMap(doc).horizon || "Not stated") + " years"], ["Model version", C.VERSION + " (format " + C.FORMAT + " v" + C.SCHEMA + ")"]] }
    ].concat(stale ? [{ label: "The inputs changed after this text was written. Review the narrative before using it." }] : []);
  }

  function proposition(doc, words, scenario) {
    var p = (words && words.proposition) || {}, own = (doc.memo && doc.memo.proposition) || null, fields = (words && words.fields) || [];
    var blocks = [{ h: 1, text: (doc.title || "My project") + ": financing proposition" }].concat(header(doc, words, scenario, true));
    var rows = [["Field", "Text"]], ill = false;
    fields.forEach(function (f) {
      var k = "p_" + f.toLowerCase().replace(/[^a-z0-9]+/g, "_"), v = doc.memo && doc.memo[k];
      if (!v && p[f]) ill = true;
      rows.push([f, v || p[f] || (words && words.missing) || "Not yet written."]);
    });
    if (ill) blocks.push({ label: "Text not written by the team is illustrative teaching text" });
    blocks.push({ table: rows, head: true });
    blocks.push({ h: 2, text: "Results from the model" }); findings(doc, scenario).slice(0, 3).forEach(function (s) { blocks.push({ p: s }); });
    return blocks;
  }

  function memo(doc, words, scenario) {
    var blocks = [{ h: 1, text: (doc.title || "My project") + ": investment memorandum" }].concat(header(doc, words, scenario));
    blocks.push({ h: 2, text: "Committee view" });
    var dec = doc.decisionChoice ? (words.labels.decisions || {})[doc.decisionChoice] : null;
    blocks.push({ p: "Decision recorded: " + (dec || "Not yet recorded.") });
    findings(doc, scenario).slice(0, 3).forEach(function (s) { blocks.push({ p: s }); });
    (words.sections || []).forEach(function (s) {
      blocks.push({ h: 2, text: s.title });
      if (s.auto) { findings(doc, scenario).forEach(function (x) { blocks.push({ p: x }); }); return; }
      var m = memoText(doc, words, s.key); if (m.label) blocks.push({ label: m.label }); blocks.push({ p: m.text });
    });
    blocks.push({ h: 2, text: "Appendix A: cash flows by line item" });
    var r = C.results(doc, scenario);
    if (r.ok) { var head = ["Line item", "Ledger", "Kind"]; for (var t = 0; t <= r.ev.T; t++) head.push("Year " + t); blocks.push({ table: [head].concat(r.ev.rows.map(function (x) { return [x.label || x.id, x.ledger, x.kind].concat(x.values.map(function (v) { return v === null ? "blank" : F(v); })); })), head: true }); }
    else blocks.push({ p: state(r) });
    var reg = function (title, list, cols) { blocks.push({ h: 2, text: title }); if (!list || !list.length) { blocks.push({ p: "None recorded." }); return; } blocks.push({ table: [cols].concat(list.map(function (x) { return cols.map(function (c) { return x[c.toLowerCase()] == null ? "" : String(x[c.toLowerCase()]); }); })), head: true }); };
    reg("Appendix B: risks", doc.risks, ["Kind", "Risk", "Owner", "Control", "Residual"]);
    reg("Appendix C: challenge log", doc.challenges, ["Perspective", "Question", "Answer", "Status", "Kind"]);
    reg("Appendix D: indicators", doc.indicators, ["Name", "Definition", "Baseline", "Method", "Role", "Trigger"]);
    var acc = (doc.ai || []).filter(function (a) { return a.status === "accepted"; });
    reg("Appendix E: verified findings from the AI and evidence register (accepted only)", acc, ["Claim", "Source", "Check", "Reviewer"]);
    if (doc.revisions && doc.revisions.length) reg("Appendix F: revisions", doc.revisions, ["Date", "What", "From", "To", "Why"]);
    return blocks;
  }

  function slides(doc, words, scenario) {
    var r = C.results(doc, scenario), out = (words.slides || []).map(function (s) { return { title: s.title, bullets: (s.bullets || []).slice(0, 4).filter(Boolean), notes: s.notes || "" }; });
    while (out.length < 8) out.push({ title: "Slide " + (out.length + 1), bullets: [], notes: "" });
    out = out.slice(0, 8);
    var own = doc.memo || {}, keys = ["decision", "baseline", "delivery", null, "financing", "risk", "outcomes", "next90"];
    keys.forEach(function (k, i) { if (k && own[k]) out[i].bullets = [own[k].slice(0, 400)]; });
    var tb = [["Result", "Value"]];
    if (r.ok) {
      tb.push(["NPV at " + (r.ev.rate * 100).toFixed(0) + "%", r.npv.ok ? F(r.npv.value) + " " + (doc.currency || "currency not stated") : "Not available"]);
      var g = r.gap.slice(1).filter(function (x) { return x !== null; }); if (g.length) tb.push(["Largest annual gap", Math.max.apply(null, g) > 0 ? F(Math.max.apply(null, g)) : "None"]);
      if (r.dscr) { var d = minD(r); if (d.length) tb.push(["Lowest cover ratio", Math.min.apply(null, d).toFixed(2)]); }
      tb.push(["Scenario", scen(doc, scenario)]);
    } else tb.push(["Model", "Not available"]);
    out[3].table = tb;
    out.forEach(function (s) { if (!s.bullets.length && !s.table) s.bullets = [(words && words.missing) || "Not yet written."]; s.table = s.table || null; });
    return out;
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function html(title, blocks) {
    var body = blocks.map(function (b) {
      if (b.h) return "<h" + (b.h + 0) + ">" + esc(b.text) + "</h" + b.h + ">";
      if (b.label) return '<p class="l">' + esc(b.label) + "</p>";
      if (b.table) return "<table>" + b.table.map(function (r, i) { var t = i === 0 && b.head ? "th" : "td"; return "<tr>" + r.map(function (c) { return "<" + t + ">" + esc(c) + "</" + t + ">"; }).join("") + "</tr>"; }).join("") + "</table>";
      return "<p>" + esc(b.p) + "</p>";
    }).join("\n");
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + '</title><style>@page{size:A4;margin:16mm}body{font:11pt/1.45 system-ui,sans-serif;color:#16202B;max-width:44em;margin:2em auto;padding:0 1em}h1{font-size:18pt}h2{font-size:12pt;margin:1.2em 0 .3em}.l{font-size:9pt;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#5A6470}table{border-collapse:collapse;width:100%;font-size:10pt}td,th{border-bottom:1px solid #E6DFD4;padding:3px 6px;text-align:left;vertical-align:top}footer{margin-top:2em;font-size:9pt;color:#5A6470}</style></head><body>\n' + body + "\n<footer>" + esc(E.LABEL) + "</footer>\n<p><small>To make a PDF, use your browser's Print / Save as PDF.</small></p></body></html>\n";
  }

  function files(doc, words, scenario) {
    words = words || {}; scenario = scenario || "base";
    var t = doc.title || "My project", p = proposition(doc, words, scenario), m = memo(doc, words, scenario);
    return [
      { name: "proposition.docx", data: E.docx(t + ": financing proposition", p), kind: "Word document", note: "One-page financing proposition, editable." },
      { name: "proposition.html", data: html(t + ": financing proposition", p), kind: "Web page", note: "Print-ready proposition: open it and use Print / Save as PDF." },
      { name: "investment-memo.docx", data: E.docx(t + ": investment memorandum", m), kind: "Word document", note: "Investment memorandum with a committee view and appendices, editable." },
      { name: "pitch.pptx", data: E.pptx(t + ": pitch", slides(doc, words, scenario)), kind: "PowerPoint presentation", note: "Eight editable slides with presenter notes for a five-minute pitch." },
      { name: "workbook.xlsx", data: E.xlsx(doc, { scenario: scenario }).bytes, kind: "Excel workbook", note: "Inputs, scenarios, cash flows, ledgers, debt, treasury, sources and uses, sensitivity and summary, with live formulas." }
    ].concat(E.csvs(doc, scenario).map(function (f) { return { name: "csv/" + f.name, data: f.data, kind: "CSV", note: "Register" }; }))
      .concat([{ name: "project.json", data: E.json(doc), kind: "JSON", note: "The whole project, versioned, for re-import." }]);
  }

  function manifest(doc, list, scenario) {
    return JSON.stringify({ format: "common-shade-climate-to-capital-pack", version: 1, model: C.VERSION, project: { title: doc.title || "My project", mode: doc.mode, scenario: scenario, currency: doc.currency || "currency not stated", priceBasis: doc.priceDate || "", horizon: C.inputMap(doc).horizon || null },
      files: list.map(function (f) { return { name: f.name, kind: f.kind, note: f.note, bytes: typeof f.data === "string" ? E.utf8(f.data).length : f.data.length, crc32: E.crc32(typeof f.data === "string" ? E.utf8(f.data) : f.data).toString(16) }; }),
      limitations: [E.LABEL, "Sections marked 'Not yet written.' are missing; nothing was invented to fill them.", "Text marked 'Illustrative teaching text' comes from a fictional case.", "Only accepted entries of the AI and evidence register appear as findings.", "Generated in the reader's browser; nothing was sent anywhere."] }, null, 2);
  }

  function pack(doc, words, scenario) {
    var list = files(doc, words, scenario);
    return E.zip(list.concat([{ name: "manifest.json", data: manifest(doc, list, scenario || "base") }]));
  }

  return { files: files, pack: pack, findings: findings, stamp: stamp, html: html, proposition: proposition, memo: memo, slides: slides };
});
