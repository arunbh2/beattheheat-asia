/* Common Shade: What to check on the ground. The shared rules (window.CS_FC in the browser, module.exports in Node).
   One pure module read by the page script (plan/field-check/field-check.js), the HAP reading guide
   (plan/field-check/hap-guide.js), the builder (tools/build-field-check.js) and the checks (tools/check-field-check.js,
   tools/check-field-check-ui.js), so the screen, the printed sheet, the export and the tests compute the same thing.
   No storage, network or clock of its own: dates and definitions come in as arguments.

   What it holds:
   - the field sheet record (cs-field-check-v1): place, group and period, the decision considered, a pathway, the
     answers to its checks, findings after the visit (each tied to the place and option it was recorded for), what
     changed after the visit with the earlier reasoning kept, the six questions for the note, optional cost lines and
     the indicators (ids from the assessment's own list) to watch; clean() refuses unsafe keys and unknown versions,
     and migrate() reads the one earlier shape;
   - prepare(): the first useful check and at most three questions, each with the reason it appears;
   - findings that no longer match the sheet's place or option are flagged for review, never carried across;
   - cost lines: quantity x rate with every unit conversion written out, unknown never counted as zero, zero only
     when entered as zero on purpose, currencies and price years never added together, a shared component counted once,
     and figures the sources dispute refused;
   - a district join that withholds itself when a boundary split is ambiguous or the dates differ;
   - the hand-over to an assessment: a preview of exactly what would change, merged by stable ids, repeated imports
     adding nothing twice, and anything edited in the assessment since the last import kept unless the user chooses;
   - the reading guide for one action in a heat action plan, where silence is "not found in the material reviewed",
     never a failure, and nothing is ranked.
   Nothing here scores a person, a group, a place, a plan or an organisation. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_FC = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var KEY = "cs-field-check-v1", FORMAT = "common-shade-field-check", SCHEMA = 1;
  var LIMIT = { short: 160, text: 600, findings: 40, costs: 30, sheets: 20, indicators: 8 };
  var ID = /^[a-z0-9][a-z0-9-]{0,63}$/, DATE = /^\d{4}-\d{2}-\d{2}$/, CUR = /^[A-Z]{3}$/, YEAR = /^(19|20)\d{2}$/;
  var UNSAFE = { "__proto__": 1, "constructor": 1, "prototype": 1 };
  var PLACE = ["", "city", "state", "setting", "open"];
  var SETTINGS = ["school", "market", "clinic", "housing", "farm", "workplace"];
  var GROUPS = ["pupils", "vendors", "workers", "patients", "residents", "other"];
  var DECISIONS = ["visit", "compare", "plan", "funding"];
  var PATHWAYS = ["school", "market", "clinic", "housing", "agriculture"];
  var KINDS = ["observation", "account", "measurement", "document"];
  var FSTATUS = ["recorded", "contested", "needs-review"];
  var CHOICES = ["", "retain", "modify", "investigate", "drop"];
  var CKIND = ["", "surveyed", "assumed", "quoted"];
  var QUESTIONS = ["evidence", "reverse", "pays", "service", "otherwise", "checked"];
  // a group suggests a pathway; the reader can change it
  var GROUP_PATH = { pupils: "school", vendors: "market", workers: "agriculture", patients: "clinic", residents: "housing", other: "" };
  var SETTING_PATH = { school: "school", market: "market", clinic: "clinic", housing: "housing", farm: "agriculture", workplace: "" };
  // unit conversions, each written out where it is used
  var CONVERT = { "ha>m2": 10000, "m2>ha": 0.0001, "km>m": 1000, "m>km": 0.001, "lakh>unit": 100000, "crore>unit": 10000000, "crore>lakh": 100 };
  // figures the sources dispute (research/2026-12/field-check/DISCREPANCIES.md): never usable as an entered quantity or rate
  var DISPUTED = ["chaitra-table3-total", "chaitra-table3-rate-total"];

  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var obj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  function str(v, n) { return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, n || LIMIT.text) : ""; }
  function pick(v, list, d) { return list.indexOf(v) >= 0 ? v : d; }
  function parseNum(v) {
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    var s = String(v == null ? "" : v).trim().replace(/,/g, "");
    if (s === "") return null;
    return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  // a spreadsheet never runs a formula from a cell
  function csvCell(v) { var s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return "\"" + s.replace(/"/g, "\"\"") + "\""; }
  function canon(v) {
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (obj(v)) return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(v[k]); }).join(",") + "}";
    return JSON.stringify(v === undefined ? null : v);
  }
  function hash(v) { var s = canon(v), h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
  function cleanList(a, n, f) { if (!Array.isArray(a)) return []; var out = [], seen = {}; for (var i = 0; i < a.length && out.length < n; i++) { var x = f(a[i]); if (x && !seen[x.id]) { seen[x.id] = 1; out.push(x); } } return out; }

  // ---------- the record ----------
  function blank(id, today) {
    return { id: id, schema: SCHEMA, created: today || "", updated: today || "",
      place: { kind: "", id: "", setting: "", label: "" }, group: { id: "", label: "", period: "" }, decision: "", pathway: "",
      option: { id: "", label: "", solution: "" }, rationale: "", answers: {}, role: "", nextDate: "",
      findings: [], change: { choice: "", reason: "", earlier: "", history: [] }, questions: {}, costs: [], indicators: [] };
  }
  function keyOf(s) { return [s.place.kind, s.place.id, s.place.setting, s.option.id || s.option.label.toLowerCase()].join("|"); }
  function cleanFinding(f) {
    if (!obj(f) || !ID.test(String(f.id || ""))) return null;
    return { id: f.id, kind: pick(f.kind, KINDS, "observation"), text: str(f.text), timing: str(f.timing, LIMIT.short), method: str(f.method, LIMIT.short),
      uncertainty: str(f.uncertainty, LIMIT.short), status: pick(f.status, FSTATUS, "recorded"), key: str(f.key, 300), on: DATE.test(String(f.on || "")) ? f.on : "" };
  }
  function cleanCost(c) {
    if (!obj(c) || !ID.test(String(c.id || ""))) return null;
    var o = { id: c.id, desc: str(c.desc, LIMIT.short), kind: pick(c.kind, CKIND, ""), qty: str(c.qty, 40), unit: str(c.unit, 20), rate: str(c.rate, 40), rateUnit: str(c.rateUnit, 20),
      currency: CUR.test(String(c.currency || "")) ? c.currency : "", year: YEAR.test(String(c.year || "")) ? String(c.year) : "", scope: str(c.scope, LIMIT.short), geography: str(c.geography, LIMIT.short),
      maintenance: str(c.maintenance, LIMIT.short), zero: c.zero === true, shared: ID.test(String(c.shared || "")) ? c.shared : "", ref: str(c.ref, 60), low: str(c.low, 40), high: str(c.high, 40) };
    return o;
  }
  function clean(s) {
    if (!obj(s) || !ID.test(String(s.id || ""))) return null;
    var b = blank(s.id, DATE.test(String(s.created || "")) ? s.created : "");
    b.updated = DATE.test(String(s.updated || "")) ? s.updated : b.created;
    var p = obj(s.place) ? s.place : {};
    b.place = { kind: pick(p.kind, PLACE, ""), id: ID.test(String(p.id || "")) ? p.id : "", setting: pick(p.setting, SETTINGS, ""), label: str(p.label, LIMIT.short) };
    var g = obj(s.group) ? s.group : {};
    b.group = { id: pick(g.id, GROUPS, ""), label: str(g.label, LIMIT.short), period: str(g.period, LIMIT.short) };
    b.decision = pick(s.decision, DECISIONS, "");
    b.pathway = pick(s.pathway, PATHWAYS, "");
    var o = obj(s.option) ? s.option : {};
    b.option = { id: ID.test(String(o.id || "")) ? o.id : "", label: str(o.label, LIMIT.short), solution: /^[A-Za-z0-9_-]{1,80}$/.test(String(o.solution || "")) ? o.solution : "" };
    b.rationale = str(s.rationale);
    if (obj(s.answers)) for (var k in s.answers) if (own(s.answers, k) && !UNSAFE[k] && /^[a-z0-9-]{1,40}$/.test(k)) { var a = str(s.answers[k]); if (a) b.answers[k] = a; }
    b.role = str(s.role, LIMIT.short); b.nextDate = DATE.test(String(s.nextDate || "")) ? s.nextDate : "";
    b.findings = cleanList(s.findings, LIMIT.findings, cleanFinding);
    var c = obj(s.change) ? s.change : {};
    b.change = { choice: pick(c.choice, CHOICES, ""), reason: str(c.reason), earlier: str(c.earlier),
      history: cleanList((Array.isArray(c.history) ? c.history : []).map(function (h, i) { return obj(h) ? Object.assign({ id: "h" + i }, h) : null; }), 20, function (h) {
        return obj(h) ? { id: String(h.id), choice: pick(h.choice, CHOICES, ""), reason: str(h.reason), on: DATE.test(String(h.on || "")) ? h.on : "" } : null; }) };
    if (obj(s.questions)) QUESTIONS.forEach(function (q) { var v = str(s.questions[q]); if (v) b.questions[q] = v; });
    b.costs = cleanList(s.costs, LIMIT.costs, cleanCost);
    b.indicators = (Array.isArray(s.indicators) ? s.indicators : []).filter(function (x, i, l) { return /^ind-[a-z0-9-]{1,60}$/.test(String(x)) && l.indexOf(x) === i; }).slice(0, LIMIT.indicators);
    return b;
  }
  function started(s) {
    if (!s) return false;
    return !!(s.place.kind || s.group.id || s.decision || s.pathway || s.option.label || s.rationale || Object.keys(s.answers).length || s.findings.length || s.change.choice || Object.keys(s.questions).length || s.costs.length);
  }
  // the one earlier shape (version 0, used while the tool was drafted): one sheet, findings as plain strings
  function migrate(o) {
    if (!obj(o)) return null;
    if (o.format === FORMAT && o.version === SCHEMA && Array.isArray(o.sheets)) return o;
    if (o.format === FORMAT && o.version === 0 && obj(o.sheet)) {
      var s = Object.assign({}, o.sheet);
      s.findings = (Array.isArray(s.findings) ? s.findings : []).map(function (t, i) { return typeof t === "string" ? { id: "f-m" + i, kind: "observation", text: t, status: "needs-review" } : t; });
      return { format: FORMAT, version: SCHEMA, sheets: [s] };
    }
    return null;
  }
  // read what was stored: a broken or unknown store changes nothing and says why
  function readStore(text) {
    if (text == null || text === "") return { ok: true, sheets: [] };
    var o; try { o = JSON.parse(text); } catch (e) { return { ok: false, why: "corrupt", sheets: [] }; }
    if (obj(o) && o.format === FORMAT && typeof o.version === "number" && o.version > SCHEMA) return { ok: false, why: "newer", sheets: [] };
    var m = migrate(o); if (!m) return { ok: false, why: "unknown", sheets: [] };
    var list = cleanList(m.sheets, LIMIT.sheets, clean);
    return { ok: true, sheets: list, migrated: o.version !== SCHEMA };
  }
  function writeStore(list) { return JSON.stringify({ format: FORMAT, version: SCHEMA, sheets: list }); }

  // ---------- the first view ----------
  // defs: the checks and questions from tools/field-check-text.js (each with `why`: claim ids or { rule })
  function pathwayFor(s) { return s.pathway || (s.place.kind === "setting" ? SETTING_PATH[s.place.setting] : "") || GROUP_PATH[s.group.id] || ""; }
  function prepare(s, defs) {
    var path = pathwayFor(s), d = defs.pathways[path] || defs.general;
    var first = (d.first && (d.first[s.decision] || d.first.any)) || defs.general.first.any;
    var qs = (d.questions || []).slice(0, 3);
    return { pathway: path, first: first, questions: qs, inclusion: d.inclusion || defs.general.inclusion,
      missing: ["place", "group", "decision"].filter(function (k) { return k === "place" ? !s.place.kind : k === "group" ? !s.group.id : !s.decision; }) };
  }

  // ---------- findings and changes ----------
  // a finding belongs to the place and option it was recorded for; a change of either flags it, never moves it
  function review(s) {
    var k = keyOf(s), out = { current: [], stale: [] };
    s.findings.forEach(function (f) { (f.key && f.key !== k ? out.stale : out.current).push(f); });
    return out;
  }
  function addFinding(s, f, n, today) {
    var x = cleanFinding(Object.assign({ id: "f-" + Math.floor(n).toString(36) }, f, { key: keyOf(s), on: today || "" }));
    if (x) s.findings = s.findings.concat([x]).slice(0, LIMIT.findings);
    return x;
  }
  // accounts that disagree on the same check are shown side by side, never merged
  function competing(s) {
    var by = {};
    review(s).current.forEach(function (f) { if (f.status === "contested" || f.kind === "account") (by[f.kind] = by[f.kind] || []).push(f); });
    return by;
  }
  function decide(s, choice, reason, today) {
    if (CHOICES.indexOf(choice) < 1) return { ok: false, why: "choice" };
    if (!str(reason)) return { ok: false, why: "reason" };
    var earlier = s.change.earlier || s.rationale || "";
    var h = s.change.history.concat([{ id: "h" + s.change.history.length, choice: choice, reason: str(reason), on: today || "" }]).slice(-20);
    s.change = { choice: choice, reason: str(reason), earlier: earlier, history: h };
    return { ok: true };
  }

  // ---------- costs ----------
  function convert(v, from, to) {
    if (from === to) return { ok: true, v: v, step: "" };
    var f = CONVERT[from + ">" + to]; if (!f) return { ok: false, why: "units" };
    var o = Math.round(v * f * 1e6) / 1e6;   // 25.16 x 10000 is 251600, not 251599.99999999997
    return { ok: true, v: o, step: v + " " + from + " x " + f + " = " + o + " " + to };
  }
  function disputed(ref) { return DISPUTED.indexOf(String(ref || "")) >= 0; }
  // one line: quantity x rate, with any conversion written out; nothing becomes zero by being blank
  function line(c) {
    if (disputed(c.ref)) return { state: "disputed", why: "This figure is disputed in its source, so it is not used." };
    var q = parseNum(c.qty), r = parseNum(c.rate);
    if (c.zero && (q === 0 || r === 0)) return { state: "zero", total: 0, steps: ["Entered as zero on purpose"] };
    if (q === null || r === null) return { state: "unknown", why: q === null ? "quantity not given" : "rate not given" };
    if (isNaN(q) || isNaN(r) || q < 0 || r < 0) return { state: "invalid", why: "a number could not be read" };
    if ((q === 0 || r === 0) && !c.zero) return { state: "unknown", why: "a zero needs to be marked as intended" };
    if (!c.currency) return { state: "unknown", why: "currency not given" };
    if (!c.year) return { state: "unknown", why: "price year not given" };
    var steps = [];
    if (c.rateUnit && c.unit && c.rateUnit !== c.unit) { var cv = convert(q, c.unit, c.rateUnit); if (!cv.ok) return { state: "invalid", why: "the quantity's unit and the rate's unit do not convert" }; steps.push(cv.step); q = cv.v; }
    var t = Math.round(q * r * 100) / 100;
    steps.push(q + " " + (c.rateUnit || c.unit) + " x " + r + " " + c.currency + " = " + t + " " + c.currency);
    return { state: "ok", total: t, steps: steps };
  }
  // totals per currency and price year; a shared component once; anything unknown keeps the total open
  function totals(costs) {
    var groups = {}, seenShared = {}, open = [], held = [];
    costs.forEach(function (c) {
      var l = line(c);
      if (c.shared) { if (seenShared[c.shared]) { held.push({ id: c.id, why: "shared with an earlier line" }); return; } seenShared[c.shared] = 1; }
      if (l.state === "ok" || l.state === "zero") { var k = c.currency + " " + c.year; groups[k] = (groups[k] || 0) + l.total; }
      else if (l.state === "disputed") held.push({ id: c.id, why: l.why });
      else open.push({ id: c.id, why: l.why });
    });
    return { groups: groups, open: open, held: held, complete: open.length === 0 && Object.keys(groups).length > 0 };
  }

  // ---------- geography ----------
  // record: { name, boundary } (the date of the boundary the figure uses); spine: districts with `from` (2011 crosswalk)
  // a city inside a district never takes the district's label; a split, merger or different date withholds the join
  function districtJoin(rec, spine, boundary) {
    if (!rec || !str(rec.name)) return { state: "withheld", why: "no district named" };
    if (boundary && rec.boundary && rec.boundary !== boundary) return { state: "withheld", why: "the figure uses boundaries of " + rec.boundary + ", the map uses " + boundary };
    var n = rec.name.toLowerCase().replace(/[^a-z]/g, "");
    var hits = (spine || []).filter(function (d) { return d.names.some(function (x) { return x.toLowerCase().replace(/[^a-z]/g, "") === n; }); });
    if (!hits.length) return { state: "withheld", why: "no current district with that name" };
    if (hits.length > 1) return { state: "withheld", why: "more than one current district carries that name" };
    var d = hits[0];
    if (d.from && d.from.length > 1) return { state: "withheld", why: "the district was formed from more than one earlier district, so an earlier figure cannot be given to it" };
    if (d.from && d.from.length === 1 && d.from[0].share < 1) return { state: "withheld", why: "the district holds only part of the earlier district" };
    return { state: "joined", id: d.id };
  }
  // two or three places can sit side by side only on the same measure, version, period and unit
  function comparable(readings) {
    if (!Array.isArray(readings) || readings.length < 2 || readings.length > 3) return { ok: false, why: "two or three places" };
    var f = ["measure", "version", "period", "unit", "level"], a = readings[0];
    for (var i = 1; i < readings.length; i++) for (var j = 0; j < f.length; j++) if (readings[i][f[j]] !== a[f[j]]) return { ok: false, why: "different " + f[j], field: f[j] };
    return { ok: true };
  }

  // ---------- the hand-over to an assessment (Assess a heat investment) ----------
  // what the sheet would add: evidence (findings, by stable id), cost lines into the funding case review, the field part
  // (place, group, decision, change, questions) and indicator ids. Returns rows with add | same | update | conflict.
  function payload(s) {
    var key = keyOf(s), items = [];
    review(s).current.forEach(function (f) {
      items.push({ target: "evidence", id: "fc-" + s.id + "-" + f.id, value: { source: "Field check: " + f.kind, local: f.text.slice(0, LIMIT.short), scope: s.place.label, date: f.on, method: f.method, limits: f.uncertainty, confidence: f.status === "contested" ? "contested account" : "" } });
    });
    s.costs.forEach(function (c) {
      var l = line(c);
      if (l.state === "disputed") return;
      items.push({ target: "cost", id: "fc-" + s.id + "-" + c.id, value: { view: "budget", desc: c.desc, amount: l.state === "ok" || l.state === "zero" ? String(l.total) : "", currency: c.currency, year: c.year,
        confidence: c.kind || "", note: (l.steps || []).join("; ") + (l.state === "unknown" ? "Open: " + l.why : ""), ref: c.ref } });
    });
    s.indicators.forEach(function (id) { items.push({ target: "indicator", id: id, value: id }); });
    items.push({ target: "field", id: "fc-" + s.id, value: { sheet: s.id, place: s.place.label, group: s.group.label || s.group.id, period: s.group.period, decision: s.decision, pathway: pathwayFor(s),
      choice: s.change.choice, reason: s.change.reason, earlier: s.change.earlier, key: key.slice(0, LIMIT.short),
      questions: QUESTIONS.reduce(function (o, q) { o[q] = s.questions[q] || ""; return o; }, {}) } });
    return items;
  }
  function existing(a, it) {
    var find = function (list) { return (Array.isArray(list) ? list : []).filter(function (e) { return e && e.id === it.id; })[0]; };
    if (it.target === "evidence") return find(a.evidence);
    if (it.target === "cost") return obj(a.review) ? find(a.review.costs) : undefined;
    if (it.target === "indicator") return obj(a.indicators) && (a.indicators.selected || []).indexOf(it.id) >= 0 ? it.id : undefined;
    if (it.target === "field") return obj(a.field) ? find(a.field.items) : undefined;
  }
  function strip(x) { if (!obj(x)) return x; var o = {}; for (var k in x) if (own(x, k) && k !== "id") o[k] = x[k]; return o; }
  // compare on the fields the sheet sends, so fields the assessment adds of its own never count as an edit
  function sent(cur, value) { if (!obj(value)) return cur; var o = {}; for (var k in value) if (own(value, k)) o[k] = cur && own(cur, k) ? cur[k] : undefined; return o; }
  function preview(s, a) {
    var imported = (a && a.field && a.field.imported) || {};
    return payload(s).map(function (it) {
      var cur = a ? existing(a, it) : undefined, h = hash(it.value);
      if (cur === undefined) return Object.assign({ action: "add" }, it);
      var now = hash(sent(strip(cur), it.value));
      if (it.target === "indicator" || now === h) return Object.assign({ action: "same" }, it);
      if (imported[it.id] && imported[it.id] === now) return Object.assign({ action: "update" }, it);   // untouched since the last import
      return Object.assign({ action: "conflict", current: strip(cur) }, it);   // edited in the assessment: kept unless the user chooses
    });
  }
  // apply the chosen rows to a copy; conflicts are kept as they are unless choices[id] === "replace"
  function apply(s, a, choices, selected) {
    var b = JSON.parse(JSON.stringify(a)), rows = preview(s, a), done = [];
    b.field = obj(b.field) ? b.field : { items: [], imported: {} }; b.field.items = Array.isArray(b.field.items) ? b.field.items : []; b.field.imported = obj(b.field.imported) ? b.field.imported : {};
    rows.forEach(function (r) {
      if (selected && selected.indexOf(r.id) < 0) return;
      if (r.action === "same") return;
      if (r.action === "conflict" && !(choices && choices[r.id] === "replace")) return;
      var v = Object.assign({ id: r.id }, r.value);
      if (r.target === "evidence") { b.evidence = (b.evidence || []).filter(function (e) { return e.id !== r.id; }).concat([v]); }
      else if (r.target === "cost") { b.review = obj(b.review) ? b.review : { costs: [] }; b.review.costs = (b.review.costs || []).filter(function (e) { return e.id !== r.id; }).concat([Object.assign({ recur: "one-off", alloc: "", share: "", reason: "", payer: "", category: "" }, v)]); }
      else if (r.target === "indicator") { b.indicators = obj(b.indicators) ? b.indicators : { selected: [], plan: {}, change: "" }; if (b.indicators.selected.indexOf(r.id) < 0) b.indicators.selected = b.indicators.selected.concat([r.id]); }
      else if (r.target === "field") { b.field.items = b.field.items.filter(function (e) { return e.id !== r.id; }).concat([v]); }
      b.field.imported[r.id] = hash(r.value);
      done.push(r.id);
    });
    return { assessment: b, done: done };
  }

  // ---------- reading one action in a heat action plan ----------
  var HAP_FIELDS = ["plan", "agency", "budget", "delivery", "maintenance", "outcome", "distribution"];
  var HAP_STATES = ["not-assessed", "documented", "partly", "not-found", "conflicting", "na"];
  function cleanReading(r) {
    if (!obj(r) || !ID.test(String(r.id || ""))) return null;
    var o = { id: r.id, plan: str(r.plan, LIMIT.short), action: str(r.action, LIMIT.short), fields: {} };
    HAP_FIELDS.forEach(function (f) {
      var x = obj(r.fields) && obj(r.fields[f]) ? r.fields[f] : {};
      o.fields[f] = { state: pick(x.state, HAP_STATES, "not-assessed"), source: str(x.source, LIMIT.short), page: str(x.page, 20), year: YEAR.test(String(x.year || "")) ? String(x.year) : "",
        reviewed: DATE.test(String(x.reviewed || "")) ? x.reviewed : "", reason: str(x.reason), external: x.external === true };
    });
    return o;
  }
  // what each state may say: silence is what was not found in what was read, never a verdict
  function readingProblems(r) {
    var out = [];
    HAP_FIELDS.forEach(function (f) {
      var x = r.fields[f];
      if ((x.state === "na" || x.state === "conflicting") && !x.reason) out.push({ field: f, why: "needs a reason" });
      if ((x.state === "documented" || x.state === "partly" || x.state === "conflicting") && !x.source) out.push({ field: f, why: "needs the source read" });
      if (x.state !== "not-assessed" && !x.reviewed) out.push({ field: f, why: "needs the date it was read" });
    });
    return out;
  }

  // ---------- printing and sharing ----------
  // shared text leaves out free text unless the user includes it
  function shareText(s, defs, include) {
    var p = prepare(s, defs), L = [];
    L.push((defs.words.place || "Place") + ": " + (s.place.label || defs.words.open));
    L.push((defs.words.group || "Group and period") + ": " + [s.group.label || (defs.groups[s.group.id] || {}).label || "", s.group.period].filter(Boolean).join(", "));
    L.push((defs.words.decision || "Decision") + ": " + ((defs.decisions[s.decision] || {}).label || ""));
    L.push((defs.words.first || "First check") + ": " + p.first.text);
    p.questions.forEach(function (q, i) { L.push((i + 1) + ". " + q.text); });
    if (include) { if (s.rationale) L.push((defs.words.rationale || "Why this place") + ": " + s.rationale); if (s.change.choice) L.push((defs.words.change || "What changed") + ": " + s.change.choice + ". " + s.change.reason); }
    return L.join("\n");
  }
  function csv(s) {
    var rows = [["kind", "text", "timing", "method", "uncertainty", "status", "recorded"]].concat(s.findings.map(function (f) { return [f.kind, f.text, f.timing, f.method, f.uncertainty, f.status, f.on]; }));
    return rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
  }

  return { KEY: KEY, FORMAT: FORMAT, SCHEMA: SCHEMA, LIMIT: LIMIT, PLACE: PLACE, SETTINGS: SETTINGS, GROUPS: GROUPS, DECISIONS: DECISIONS, PATHWAYS: PATHWAYS, KINDS: KINDS, FSTATUS: FSTATUS,
    CHOICES: CHOICES, CKIND: CKIND, QUESTIONS: QUESTIONS, CONVERT: CONVERT, DISPUTED: DISPUTED, HAP_FIELDS: HAP_FIELDS, HAP_STATES: HAP_STATES, GROUP_PATH: GROUP_PATH, SETTING_PATH: SETTING_PATH,
    str: str, esc: esc, csvCell: csvCell, parseNum: parseNum, hash: hash, blank: blank, clean: clean, started: started, migrate: migrate, readStore: readStore, writeStore: writeStore, keyOf: keyOf,
    pathwayFor: pathwayFor, prepare: prepare, review: review, addFinding: addFinding, competing: competing, decide: decide, convert: convert, disputed: disputed, line: line, totals: totals,
    districtJoin: districtJoin, comparable: comparable, payload: payload, preview: preview, apply: apply, cleanReading: cleanReading, readingProblems: readingProblems, shareText: shareText, csv: csv };
}));
