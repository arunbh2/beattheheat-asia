// Common Shade: the three calculations behind "Before summer. Before the hottest day. After a loss." (Phase 5.8).
// Shared by the page script (urban-heat-risk/uhr.js), the builder (tools/build-urban-heat-risk.js, which shows the worked
// examples without JavaScript) and the check (tools/check-urban-heat-risk.js). No defaults stand in for a reader's figure:
// a blank is null, never zero, and a calculation that cannot be done says why instead of giving a number.
//   shade(intervals, opts)     shade coverage in person-minutes, observed, simulated and hypothetical kept apart
//   trigger(input)             would a consecutive-day rule have triggered, when, and how the payment meets the loss
//   timeline(input)            hours from a forecast to the heat, the hours the steps take, the margin, and what is missing
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_UHR = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const num = v => (v === null || v === undefined || v === "" || (typeof v === "number" && !isFinite(v))) ? null : (isFinite(+v) ? +v : NaN);
  const KIND = { observed: "Observed", simulated: "Simulated", hypothetical: "Hypothetical" };

  // "10:30" or minutes -> minutes from midnight; null when blank; NaN when unreadable
  function clock(v) {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    const m = String(v).trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return NaN;
    const h = +m[1], mi = +m[2];
    return h > 24 || mi > 59 ? NaN : h * 60 + mi;
  }

  // ---- A. Where does the shade fall when people need it? ----
  // Each interval: { start, end, total, shaded, kind }. Coverage = sum(shaded x minutes) / sum(total x minutes).
  // opts.window = { start, end } gives observation coverage (observed minutes / window minutes), reported separately.
  function shade(intervals, opts) {
    opts = opts || {};
    const rows = (intervals || []).map((r, i) => {
      const s = clock(r.start), e = clock(r.end), t = num(r.total), sh = num(r.shaded), kind = r.kind || "observed";
      const row = { i, start: r.start, end: r.end, kind, minutes: null, total: t, shaded: sh, problems: [] };
      if (!KIND[kind]) row.problems.push("unknown kind");
      if (s === null || e === null) row.problems.push("missing time");
      else if (isNaN(s) || isNaN(e)) row.problems.push("unreadable time");
      else if (e <= s) row.problems.push("ends before it starts");
      else row.minutes = e - s;
      if (t === null || sh === null) row.missing = true;
      else if (isNaN(t) || isNaN(sh) || t < 0 || sh < 0) row.problems.push("a count below zero or unreadable");
      else if (sh > t) row.problems.push("more people in shade than people counted");
      row.s = s; row.e = e;
      return row;
    });
    // overlapping intervals of the same kind would count the same minutes twice
    const timed = rows.filter(r => r.minutes !== null).sort((a, b) => a.s - b.s);
    for (let a = 0; a < timed.length; a++) for (let b = a + 1; b < timed.length; b++) {
      if (timed[a].kind === timed[b].kind && timed[b].s < timed[a].e) { timed[b].problems.push("overlaps interval " + (timed[a].i + 1)); }
    }
    const invalid = rows.filter(r => r.problems.length);
    const byKind = {};
    for (const k of Object.keys(KIND)) {
      const use = rows.filter(r => r.kind === k && !r.problems.length);
      if (!use.length) continue;
      const counted = use.filter(r => !r.missing);
      const num_ = counted.reduce((a, r) => a + r.shaded * r.minutes, 0), den = counted.reduce((a, r) => a + r.total * r.minutes, 0);
      const observedMin = counted.reduce((a, r) => a + r.minutes, 0), missingMin = use.filter(r => r.missing).reduce((a, r) => a + r.minutes, 0);
      byKind[k] = { label: KIND[k], numerator: num_, denominator: den, coverage: den > 0 ? num_ / den : null,
        status: den > 0 ? "ok" : "unavailable", reason: den > 0 ? "" : "No person-minutes were counted, so coverage cannot be worked out.",
        minutesCounted: observedMin, minutesMissing: missingMin, intervals: use.length };
    }
    let windowCoverage = null;
    if (opts.window) {
      const ws = clock(opts.window.start), we = clock(opts.window.end);
      if (ws !== null && we !== null && !isNaN(ws) && !isNaN(we) && we > ws && byKind.observed) windowCoverage = { minutes: we - ws, counted: byKind.observed.minutesCounted, share: Math.min(1, byKind.observed.minutesCounted / (we - ws)) };
    }
    return { status: invalid.length ? "invalid" : (Object.values(byKind).some(k => k.status === "ok") ? "ok" : "unavailable"),
      rows, invalid: invalid.map(r => ({ interval: r.i + 1, problems: r.problems })), byKind, observation: windowCoverage };
  }

  // ---- B. Would the protection pay when the loss occurs? ----
  // input: { series: [{ date: "YYYY-MM-DD", value: number|null }], days, threshold, inclusive (true: at or above),
  //          lossDate, lossAmount, payout, delayDays, needWithinDays }
  const dayMs = 864e5;
  const ymd = s => { const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); return isNaN(t) ? null : t; };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  function trigger(input) {
    const I = input || {}, n = num(I.days), thr = num(I.threshold), inclusive = I.inclusive !== false;
    const missing = [];
    if (n === null || isNaN(n) || n < 1 || n !== Math.floor(n)) missing.push("consecutive days (a whole number, 1 or more)");
    if (thr === null || isNaN(thr)) missing.push("threshold");
    const series = (I.series || []).map(d => ({ date: d.date, t: ymd(d.date), value: num(d.value) }));
    if (!series.length) missing.push("daily values");
    if (series.some(d => d.t === null)) missing.push("a date in the form YYYY-MM-DD");
    if (series.some(d => d.value !== null && isNaN(d.value))) missing.push("a readable value for every day (leave a day blank when it is missing)");
    for (let i = 1; i < series.length; i++) if (series[i].t !== null && series[i - 1].t !== null && series[i].t - series[i - 1].t !== dayMs) { missing.push("days in order with no gaps (a missing day is a blank value, not a skipped date)"); break; }
    if (missing.length) return { status: "cannot", missing };
    const pass = v => v === null ? null : (inclusive ? v >= thr : v > thr);
    const windows = [];
    for (let i = n - 1; i < series.length; i++) {
      const w = series.slice(i - n + 1, i + 1).map(d => pass(d.value));
      windows.push({ end: series[i].date, state: w.some(x => x === false) ? "fails" : (w.some(x => x === null) ? "unknown" : "qualifies") });
    }
    const first = windows.find(w => w.state === "qualifies");
    const firstUnknown = windows.find(w => w.state === "unknown");
    let status, date = null, uncertain = false;
    if (first) { status = "triggered"; date = first.end; uncertain = !!(firstUnknown && ymd(firstUnknown.end) < ymd(first.end)); }
    else if (firstUnknown) status = "indeterminate";
    else status = "no-trigger";
    const out = { status, firstDate: date, earliestUncertain: uncertain, earliestPossible: uncertain ? firstUnknown.end : null,
      rule: (inclusive ? "at or above " : "above ") + thr + " for " + n + " consecutive day" + (n > 1 ? "s" : ""),
      missingDays: series.filter(d => d.value === null).map(d => d.date), windows };
    // the loss beside the payment
    const loss = I.lossDate ? ymd(I.lossDate) : null, delay = num(I.delayDays), need = num(I.needWithinDays);
    const lossAmt = num(I.lossAmount), payAmt = num(I.payout);
    const cases = [];
    out.payDate = status === "triggered" && delay !== null && !isNaN(delay) && delay >= 0 ? iso(ymd(date) + delay * dayMs) : null;
    if (I.lossDate && loss === null) cases.push({ id: "bad-loss-date", text: "The loss date is not in the form YYYY-MM-DD." });
    if (loss !== null) {
      if (status === "no-trigger") cases.push({ id: "loss-no-payout", text: "A loss with no payout: the rule did not trigger, so the cover pays nothing for this loss. This gap is basis risk." });
      if (status === "indeterminate") cases.push({ id: "missing-data", text: "Missing days decide the answer: the rule might have triggered. Who fills a missing day, and from which record, is a term the contract settles." });
      if (status === "triggered" && out.payDate) {
        out.daysAfterLoss = Math.round((ymd(out.payDate) - loss) / dayMs);
        if (need !== null && !isNaN(need) && out.daysAfterLoss > need) cases.push({ id: "late", text: "Late payment: the money arrives " + out.daysAfterLoss + " days after the loss, later than the " + need + " days you entered as the time it is needed within." });
      }
      if (status === "triggered" && date && ymd(date) - loss > 30 * dayMs) cases.push({ id: "far", text: "The trigger date is more than a month after the loss: the payout and the loss may belong to different events." });
    } else if (status === "triggered") cases.push({ id: "payout-no-loss", text: "A payout with no loss entered: the rule triggered, but no loss is recorded. Paying on an index without a matching loss is the other side of basis risk." });
    if (status === "indeterminate" && loss === null) cases.push({ id: "missing-data", text: "Missing days decide the answer: the rule might have triggered." });
    if (status === "triggered" && delay === null) cases.push({ id: "no-delay", text: "No payment delay entered, so the payment date is unknown (not the same day)." });
    out.gap = loss !== null && lossAmt !== null && !isNaN(lossAmt) ? (status === "triggered" && payAmt !== null && !isNaN(payAmt) ? lossAmt - payAmt : (status === "no-trigger" ? lossAmt : null)) : null;
    out.cases = cases;
    return out;
  }

  // ---- C. Can anyone act before the heat arrives? ----
  // input: { issue: "YYYY-MM-DDTHH:MM", issueOffset: "+05:30", onset, onsetOffset, delay (hours),
  //          steps: [{ id, label, hours, group, who }] } ; steps with the same group run in parallel (the longest counts)
  const OFF = /^([+-])(\d{2}):?(\d{2})$/;
  function instant(local, off) {
    const m = String(local || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/), o = String(off || "").trim().match(OFF);
    if (!m) return { t: null, why: local ? "unreadable" : "missing" };
    if (!o) return { t: null, why: "time zone missing" };
    const utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - (o[1] === "-" ? -1 : 1) * (+o[2] * 60 + +o[3]) * 6e4;
    return { t: utc, why: "" };
  }
  const NEED = ["authorise", "release", "deliver"];
  function timeline(input) {
    const I = input || {}, flags = [];
    const a = instant(I.issue, I.issueOffset), b = instant(I.onset, I.onsetOffset);
    if (a.why) flags.push({ id: "issue-" + a.why.replace(/ /g, "-"), text: "Forecast issue time: " + a.why + "." });
    if (b.why) flags.push({ id: "onset-" + b.why.replace(/ /g, "-"), text: "Heat onset time: " + b.why + "." });
    let available = null;
    if (a.t !== null && b.t !== null) {
      available = (b.t - a.t) / 36e5;
      if (available <= 0) flags.push({ id: "impossible", text: "The heat starts before, or when, the forecast is issued: there is no time to act on this forecast." });
    }
    const steps = (I.steps || []).map(s => ({ id: s.id, label: s.label || s.id, hours: num(s.hours), group: s.group || s.id, who: (s.who || "").trim() }));
    const bad = steps.filter(s => s.hours !== null && (isNaN(s.hours) || s.hours < 0));
    bad.forEach(s => flags.push({ id: "bad-" + s.id, text: s.label + ": hours below zero or unreadable." }));
    const blank = steps.filter(s => s.hours === null);
    blank.forEach(s => flags.push({ id: "missing-" + s.id, text: s.label + ": no hours entered, so the total is unknown (not zero)." }));
    for (const id of NEED) if (!steps.some(s => s.id === id)) flags.push({ id: "absent-" + id, text: "No step for " + id + "." });
    const auth = steps.find(s => s.id === "authorise"); if (auth && !auth.who) flags.push({ id: "no-authority", text: "No one is named who can authorise action." });
    const rel = steps.find(s => s.id === "release"); if (rel && !rel.who) flags.push({ id: "no-resources", text: "No one is named who releases money or supplies." });
    const ver = (I.verify || "").trim(); if (!ver) flags.push({ id: "no-verification", text: "No one is named who checks that delivery happened." });
    // parallel steps share a group: the group takes its longest step, never the sum
    const groups = []; const gi = {};
    for (const s of steps) { if (!(s.group in gi)) { gi[s.group] = groups.length; groups.push({ group: s.group, steps: [] }); } groups[gi[s.group]].steps.push(s); }
    let needed = null;
    if (!blank.length && !bad.length) needed = groups.reduce((acc, g) => acc + Math.max.apply(null, g.steps.map(s => s.hours)), 0);
    const delay = num(I.delay);
    if (delay !== null && (isNaN(delay) || delay < 0)) flags.push({ id: "bad-delay", text: "The delay is below zero or unreadable." });
    const d = delay === null || isNaN(delay) || delay < 0 ? 0 : delay;
    const margin = available !== null && available > 0 && needed !== null ? available - needed - d : null;
    let status = "unknown";
    if (available !== null && available <= 0) status = "impossible";
    else if (margin !== null) status = margin >= 0 ? "in-time" : "late";
    if (status === "late") flags.push({ id: "late", text: "Delivery would come " + fmtH(-margin) + " after the heat arrives." });
    return { status, available, needed, delay: d, margin, groups: groups.map(g => ({ group: g.group, hours: g.steps.every(s => s.hours !== null && !isNaN(s.hours)) ? Math.max.apply(null, g.steps.map(s => s.hours)) : null, parallel: g.steps.length > 1, steps: g.steps.map(s => s.label) })), flags };
  }
  function fmtH(h) { if (h === null || h === undefined) return "unknown"; const r = Math.round(h * 10) / 10; return r + (Math.abs(r) === 1 ? " hour" : " hours"); }
  const pct = x => x === null || x === undefined ? "unavailable" : (Math.round(x * 1000) / 10) + "%";

  // the worked examples the brief fixes; synthetic, never exported as research data
  const EXAMPLES = {
    shade: { intervals: [{ start: "11:00", end: "11:30", total: 10, shaded: 4, kind: "observed" }, { start: "11:30", end: "11:45", total: 20, shaded: 16, kind: "observed" }], window: { start: "11:00", end: "12:00" } },
    trigger: { days: 3, threshold: 40, inclusive: true, series: [["2026-05-01", 40], ["2026-05-02", 41], ["2026-05-03", 40]].map(([date, value]) => ({ date, value })), lossDate: "2026-05-03", delayDays: 14, needWithinDays: 7 },
    timeline: { issue: "2026-04-20T06:00", issueOffset: "+05:30", onset: "2026-04-21T18:00", onsetOffset: "+05:30", delay: 0,
      steps: [{ id: "authorise", label: "Authorisation", hours: 4, who: "Example: district authority" }, { id: "release", label: "Release of money or supplies", hours: 8, who: "Example: city finance office" }, { id: "deliver", label: "Mobilisation and delivery", hours: 20, who: "Example: ward teams" }], verify: "Example: ward volunteers' checklist" }
  };
  return { shade, trigger, timeline, clock, fmtH, pct, KIND, EXAMPLES, version: 1 };
});
