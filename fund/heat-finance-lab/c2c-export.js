/* Common Shade: the Heat Finance Lab, the downloadable files (window.CS_C2C_EXPORT; module.exports in Node for the checks).
   Loaded only when a reader asks for a file. Real document packages, written by hand with no library:
     zip(files)            a ZIP archive (stored entries, CRC-32), as a Uint8Array
     xlsx(doc, opt)        a workbook whose results are spreadsheet formulas over its own input cells (no macros, no links)
     docx(title, blocks)   a Word document (headings, paragraphs, tables, a footer with the labels)
     pptx(slides)          an eight-slide presentation with editable text and tables and presenter notes
     csvs(doc), json(doc)  registers as CSV, the project as versioned JSON
     pack(doc, words)      every file above plus a manifest, as one ZIP
   Text from the reader is escaped for XML and neutralised for spreadsheets (cellText); numbers stay numbers. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./c2c-core.js"));
  else root.CS_C2C_EXPORT = factory(root.CS_C2C);
})(typeof self !== "undefined" ? self : this, function (C) {
  "use strict";
  // ---------- bytes and ZIP ----------
  function utf8(s) { if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(s); return Uint8Array.from(Buffer.from(s, "utf8")); }
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  // files: [{name, data: string | Uint8Array}]; fixed date (1 January 2026) so the same content gives the same bytes
  function zip(files) {
    var parts = [], central = [], off = 0, DT = 0x0000, DD = ((2026 - 1980) << 9) | (1 << 5) | 1;
    files.forEach(function (f) {
      var name = utf8(f.name), data = typeof f.data === "string" ? utf8(f.data) : f.data, crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, DT, true); h.setUint16(12, DD, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, DT, true); c.setUint16(14, DD, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var csize = central.reduce(function (s, x) { return s + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]), len = all.reduce(function (s, x) { return s + x.length; }, 0), out = new Uint8Array(len), p = 0;
    all.forEach(function (x) { out.set(x, p); p += x.length; });
    return out;
  }
  var X = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ""); };
  var LABEL = "Educational pilot. Illustrative figures are invented exercises, not prices, benchmarks or lender terms. Not financial, tax or legal advice; local review is needed before any real decision.";

  // ---------- XLSX ----------
  function colName(n) { var s = ""; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function ref(c, r, abs) { return abs ? "$" + colName(c) + "$" + r : colName(c) + r; }
  // a sheet is built cell by cell: {r, c, v (number|string|null), f (formula without "="), s (style index)}
  function Sheet(name) { this.name = name; this.cells = {}; this.widths = {}; this.maxR = 0; this.maxC = 0; }
  Sheet.prototype.set = function (r, c, o) { this.cells[r + ":" + c] = o; if (r > this.maxR) this.maxR = r; if (c > this.maxC) this.maxC = c; return ref(c, r); };
  Sheet.prototype.text = function (r, c, s, st) { return this.set(r, c, { v: C.cellText(s), t: "s", s: st || 0 }); };
  Sheet.prototype.num = function (r, c, n, st) { return this.set(r, c, { v: n, t: "n", s: st == null ? 2 : st }); };
  var NOCACHE = false;   // the parity check writes formulas without cached results, so the other engine has to calculate them
  Sheet.prototype.fx = function (r, c, f, cached, st) { return this.set(r, c, { f: f, v: NOCACHE ? undefined : cached, t: typeof cached === "string" ? "str" : "n", s: st == null ? 2 : st }); };
  Sheet.prototype.xml = function () {
    var rows = [], self = this;
    for (var r = 1; r <= this.maxR; r++) {
      var cs = [];
      for (var c = 0; c <= this.maxC; c++) {
        var o = this.cells[r + ":" + c]; if (!o) continue; var a = ref(c, r), st = o.s ? ' s="' + o.s + '"' : "";
        if (o.f) cs.push('<c r="' + a + '"' + st + (o.t === "str" ? ' t="str"' : "") + "><f>" + X(o.f) + "</f>" + (o.v !== undefined && o.v !== null && (o.t === "str" || isFinite(o.v)) ? "<v>" + X(o.v) + "</v>" : "") + "</c>");
        else if (o.t === "n") cs.push(o.v === null || o.v === undefined || !isFinite(o.v) ? '<c r="' + a + '"' + st + "/>" : '<c r="' + a + '"' + st + "><v>" + o.v + "</v></c>");
        else cs.push('<c r="' + a + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + X(o.v) + "</t></is></c>");
      }
      if (cs.length) rows.push('<row r="' + r + '">' + cs.join("") + "</row>");
    }
    var cols = Object.keys(this.widths).map(function (k) { return '<col min="' + (+k + 1) + '" max="' + (+k + 1) + '" width="' + self.widths[k] + '" customWidth="1"/>'; }).join("");
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (this.top && !this.wide ? '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' : "") + '<sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/>' + (cols ? "<cols>" + cols + "</cols>" : "") + "<sheetData>" + rows.join("") + '</sheetData><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
  };
  // styles: 0 default, 1 bold, 2 #,##0.00, 3 0.00%, 4 0.000000, 5 wrapped text, 6 bold #,##0.00, 7 input (#,##0.00 on a light fill)
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.000000"/></numFmts>' +
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF6EFE6"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="4" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="4" fontId="0" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFill="1"/></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  // opt {label, creator} lets another page use the same writer under its own name (tools/build-cluster-plan.js); without it nothing changes
  function workbook(sheets, title, opt) {
    var files = [];
    files.push({ name: "[Content_Types].xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join("") + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>' });
    files.push({ name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' });
    files.push({ name: "docProps/core.xml", data: core(title, opt) });
    files.push({ name: "xl/workbook.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + X(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join("") + "</sheets>" + titles(sheets) + '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>' });
    files.push({ name: "xl/_rels/workbook.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join("") + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
    files.push({ name: "xl/styles.xml", data: STYLES });
    sheets.forEach(function (s, i) { files.push({ name: "xl/worksheets/sheet" + (i + 1) + ".xml", data: s.xml() }); });
    return zip(files);
  }
  // a heading row (sheet.top) that repeats on every printed page; a sheet too wide to shrink (sheet.wide) also repeats its first column
  function titles(sheets) { var t = sheets.map(function (s, i) { return s.top ? '<definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">\'' + X(s.name) + (s.wide ? "'!$A:$A,'" + X(s.name) : "") + "'!$" + s.top + ":$" + s.top + "</definedName>" : ""; }).join(""); return t ? "<definedNames>" + t + "</definedNames>" : ""; }
  function core(title, opt) { return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + X(title) + '</dc:title><dc:creator>' + X(opt ? opt.creator : "Common Shade, " + C.LAB.name) + '</dc:creator><dc:description>' + X(opt ? opt.label : LABEL) + "</dc:description></cp:coreProperties>"; }

  // the workbook for one project document. `scenario` is the scenario shown first (the selector cell switches it).
  // The cell map returned with the bytes lets the check find each result: { npv, gap1, flows:[..], dscr:[..], inputs:{id: cell} }
  function xlsx(doc, opt) {
    opt = opt || {}; NOCACHE = !!opt.noCache;
    if (opt.edit) { doc = JSON.parse(JSON.stringify(doc)); doc.inputs.forEach(function (i) { if (Object.prototype.hasOwnProperty.call(opt.edit, i.id)) i.value = opt.edit[i.id]; }); }
    var r0 = C.results(doc, (opt.scenario || "base")), T = r0.ok ? r0.ev.T : (C.num((doc.inputs || []).filter(function (i) { return i.id === "horizon"; })[0] && doc.inputs.filter(function (i) { return i.id === "horizon"; })[0].value) || 5);
    var scen = (doc.scenarios && doc.scenarios.length ? doc.scenarios : [{ id: "base", label: "Base", overrides: {} }]), selIdx = Math.max(1, scen.map(function (s) { return s.id; }).indexOf(opt.scenario || "base") + 1);
    var map = { inputs: {}, flows: [], gap: [], dscr: [], service: [] };
    // Read Me
    var rm = new Sheet("Read Me"); rm.widths[0] = 110;
    [doc.title || "Untitled project", LABEL, "Mode: " + (doc.mode === "fixture" ? "Check the maths fixture" : doc.mode === "own" ? "Own project" : doc.mode), "Currency: " + (doc.currency || "INR") + ". Prices: " + (doc.priceDate || "not stated") + ". Horizon: " + T + " years after year zero, year-end flows, pre-tax.",
      "Model version " + C.VERSION + ". Change a value on the Inputs sheet (shaded cells) or the scenario number on Scenarios!B2; every result recalculates by formula. Nothing here is a macro or a link to another file.",
      "Sheets: Inputs (assumptions with unit, status and source), Scenarios (named overrides; the active column feeds every formula), Cash flows (investment, operations, replacement, collections and budget lines by year), Ledgers (each actor, and the consolidated view where paired transfers cancel), Debt (schedule, cash available for debt service, cover ratios), Treasury (one year month by month), Sources and uses, Sensitivity (values from the web engine at export), Registers (risks, indicators, evidence and AI checks), Summary.",
      "A blank input stays blank: a result that depends on it shows an error rather than treating it as zero.",
      "The NPV formula adds year zero outside the spreadsheet NPV() function, which starts at year one. IRR() returns one root; where flows change sign more than once the web engine lists every root and this workbook says so on the Summary sheet."].forEach(function (s, i) { rm.text(i + 1, 0, s, i ? 5 : 1); });
    // Inputs
    var ins = new Sheet("Inputs"); ins.widths = { 0: 16, 1: 44, 2: 16, 3: 20, 4: 26, 5: 50 };
    ["Id", "Assumption", "Value", "Unit", "Status", "Source and note"].forEach(function (h, c) { ins.text(1, c, h, 1); });
    (doc.inputs || []).forEach(function (i, k) { var r = k + 2; ins.text(r, 0, i.id); ins.text(r, 1, i.label); ins.num(r, 2, C.num(i.value), 7); ins.text(r, 3, i.unit); ins.text(r, 4, (C.STATUS[i.status] || i.status || "") + (i.fictional ? " (illustrative)" : "")); ins.text(r, 5, [i.source, i.note].filter(Boolean).join(". "), 5); map.inputs[i.id] = "Inputs!" + ref(2, r, true); });
    // Scenarios: active value = INDEX(row of scenario values, selected number)
    var sc = new Sheet("Scenarios"); sc.widths = { 0: 16, 1: 40, 2: 16 }; sc.text(1, 0, "Scenarios", 1); sc.text(2, 0, "Selected scenario number"); sc.num(2, 1, selIdx, 0);
    scen.forEach(function (s, j) { sc.text(3, 3 + j, (j + 1) + ". " + (s.label || s.id), 1); sc.widths[3 + j] = 18; });
    sc.text(4, 0, "Id", 1); sc.text(4, 1, "Assumption", 1); sc.text(4, 2, "Active value", 1);
    var act = {};
    (doc.inputs || []).forEach(function (i, k) {
      var r = k + 5; sc.text(r, 0, i.id); sc.text(r, 1, i.label);
      scen.forEach(function (s, j) { var o = s.overrides || {}; if (Object.prototype.hasOwnProperty.call(o, i.id)) sc.num(r, 3 + j, C.num(o[i.id]), 7); else sc.fx(r, 3 + j, "IF(" + map.inputs[i.id] + "=\"\",\"\"," + map.inputs[i.id] + ")", C.num(i.value)); });
      var last = colName(3 + scen.length - 1), cached = r0.ok ? r0.ev.inputs[i.id] : null;
      sc.fx(r, 2, "INDEX(D" + r + ":" + last + r + ",1,$B$2)", cached); act[i.id] = "Scenarios!" + ref(2, r, true);
    });
    // Cash flows
    var cf = new Sheet("Cash flows"); cf.widths = { 0: 14, 1: 40, 2: 12, 3: 12 }; cf.text(1, 0, "Cash flows by year (INR, constant prices)", 1);
    ["Id", "Line item", "Ledger", "Kind"].forEach(function (h, c) { cf.text(3, c, h, 1); }); for (var t = 0; t <= T; t++) { cf.text(3, 4 + t, "Year " + t, 1); cf.widths[4 + t] = 14; }
    var rowOf = {}, rr = 4;
    (r0.ok ? r0.ev.rows : []).forEach(function (row) {
      var it = (doc.items || []).filter(function (x) { return x.id === row.id; })[0]; cf.text(rr, 0, row.id); cf.text(rr, 1, row.label); cf.text(rr, 2, row.ledger); cf.text(rr, 3, row.kind);
      var prod = (it.f || []).map(function (k) { return act[k]; }).join("*") || "0";
      for (var t = 0; t <= T; t++) { if (row.years.indexOf(t) >= 0) cf.fx(rr, 4 + t, (row.sign < 0 ? "-" : "") + prod, row.values[t]); else cf.num(rr, 4 + t, 0); }
      rowOf[row.id] = rr; rr++;
    });
    var first = 4, lastItem = rr - 1, ent = doc.entity, netR = rr + 1, budR = rr + 2, gapR = rr + 3;
    cf.text(netR, 1, "Net incremental cash before finance: " + ent, 1); cf.text(budR, 1, "Budget line (shown separately)", 1); cf.text(gapR, 1, "Annual gap (spending less budget; positive is uncovered)", 1);
    for (var t2 = 0; t2 <= T; t2++) {
      var col = colName(4 + t2), rng = col + first + ":" + col + lastItem;
      var nf = lastItem >= first ? 'SUMIFS(' + rng + ',$C$' + first + ':$C$' + lastItem + ',"' + ent + '",$D$' + first + ':$D$' + lastItem + ',"<>budget",$D$' + first + ':$D$' + lastItem + ',"<>outcome")' : "0";
      var bf = lastItem >= first ? 'SUMIFS(' + rng + ',$C$' + first + ':$C$' + lastItem + ',"' + ent + '",$D$' + first + ':$D$' + lastItem + ',"budget")' : "0";
      map.flows.push("'Cash flows'!" + ref(4 + t2, netR)); cf.fx(netR, 4 + t2, nf, r0.ok ? r0.flows[t2] : null, 6); cf.fx(budR, 4 + t2, bf, r0.ok ? r0.budget[t2] : null);
      if (t2 > 0) { cf.fx(gapR, 4 + t2, "-(" + ref(4 + t2, netR) + "+" + ref(4 + t2, budR) + ")", r0.ok ? r0.gap[t2] : null); map.gap.push("'Cash flows'!" + ref(4 + t2, gapR)); }
    }
    var lastCol = colName(4 + T);
    // Ledgers: each actor's net, then the consolidated view with transfers removed
    var lg = new Sheet("Ledgers"); lg.widths = { 0: 40 }; lg.text(1, 0, "Who pays and who receives, by year (INR)", 1); for (var t3 = 0; t3 <= T; t3++) { lg.text(2, 1 + t3, "Year " + t3, 1); lg.widths[1 + t3] = 14; }
    var ledgers = []; (r0.ok ? r0.ev.rows : []).forEach(function (x) { if (ledgers.indexOf(x.ledger) < 0) ledgers.push(x.ledger); });
    ledgers.forEach(function (L, k) { lg.text(3 + k, 0, "Net: " + L); for (var t = 0; t <= T; t++) { var col = colName(4 + t); lg.fx(3 + k, 1 + t, "SUMIFS('Cash flows'!" + col + "$" + first + ":" + col + "$" + lastItem + ",'Cash flows'!$C$" + first + ":$C$" + lastItem + ",\"" + L + "\",'Cash flows'!$D$" + first + ":$D$" + lastItem + ",\"<>budget\",'Cash flows'!$D$" + first + ":$D$" + lastItem + ",\"<>outcome\")", r0.ok ? C.ledgerFlows(r0.ev, L)[t] : null); } });
    var cr = 4 + ledgers.length; lg.text(cr, 0, "Consolidated (paired transfers cancel)", 1);
    for (var t4 = 0; t4 <= T; t4++) { var c4 = colName(4 + t4); lg.fx(cr, 1 + t4, "SUMIFS('Cash flows'!" + c4 + "$" + first + ":" + c4 + "$" + lastItem + ",'Cash flows'!$D$" + first + ":$D$" + lastItem + ",\"<>budget\",'Cash flows'!$D$" + first + ":$D$" + lastItem + ",\"<>outcome\",'Cash flows'!$D$" + first + ":$D$" + lastItem + ",\"<>transfer\")", r0.ok ? r0.consolidated.flows[t4] : null, 6); }
    lg.text(cr + 2, 0, "A fee paid by one actor and received by another moves money between ledgers; it is not a new resource, so it is left out of the consolidated row.", 5);
    // Debt
    var sheets = [rm, ins, sc, cf, lg];
    if (doc.debt) {
      var db = new Sheet("Debt"); db.widths = { 0: 40 }; db.text(1, 0, "Loan schedule: equal principal from year 1, interest on the opening balance", 1);
      var P = act[doc.debt.principal], R = act[doc.debt.rate], N = act[doc.debt.term], d0 = r0.debt && r0.debt.ok ? r0.debt.rows : [];
      ["Opening balance", "Interest", "Principal", "Debt service", "Closing balance", "Cash available for debt service", "Debt service cover ratio"].forEach(function (h, k) { db.text(3 + k, 0, h, 1); });
      for (var t5 = 1; t5 <= T; t5++) {
        var c5 = 1 + t5 - 1, col5 = colName(c5), prev = colName(c5 - 1), d = d0[t5 - 1] || null; db.text(2, c5, "Year " + t5, 1); db.widths[c5] = 14;
        db.fx(3, c5, t5 === 1 ? P : prev + "7", d ? d.open : 0);
        db.fx(4, c5, "IF(" + t5 + "<=" + N + "," + col5 + "3*" + R + ",0)", d ? d.interest : 0);
        db.fx(5, c5, doc.debt.method === "level" ? "IF(" + t5 + "<=" + N + ",IF(" + R + "=0," + P + "/" + N + ",-PPMT(" + R + "," + t5 + "," + N + "," + P + ")),0)" : "IF(" + t5 + "<=" + N + "," + P + "/" + N + ",0)", d ? d.principal : 0);
        db.fx(6, c5, col5 + "4+" + col5 + "5", d ? d.service : 0, 6); db.fx(7, c5, col5 + "3-" + col5 + "5", d ? d.close : 0);
        db.fx(8, c5, map.flows[t5], r0.flows[t5]);
        var dv = r0.dscr && r0.dscr.rows[t5]; db.fx(9, c5, "IF(" + col5 + "6=0,\"N/A\"," + col5 + "8/" + col5 + "6)", dv && dv.value !== undefined ? dv.value : "N/A", 4);
        map.dscr.push("Debt!" + ref(c5, 9)); map.service.push("Debt!" + ref(c5, 6));
      }
      db.text(11, 0, "Lowest cover ratio"); map.minDscr = "Debt!B11"; db.fx(11, 1, "MIN(B9:" + colName(T) + "9)", r0.dscr && r0.dscr.ok ? r0.dscr.min.value : null, 4);
      db.text(12, 0, "Loan, equity and grants are financing, not operating cash: none of them is in the cash available for debt service.", 5);
      sheets.push(db);
    }
    // Treasury: year one month by month, with a delay input
    var tr = new Sheet("Treasury"); tr.widths = { 0: 44 }; tr.text(1, 0, "Year one, month by month (an operating year; capital is funded at year zero)", 1);
    tr.text(2, 0, "Opening cash"); tr.num(2, 1, 0, 7); tr.text(3, 0, "Months a budget instalment arrives late"); tr.num(3, 1, 0, 7);
    tr.text(4, 0, "Annual spending (from Cash flows, year 1)"); tr.fx(4, 1, "-'Cash flows'!" + colName(5) + netR, r0.ok ? -r0.flows[1] : null);
    tr.text(5, 0, "Annual budget, in two instalments (months 1 and 7)"); tr.fx(5, 1, "'Cash flows'!" + colName(5) + budR, r0.ok ? r0.budget[1] : null);
    ["Month", "Opening", "Receipts", "Payments", "Closing"].forEach(function (h, k) { tr.text(7, k, h, 1); });
    for (var m = 1; m <= 12; m++) {
      var r = 7 + m; tr.num(r, 0, m, 0); tr.fx(r, 1, m === 1 ? "$B$2" : "E" + (r - 1));
      tr.fx(r, 2, "IF(OR(A" + r + "=1+$B$3,A" + r + "=7+$B$3),$B$5/2,0)"); tr.fx(r, 3, "MAX($B$4,0)/12"); tr.fx(r, 4, "B" + r + "+C" + r + "-D" + r);
    }
    tr.text(21, 0, "Lowest month-end balance"); tr.fx(21, 1, "MIN(E8:E19)"); tr.text(22, 0, "An instalment pushed past month 12 is not received this year; the year can balance on paper while a month runs short.", 5);
    // Sources and uses
    var su = new Sheet("Sources and uses"); su.widths = { 0: 40, 1: 16, 2: 18, 3: 30 }; su.text(1, 0, "Sources and uses at year zero", 1);
    ["Item", "Amount", "Kind", "Note"].forEach(function (h, k) { su.text(2, k, h, 1); });
    var capRows = (r0.ok ? r0.ev.rows : []).filter(function (x) { return x.kind === "capex"; });
    capRows.forEach(function (x, k) { su.text(3 + k, 0, "Use: " + x.label); su.fx(3 + k, 1, "-'Cash flows'!E" + rowOf[x.id], -x.values[0]); su.text(3 + k, 2, "use"); });
    var ur = 3 + capRows.length; su.text(ur, 0, "Total uses", 1); su.fx(ur, 1, capRows.length ? "SUM(B3:B" + (ur - 1) + ")" : "0", capRows.reduce(function (s, x) { return s - x.values[0]; }, 0), 6);
    var srcs = opt.sources || [], sr0 = ur + 2;
    srcs.forEach(function (s, k) { su.text(sr0 + k, 0, "Source: " + s.label); su.num(sr0 + k, 1, C.num(s.amount), 7); su.text(sr0 + k, 2, s.kind + (s.committed === false ? " (uncommitted)" : "")); su.text(sr0 + k, 3, s.kind === "guarantee" ? "Cover, not cash: left out of the total" : ""); });
    var st = sr0 + srcs.length; su.text(st, 0, "Committed cash sources", 1);
    su.fx(st, 1, srcs.length ? 'SUMIFS(B' + sr0 + ':B' + (st - 1) + ',C' + sr0 + ':C' + (st - 1) + ',"<>guarantee",C' + sr0 + ':C' + (st - 1) + ',"<>*uncommitted*")' : "0", null, 6);
    su.text(st + 1, 0, "Uncovered (positive) or excess (negative)", 1); su.fx(st + 1, 1, "B" + ur + "-B" + st, null, 6);
    sheets.push(tr, su);
    // Sensitivity: values computed by the web engine at export (a one-variable table needs a model run per cell)
    var se = new Sheet("Sensitivity"); se.widths = { 0: 40 }; se.text(1, 0, "NPV at 80%, 90%, 100%, 110% and 120% of each input (values from the web engine at export, not live formulas)", 1);
    var steps = [0.8, 0.9, 1, 1.1, 1.2]; steps.forEach(function (s, k) { se.text(2, 1 + k, Math.round(s * 100) + "%", 1); se.widths[1 + k] = 16; });
    if (r0.ok) { var ids = (doc.inputs || []).filter(function (i) { return i.id !== "horizon" && C.num(i.value) && !/On$|Paid$/.test(i.id); }).map(function (i) { return i.id; });
      C.sensitivity(doc, (scen[selIdx - 1] || {}).overrides, ids, steps, "npv").forEach(function (row, k) { se.text(3 + k, 0, row.id); row.rows.forEach(function (x, j) { se.num(3 + k, 1 + j, x.metric); }); }); }
    // Registers
    var rg = new Sheet("Registers"); rg.widths = { 0: 18, 1: 50, 2: 30, 3: 30, 4: 30 }; var rr2 = 1;
    var reg = function (title, list, fields) { rg.text(rr2++, 0, title, 1); fields.forEach(function (f, k) { rg.text(rr2, k, f, 1); }); rr2++; if (!list.length) rg.text(rr2++, 0, "None recorded yet."); list.forEach(function (x) { fields.forEach(function (f, k) { rg.text(rr2, k, x[f] == null ? "" : String(x[f]), 5); }); rr2++; }); rr2++; };
    reg("Risks", doc.risks || [], ["kind", "risk", "owner", "control", "residual"]);
    reg("Indicators", doc.indicators || [], ["name", "definition", "numerator", "baseline", "trigger"]);
    reg("Committee questions", doc.challenges || [], ["perspective", "question", "answer", "status", "kind"]);
    reg("Evidence and AI checks", doc.ai || [], ["claim", "source", "check", "status", "reason"]);
    // Summary
    var sm = new Sheet("Summary"); sm.widths = { 0: 52, 1: 22, 2: 60 };
    var line = 1; sm.text(line++, 0, doc.title || "Untitled project", 1); sm.text(line++, 0, LABEL, 5);
    sm.text(line, 0, "Scenario shown"); sm.fx(line++, 1, "INDEX(Scenarios!D3:" + colName(3 + scen.length - 1) + "3,1,Scenarios!B2)", (selIdx) + ". " + (scen[selIdx - 1].label || scen[selIdx - 1].id), 0);
    sm.text(line, 0, "Net present value at the discount rate (INR)"); map.npv = "Summary!B" + line;
    sm.fx(line++, 1, "'Cash flows'!E" + netR + "+NPV(" + act.rate + ",'Cash flows'!F" + netR + ":" + lastCol + netR + ")", r0.ok && r0.npv.ok ? r0.npv.value : null, 6);
    sm.text(line, 0, "Internal rate of return (one root)"); sm.fx(line, 1, "IFERROR(IRR('Cash flows'!E" + netR + ":" + lastCol + netR + "),\"No rate\")", r0.ok && r0.irr.ok ? r0.irr.value : "No rate", 3);
    sm.text(line++, 2, r0.ok ? (r0.irr.ok ? "" : r0.irr.reason || "") : "", 5);
    sm.text(line, 0, "Annual gap in year 1 (INR)"); map.gap1 = "Summary!B" + line; sm.fx(line++, 1, "'Cash flows'!F" + gapR, r0.ok ? r0.gap[1] : null);
    if (doc.debt) { sm.text(line, 0, "Lowest debt service cover ratio"); sm.fx(line++, 1, "Debt!B11", r0.dscr && r0.dscr.ok ? r0.dscr.min.value : null, 4); }
    sm.text(line++, 0, "What these figures cannot establish: whether the design protects people, whether anyone can pay a charge, or what a lender would accept. Each needs evidence and local review.", 5);
    sheets.push(se, rg, sm);
    var bytes = workbook(sheets, (doc.title || "Project") + ": workbook"); NOCACHE = false;
    return { bytes: bytes, map: map, sheets: sheets.map(function (s) { return s.name; }) };
  }

  // ---------- DOCX ----------
  // blocks: [{h: level, text}] | {p: text} | {table: [[cells]], head: true} | {label: text}
  function docx(title, blocks, opt) {
    var body = blocks.map(function (b) {
      if (b.h) return '<w:p><w:pPr><w:pStyle w:val="Heading' + b.h + '"/></w:pPr><w:r><w:t xml:space="preserve">' + X(b.h === 1 ? b.text : b.text) + "</w:t></w:r></w:p>";
      if (b.label) return '<w:p><w:pPr><w:pStyle w:val="Label"/></w:pPr><w:r><w:t xml:space="preserve">' + X(b.label) + "</w:t></w:r></w:p>";
      if (b.table) return '<w:tbl><w:tblPr><w:tblStyle w:val="Grid"/><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="E6DFD4"/><w:bottom w:val="single" w:sz="4" w:color="E6DFD4"/><w:insideH w:val="single" w:sz="4" w:color="E6DFD4"/></w:tblBorders></w:tblPr>' +
        b.table.map(function (row, i) { return "<w:tr>" + (i === 0 && b.head ? '<w:trPr><w:tblHeader/></w:trPr>' : "") + row.map(function (c) { return '<w:tc><w:p><w:r>' + (i === 0 && b.head ? "<w:rPr><w:b/></w:rPr>" : "") + '<w:t xml:space="preserve">' + X(c) + "</w:t></w:r></w:p></w:tc>"; }).join("") + "</w:tr>"; }).join("") + "</w:tbl>";
      return '<w:p><w:r><w:t xml:space="preserve">' + X(b.p) + "</w:t></w:r></w:p>";
    }).join("");
    var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    var files = [
      { name: "[Content_Types].xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>' },
      { name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' },
      { name: "docProps/core.xml", data: core(title, opt) },
      { name: "word/_rels/document.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>' },
      { name: "word/styles.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:color w:val="16202B"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
        '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>' +
        '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>' +
        '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>' +
        '<w:style w:type="paragraph" w:styleId="Label"><w:name w:val="Label"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:caps/><w:sz w:val="18"/><w:color w:val="5A6470"/></w:rPr></w:style>' +
        '<w:style w:type="table" w:styleId="Grid"><w:name w:val="Grid"/><w:tblPr><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>' },
      { name: "word/footer1.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:ftr ' + W + '><w:p><w:pPr><w:pStyle w:val="Label"/></w:pPr><w:r><w:t xml:space="preserve">' + X(opt ? opt.label : LABEL) + "</w:t></w:r></w:p></w:ftr>" },
      { name: "word/document.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ' + W + "><w:body>" + body + '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>' }
    ];
    return zip(files);
  }

  // ---------- PPTX ----------
  // slides: [{title, bullets: [..], table: [[..]], notes}]
  function pptx(title, slides) {
    var P = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
    var EMU = 914400, W = 12192000, H = 6858000;
    var sp = function (id, name, x, y, w, h, paras, size, bold) { return '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="' + name + '"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>' + paras.map(function (t) { return '<a:p><a:r><a:rPr lang="en-GB" sz="' + size + '"' + (bold ? ' b="1"' : "") + '><a:solidFill><a:srgbClr val="16202B"/></a:solidFill></a:rPr><a:t>' + X(t) + "</a:t></a:r></a:p>"; }).join("") + "</p:txBody></p:sp>"; };
    var tbl = function (id, rows, y) {
      var cols = rows[0].length, cw = Math.floor((W - 2 * 457200) / cols);
      return '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="' + id + '" name="Table"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="457200" y="' + y + '"/><a:ext cx="' + (cw * cols) + '" cy="' + (rows.length * 370840) + '"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>' +
        rows[0].map(function () { return '<a:gridCol w="' + cw + '"/>'; }).join("") + "</a:tblGrid>" +
        rows.map(function (r, i) { return '<a:tr h="370840">' + r.map(function (c) { return '<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1400"' + (i === 0 ? ' b="1"' : "") + '/><a:t>' + X(c) + '</a:t></a:r></a:p></a:txBody><a:tcPr><a:lnB w="6350"><a:solidFill><a:srgbClr val="E6DFD4"/></a:solidFill></a:lnB></a:tcPr></a:tc>'; }).join("") + "</a:tr>"; }).join("") + "</a:tbl></a:graphicData></a:graphic></p:graphicFrame>";
    };
    var files = [], n = slides.length;
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/theme/theme2.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesMaster+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>';
    for (var i = 1; i <= n; i++) ct += '<Override PartName="/ppt/slides/slide' + i + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/><Override PartName="/ppt/notesSlides/notesSlide' + i + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>';
    files.push({ name: "[Content_Types].xml", data: ct + "</Types>" });
    files.push({ name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' });
    files.push({ name: "docProps/core.xml", data: core(title) });
    var pres = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentation ' + P + '><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>';
    var prels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="notesMasters/notesMaster1.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>';
    for (var j = 1; j <= n; j++) { pres += '<p:sldId id="' + (255 + j) + '" r:id="rId' + (10 + j) + '"/>'; prels += '<Relationship Id="rId' + (10 + j) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide' + j + '.xml"/>'; }
    files.push({ name: "ppt/presentation.xml", data: pres + '</p:sldIdLst><p:sldSz cx="' + W + '" cy="' + H + '"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>' });
    files.push({ name: "ppt/_rels/presentation.xml.rels", data: prels + "</Relationships>" });
    var theme = function (nm) { return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="' + nm + '"><a:themeElements><a:clrScheme name="Common Shade"><a:dk1><a:srgbClr val="16202B"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="16202B"/></a:dk2><a:lt2><a:srgbClr val="FAF7F2"/></a:lt2><a:accent1><a:srgbClr val="F26430"/></a:accent1><a:accent2><a:srgbClr val="1D6E64"/></a:accent2><a:accent3><a:srgbClr val="E6DFD4"/></a:accent3><a:accent4><a:srgbClr val="5A6470"/></a:accent4><a:accent5><a:srgbClr val="F6EFE6"/></a:accent5><a:accent6><a:srgbClr val="8A5A00"/></a:accent6><a:hlink><a:srgbClr val="1D6E64"/></a:hlink><a:folHlink><a:srgbClr val="1D6E64"/></a:folHlink></a:clrScheme><a:fontScheme name="Common Shade"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Common Shade"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>'; };
    files.push({ name: "ppt/theme/theme1.xml", data: theme("Common Shade") }, { name: "ppt/theme/theme2.xml", data: theme("Common Shade notes") });
    var spTree0 = '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>';
    files.push({ name: "ppt/slideMasters/slideMaster1.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sldMaster ' + P + '><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FAF7F2"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr><a:defRPr sz="3200"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>' });
    files.push({ name: "ppt/slideMasters/_rels/slideMaster1.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>' });
    files.push({ name: "ppt/slideLayouts/slideLayout1.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sldLayout ' + P + ' type="blank" preserve="1"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>' });
    files.push({ name: "ppt/slideLayouts/_rels/slideLayout1.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>' });
    files.push({ name: "ppt/notesMasters/notesMaster1.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:notesMaster ' + P + ">" + spTree0 + '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:notesMaster>' });
    files.push({ name: "ppt/notesMasters/_rels/notesMaster1.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme2.xml"/></Relationships>' });
    slides.forEach(function (s, k) {
      var i = k + 1, shapes = sp(2, "Title", 457200, 365760, W - 914400, 914400, [s.title], 3000, true), y = 1371600, id = 3;
      if (s.bullets && s.bullets.length) { var free = H - y - 822960 - (s.table && s.table.length ? s.table.length * 370840 + 182880 : 0), h = s.table && s.table.length ? Math.min(free, 520000 * s.bullets.length + 200000) : free; shapes += sp(id++, "Body", 457200, y, W - 914400, h, s.bullets.map(function (b) { return "• " + b; }), 1800); y += h + 91440; }
      if (s.table && s.table.length) shapes += tbl(id++, s.table, y);
      shapes += sp(id++, "Footer", 457200, H - 548640, W - 914400, 365760, [LABEL], 1000);
      files.push({ name: "ppt/slides/slide" + i + ".xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ' + P + '><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>' + shapes + '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>' });
      files.push({ name: "ppt/slides/_rels/slide" + i + ".xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide' + i + '.xml"/></Relationships>' });
      files.push({ name: "ppt/notesSlides/notesSlide" + i + ".xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:notes ' + P + '><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB"/><a:t>' + X(s.notes || "") + '</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>' });
      files.push({ name: "ppt/notesSlides/_rels/notesSlide" + i + ".xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="../notesMasters/notesMaster1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide' + i + '.xml"/></Relationships>' });
    });
    return zip(files);
  }

  // ---------- CSV and JSON ----------
  function csvCell(v) { if (typeof v === "number") return isFinite(v) ? String(v) : ""; var s = C.cellText(v == null ? "" : String(v)); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function csv(rows) { return "﻿" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n") + "\r\n"; }
  function csvs(doc, scenario) {
    var r = C.results(doc, scenario || "base"), T = r.ok ? r.ev.T : 0, yrs = []; for (var t = 0; t <= T; t++) yrs.push("year_" + t);
    var reg = function (list, f) { return csv([f].concat((list || []).map(function (x) { return f.map(function (k) { return x[k] == null ? "" : x[k]; }); }))); };
    return [
      { name: "assumptions.csv", data: csv([["id", "label", "value", "unit", "status", "illustrative", "source", "note"]].concat((doc.inputs || []).map(function (i) { return [i.id, i.label, C.num(i.value), i.unit, i.status, i.fictional ? "yes" : "no", i.source, i.note]; }))) },
      { name: "cash-flows.csv", data: csv([["id", "label", "ledger", "kind"].concat(yrs)].concat(r.ok ? r.ev.rows.map(function (x) { return [x.id, x.label, x.ledger, x.kind].concat(x.values); }) : [])) },
      { name: "risks.csv", data: reg(doc.risks, ["id", "kind", "risk", "owner", "control", "residual", "stop"]) },
      { name: "gender-and-distribution.csv", data: reg(doc.actors, ["id", "role", "rights", "decides", "consent", "dispute", "missing"]) },
      { name: "funding-sources.csv", data: reg(doc.sources || [], ["id", "label", "kind", "amount", "committed"]) },
      { name: "ai-and-evidence-register.csv", data: reg(doc.ai, ["id", "task", "tool", "date", "input", "claim", "excerpt", "source", "check", "reviewer", "reviewed", "correction", "status", "reason"]) },
      { name: "indicators.csv", data: reg(doc.indicators, ["id", "name", "definition", "numerator", "denominator", "baseline", "date", "method", "disaggregation", "frequency", "role", "limitation", "trigger"]) },
      { name: "challenge-log.csv", data: reg(doc.challenges, ["id", "perspective", "trigger", "question", "answer", "evidence", "resolution", "status", "role", "due", "kind"]) },
      { name: "implementation-schedule.csv", data: reg(doc.schedule || [], ["id", "action", "role", "due", "condition"]) }
    ];
  }
  function json(doc) { var c = C.cleanDoc(doc); return JSON.stringify(c.ok ? c.doc : doc, null, 2); }

  return { Sheet: Sheet, workbook: workbook, zip: zip, crc32: crc32, utf8: utf8, xlsx: xlsx, docx: docx, pptx: pptx, csv: csv, csvs: csvs, json: json, LABEL: LABEL };
});
