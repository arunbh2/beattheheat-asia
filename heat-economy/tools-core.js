// Common Shade: the arithmetic behind "Work it through" (/heat-economy/work-it-through/), Phase 4 of
// briefs/heat-economy-1000x-prompt.md. Pure functions on the reader's own figures, shared by the page script
// (heat-economy/tools.js), the builder and tools/check-heat-economy.js, so the numbers on the page are the ones tested.
// Nothing here holds a default figure, a source or a recommendation: a tool shows who carries a cost under each
// arrangement the reader enters, and never says which to choose. Money is never converted between currencies.
(function (root) {
  "use strict";
  const num = v => { const n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(/,/g, "")); return isFinite(n) && n >= 0 ? n : null; };
  const round = (n, d = 0) => n == null ? null : Math.round(n * 10 ** d) / 10 ** d;

  // 1. Rest and earnings: what a rest pattern costs, and who carries it, under three ways of paying.
  // in: pay (per day), hours (worked per day), rest (minutes of rest per hour), days (in the hot season)
  function rest(i) {
    const pay = num(i.pay), hours = num(i.hours), restMin = num(i.rest), days = num(i.days);
    if (pay == null || !hours || restMin == null || restMin >= 60) return { ok: false, missing: ["pay", "hours", "rest"].filter(k => num(i[k]) == null || (k === "hours" && !hours) || (k === "rest" && num(i.rest) >= 60)) };
    const share = restMin / 60, restHours = hours * share, perDay = pay * share, season = days ? perDay * days : null;
    return { ok: true, share: round(share * 100, 1), restHours: round(restHours, 2), perDay: round(perDay, 2), season: season == null ? null : round(season, 2),
      arrangements: [
        { id: "unpaid", worker: round(perDay, 2), employer: 0 },        // paid by output or time worked: the worker's pay falls
        { id: "paid", worker: 0, employer: round(perDay, 2) },          // rest counted as paid time: the employer pays for it
        { id: "rate", worker: 0, employer: round(perDay, 2) }           // piece rate raised to keep daily pay whole
      ] };
  }

  // 2. A household's hot season: the reader's own monthly costs, added up for the months they enter.
  // in: months, cooling, water, health, borrowing (per month), daysLost and dayPay (work lost), income (per month, optional)
  function household(i) {
    const months = num(i.months); if (!months) return { ok: false, missing: ["months"] };
    const parts = { cooling: num(i.cooling) || 0, water: num(i.water) || 0, health: num(i.health) || 0, borrowing: num(i.borrowing) || 0 };
    const lost = (num(i.daysLost) || 0) * (num(i.dayPay) || 0);
    const monthly = parts.cooling + parts.water + parts.health + parts.borrowing + lost, season = monthly * months, income = num(i.income);
    return { ok: true, monthly: round(monthly, 2), season: round(season, 2), lostEarnings: round(lost, 2), parts, share: income ? round(monthly / income * 100, 1) : null };
  }

  // 3. What a heat plan costs to run: one-time and yearly costs kept apart, and every yearly line with no payer named.
  // in: rows [{ measure, once, yearly, payer }]; a payer of "" or "Not decided yet" counts as not named
  function plan(rows) {
    const R = (rows || []).filter(r => r && (r.measure || num(r.once) || num(r.yearly)));
    const named = r => r.payer && !/^\s*not decided yet\s*$/i.test(r.payer);
    const once = R.reduce((a, r) => a + (num(r.once) || 0), 0), yearly = R.reduce((a, r) => a + (num(r.yearly) || 0), 0);
    const orphans = R.filter(r => (num(r.yearly) || 0) > 0 && !named(r));
    return { ok: R.length > 0, rows: R.length, once: round(once, 2), yearly: round(yearly, 2), orphans: orphans.map(r => r.measure || "(unnamed measure)"), orphanYearly: round(orphans.reduce((a, r) => a + (num(r.yearly) || 0), 0), 2) };
  }

  // 4. The employer's ledger: costs of heat already carried, beside the costs of measures, from the employer's own figures.
  // No payback or return is calculated: the two sides are shown as entered.
  function employer(i) {
    const carried = { absence: (num(i.absenceDays) || 0) * (num(i.absenceCost) || 0), turnover: (num(i.leavers) || 0) * (num(i.replaceCost) || 0), defects: num(i.defects) || 0, overtime: num(i.overtime) || 0 };
    const measures = { once: num(i.measuresOnce) || 0, yearly: num(i.measuresYearly) || 0 };
    const carriedYear = carried.absence + carried.turnover + carried.defects + carried.overtime;
    return { ok: carriedYear > 0 || measures.once > 0 || measures.yearly > 0, carried: Object.fromEntries(Object.entries(carried).map(([k, v]) => [k, round(v, 2)])), carriedYear: round(carriedYear, 2), measures };
  }

  const api = { num, round, rest, household, plan, employer };
  if (typeof module === "object" && module.exports) module.exports = api; else root.HXTOOLS = api;
})(typeof window !== "undefined" ? window : this);
