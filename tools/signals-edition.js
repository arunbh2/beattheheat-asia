#!/usr/bin/env node
// Common Shade: the monthly heat briefing on Signals. One file per month, data/site/signals-editions/<YYYY-MM>.json, is the
// one selection behind /signals/ (which opens with the newest edition), its permanent page /signals/<YYYY-MM>/, the text
// download and llms-full.txt. The file holds the editor's words and a snapshot of the steps the Signals records dated in the
// month, taken on the day the research was checked. Pages draw the month from the snapshot, so a later record can never
// rewrite an edition; what was added or moved afterwards is listed beside it ("Since this edition").
//
// A step belongs to a month by the date it happened, in the place that issued it. When Common Shade added or updated a
// record never counts. A rule announced in November and in force from December is in December; a November announcement
// found in December is not.
//
//   node tools/signals-edition.js status                      each edition: its label, what is not in its snapshot yet
//   node tools/signals-edition.js snapshot 2026-12            takes the snapshot again (an edition still open only)
//   node tools/signals-edition.js close 2026-12 --checked D   marks the month complete: refuses before the month has ended,
//                                                             or while a dated step is missing from the snapshot
//   node tools/signals-edition.js revise 2026-12 "note" --date D   records a correction; the words are then edited by hand
// The month-end steps are in docs/signals-monthly.md. Rules are tested on fixtures in tools/check-signals-edition.js.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const SM = require("./signals-model.js");
const ROOT = path.join(__dirname, ".."), DIR = path.join(ROOT, "data", "site", "signals-editions");
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = id => `${MONTHS[+id.slice(5, 7) - 1]} ${id.slice(0, 4)}`;
const KIND = { finding: "Finding", gathering: "Gathering", guidance: "Guidance", commitment: "Commitment" };

const file = id => path.join(DIR, `${id}.json`);
const load = id => JSON.parse(fs.readFileSync(file(id), "utf8"));
const all = () => fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).sort().map(f => load(f.slice(0, 7))) : [];
// the newest edition stays at the top of Signals until the next one is published; a month passing never makes one
const current = list => list.slice().sort((a, b) => a.id.localeCompare(b.id)).pop() || null;

// every step the records date from..to, oldest first. No clock is read: a step scheduled inside the range is included only
// when asOf has reached it, so the same call gives the same month whenever it runs
function select(D, CHECKS, from, to, asOf) {
  const rows = [], end = asOf < to ? asOf : to;
  for (const s of D.signals) {
    const push = (date, what, item, anchor, state, src) => rows.push({ date, anchor, record: s.id, kind: s.kind, what, title: s.title, item, places: s.places || [], where: s.where, evidence: state, source: src });
    if (s.kind === "commitment") {
      for (const d of s.deliverables || []) {
        for (const m of d.milestones || []) if (DAY.test(m.date || "") && m.date >= from && m.date <= end) {
          const first = (m.evidence || [])[0], x = first && s.sources.find(q => q.id === first.source);
          push(m.date, SM.STEPS[m.step].label, d.what, `${s.id}--${d.id}--${m.id}`, SM.milestoneState(m, s, CHECKS).state, x ? { label: x.label, url: x.url, type: x.type } : null);
        }
        for (const v of d.events || []) if (DAY.test(v.date || "") && v.date >= from && v.date <= end) push(v.date, SM.EVENTS[v.step], d.what, `${s.id}--${d.id}`, SM.milestoneState(v, s, CHECKS).state, null);
      }
    } else if (DAY.test(s.date || "") && s.date >= from && s.date <= end) {
      const x = (s.sources || [])[0];
      push(s.date, KIND[s.kind] || s.kind, s.title, s.id, x && x.type === "original" ? "confirmed" : "reported", x ? { label: x.label, url: x.url, type: x.type } : null);
    }
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date) || a.anchor.localeCompare(b.anchor));
}
const totals = rows => ({ steps: rows.length, initiatives: new Set(rows.map(r => r.record)).size });
const hash = rows => crypto.createHash("sha256").update(JSON.stringify(rows)).digest("hex").slice(0, 16);

function snapshot(E, D, CHECKS) { const rows = select(D, CHECKS, E.period.from, E.period.to, E.covered_to); return { taken: E.checked, rows, hash: hash(rows) }; }
// what the live records say now that the edition does not: steps dated in the month but recorded after the snapshot, steps
// whose date or place in the record changed, and later steps on the same initiatives
function since(E, D, CHECKS, today) {
  const have = new Map(E.snapshot.rows.map(r => [r.anchor, r])), now = select(D, CHECKS, E.period.from, E.period.to, today);
  const ids = new Set(E.snapshot.rows.map(r => r.record));
  const live = new Map(select(D, CHECKS, "0000-01-01", "9999-12-31", today).map(r => [r.anchor, r]));
  const nextDay = new Date(Date.parse(E.period.to + "T00:00:00Z") + 864e5).toISOString().slice(0, 10);
  return {
    late: now.filter(r => !have.has(r.anchor)),
    changed: E.snapshot.rows.filter(r => { const l = live.get(r.anchor); return !l || l.date !== r.date || l.evidence !== r.evidence; }).map(r => ({ was: r, now: live.get(r.anchor) || null })),
    later: select(D, CHECKS, nextDay, "9999-12-31", today).filter(r => ids.has(r.record))
  };
}
// the words for how much of the month is covered. An edition reads as complete only once it has been closed
const dayMonth = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`;
function status(E, today) {
  const name = monthName(E.id), m = name.split(" ")[0], complete = !!E.closed;
  const range = `${+E.period.from.slice(8)} to ${dayMonth(E.covered_to)} ${E.id.slice(0, 4)}`;
  return { complete, name, label: complete ? `${name}, complete` : `${m} so far`, range, checked: E.checked,
    ended: today > E.period.to, note: complete ? `Closed on ${SM.date(E.closed)}, after a last search for late publications and corrections.` : today > E.period.to ? `The month has ended. A last search for late publications and corrections has not been recorded yet.` : `The month is still open. It is closed only after a last search for late publications and corrections.` };
}
// the rules an edition keeps, as a list of problems
function validate(E, D, CHECKS) {
  const P = [], byId = new Map(D.signals.map(s => [s.id, s])), bad = (c, m) => { if (!c) P.push(`${E.id}: ${m}`); };
  bad(/^\d{4}-\d{2}$/.test(E.id) && E.period.from === `${E.id}-01` && E.period.to.slice(0, 7) === E.id, "the period is the calendar month of its id");
  bad(E.covered_to >= E.period.from && E.covered_to <= E.period.to && E.covered_to <= E.checked, "covered_to sits inside the month and not after the check date");
  bad(!E.closed || (E.closed > E.period.to && E.covered_to === E.period.to && E.checked > E.period.to), "an edition is closed only after its month has ended, checked again after the last day");
  bad((E.items || []).length <= 5, "at most five reported items");
  bad(E.snapshot && E.snapshot.rows, `no snapshot: node tools/signals-edition.js snapshot ${E.id}`);
  if (!E.snapshot) return P;
  bad(hash(E.snapshot.rows) === E.snapshot.hash, "the snapshot was edited by hand; take it again, or record a revision");
  bad(E.snapshot.rows.every(r => r.date >= E.period.from && r.date <= E.covered_to), "a snapshot row is dated outside the days covered");
  E.snapshot.rows.forEach(r => bad((E.notes || {})[r.anchor], `no consequence is written for ${r.anchor}`));
  Object.keys(E.notes || {}).forEach(a => bad(E.snapshot.rows.some(r => r.anchor === a), `a note names a step that is not in the month: ${a}`));
  const src = pair => { const s = byId.get(pair[0]); return s && s.sources.find(x => x.id === pair[1]); };
  const textOf = id => { const s = byId.get(id); return s ? JSON.stringify([s.title, s.summary, s.deliverables, s.reading]) : ""; };
  const inMonth = id => E.snapshot.rows.some(r => r.record === id);
  const nums = t => (String(t).replace(/\b(19|20)\d{2}\b/g, "").match(/\d[\d,.]*\d|\d/g) || []);
  [E.lead].concat(E.items || []).filter(Boolean).forEach(it => {
    const at = it.id || "lead", recs = [...new Set(it.src.map(x => x[0]).concat(it.record))], body = [it.h, it.changed, it.unproven].concat(it.text || []).filter(Boolean).join(" ");
    bad(it.src.length && it.src.every(src), `${at}: every source is one of its record's own sources`);
    recs.forEach(r => bad(inMonth(r), `${at}: ${r} has no step dated in the days covered`));
    const t = recs.map(textOf).join(" ") + E.snapshot.rows.filter(r => recs.includes(r.record)).map(r => dayMonth(r.date)).join(" ");
    nums(body).forEach(n => bad(t.includes(n), `${at}: the figure ${n} is not in its record`));
  });
  bad(!!E.lead === E.snapshot.rows.length > 0, "a month with dated steps has a lead, and an empty month has none");
  bad(!E.lead || E.lead.question && /\?$/.test(E.lead.question), "the lead asks one question");
  ((E.ahead || {}).dates || []).forEach(d => { const s = byId.get(d.record);
    bad(DAY.test(d.date) && d.date > E.period.to, `ahead ${d.id}: a dated event after the month`);
    if (d.from === "enso") { const O = JSON.parse(fs.readFileSync(path.join(ROOT, "data/site/enso-outlook.json"), "utf8")); bad([O.status.next, O.status.issued].concat((O.history || []).map(h => h.issued)).includes(d.date), `ahead ${d.id}: the date is the outlook record's next bulletin`); }
    else { const x = s && s.sources.find(q => q.id === d.source), day = `${+d.date.slice(8)} ${MONTHS[+d.date.slice(5, 7) - 1]}`;
      const c = x && SM.sourceCheck(x.url, CHECKS).content.some(k => Object.entries(k.terms || {}).some(([t, ok]) => ok && t.includes(day)));
      bad(c, `ahead ${d.id}: ${day} was not found on its source by the check`); } });
  ((E.ahead || {}).questions || []).forEach(q => bad(/\?$/.test(q), "a question for next month ends as a question, never as an event"));
  (E.revisions || []).forEach(r => bad(DAY.test(r.date) && r.note, "a revision has a date and a note"));
  return P;
}
module.exports = { ROOT, DIR, all, load, current, select, snapshot, since, status, validate, totals, hash, monthName, dayMonth, file };

if (require.main === module) {
  const [cmd, id, ...rest] = process.argv.slice(2), opt = k => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : null; };
  const D = require("./signals-text.js").load(), C = require("./signals-text.js").checks(), today = new Date().toISOString().slice(0, 10);
  const save = E => fs.writeFileSync(file(E.id), JSON.stringify(E, null, 1) + "\n"), stop = m => { console.error(m); process.exit(1); };
  const E = id && fs.existsSync(file(id)) ? load(id) : null;
  if (cmd === "status" || !cmd) {
    for (const x of all()) { const s = status(x, today), n = x.snapshot ? since(x, D, C, today) : null;
      console.log(`${x.id}: ${s.label}, ${s.range}, checked ${x.checked}. ${s.note}`);
      if (n) { n.late.forEach(r => console.log(`  not in the snapshot: ${r.date} ${r.anchor}`)); n.changed.forEach(r => console.log(`  changed since: ${r.was.anchor}`)); console.log(`  later steps on the same initiatives: ${n.later.length}`); }
      validate(x, D, C).forEach(p => console.log("  PROBLEM " + p)); }
  } else if (!E) stop(`No edition ${id || ""} in data/site/signals-editions/.`);
  else if (cmd === "snapshot") {
    if (E.closed) stop(`${id} is closed. Record a correction with: node tools/signals-edition.js revise ${id} "what changed" --date ${today}`);
    E.snapshot = snapshot(E, D, C); save(E); const t = totals(E.snapshot.rows); console.log(`${id}: ${t.steps} dated steps on ${t.initiatives} initiatives, ${E.period.from} to ${E.covered_to}`);
    validate(E, D, C).forEach(p => console.log("  to do: " + p));
  } else if (cmd === "close") {
    const on = opt("--checked"); if (!on || !DAY.test(on)) stop("Give the day the last search was done: --checked YYYY-MM-DD");
    if (on <= E.period.to || today <= E.period.to) stop(`${id} cannot be closed yet: the month ends on ${E.period.to}.`);
    if (on > today) stop("The check date is in the future.");
    const T = Object.assign({}, E, { covered_to: E.period.to, checked: on, closed: on }); T.snapshot = snapshot(T, D, C);
    const p = validate(T, D, C); if (p.length) stop("Not closed:\n- " + p.join("\n- "));
    save(T); console.log(`${id} closed on ${on}: ${T.snapshot.rows.length} dated steps. Rebuild, run the checks and publish.`);
  } else if (cmd === "revise") {
    const on = opt("--date"), note = rest.filter(x => !x.startsWith("--") && x !== on)[0]; if (!note || !on || !DAY.test(on)) stop('Give the note and its date: revise 2026-12 "what changed" --date YYYY-MM-DD');
    E.revisions = (E.revisions || []).concat([{ date: on, note }]); save(E); console.log(`${id}: revision recorded for ${on}. Edit the words, and add an entry to /corrections/ if a fact changed.`);
  } else stop("Unknown command. See the top of tools/signals-edition.js.");
}
