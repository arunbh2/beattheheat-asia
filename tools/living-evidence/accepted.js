// Living evidence: the studies a reviewer has signed off in data/evidence/inbox/*.json, shaped like the Evidence
// map's own records (data/core/EVIDENCE.json), with the extracted fields kept alongside. Used by tools/build-pages.js
// (the Evidence map) and tools/living-evidence/check.js. Pending and rejected candidates never leave the inbox.
"use strict";
const fs = require("fs"), path = require("path");
const { held } = require("../source-gate.js"); // a study withdrawn by a recorded decision stays in its inbox and leaves the map
const ROOT = path.join(__dirname, "..", ".."), INBOX = path.join(ROOT, "data", "evidence", "inbox");
const LOOPS = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "LOOPS.json"), "utf8")).map(l => l.id);
// the grade a reviewer gives, and how the Evidence map describes it (the map grades from these words)
// optional fields from a reviewed research batch (research/2026-12/pmc-frontiers/protocol.md): what was measured, what kind
// of result it is, and how far it travels; kept apart so a temperature drop is never read as a health benefit
const RESULT = ["measured result", "modelled result", "observational association", "participant-reported experience", "author interpretation"];
const TRANSFER = { local: "Evidence from the place studied", comparable: "Evidence from a comparable setting", global: "Needs local assessment before use" };
const GRADE = { peer: "Peer-reviewed study", preprint: "Preprint, awaiting review by other researchers", official: "Agency report", model: "Modelling study", other: "Working paper or research report" };

function load() {
  const problems = [], accepted = [], counts = { pending: 0, accept: 0, reject: 0, weeks: 0 };
  if (!fs.existsSync(INBOX)) return { accepted, problems, counts };
  // weekly queues (2026-W45) and named batches reviewed in a session (2026-11-gap-lenses)
  for (const f of fs.readdirSync(INBOX).filter(f => /^\d{4}-(W\d{2}|\d{2}-[a-z0-9-]+)\.json$/.test(f)).sort()) {
    let j; try { j = JSON.parse(fs.readFileSync(path.join(INBOX, f), "utf8")); } catch (e) { problems.push(`${f}: not valid JSON (${e.message})`); continue; }
    counts.weeks++;
    for (const c of j.candidates || []) {
      const d = c.decision, at = `${f}: "${String(c.title).slice(0, 60)}"`;
      if (!["pending", "accept", "reject"].includes(d)) { problems.push(`${at}: decision is "${d}"; use accept, reject or pending`); continue; }
      counts[d]++;
      if (d !== "accept" || held(c.id, c.url)) continue;
      const r = c.review || {}, cycles = String(r.cycle || "").split(/[,;\s]+/).filter(Boolean);
      const miss = [];
      if (!cycles.length) miss.push("cycle"); cycles.filter(id => !LOOPS.includes(id)).forEach(id => miss.push(`cycle "${id}" (not a cycle id)`));
      if (!r.finding || r.finding.trim().length < 20) miss.push("finding (one or two sentences in the reviewer's words)");
      if (!GRADE[r.grade]) miss.push(`grade (one of ${Object.keys(GRADE).join(", ")})`);
      if (!r.where) miss.push("where");
      if (!/^https?:\/\//.test(c.url || "")) miss.push("url");
      if (c.id && !/^[a-z0-9-]+$/.test(c.id)) miss.push("id (lower-case letters, digits and hyphens)");
      if (/—/.test(JSON.stringify(r))) miss.push("an em dash in the review (use a plain hyphen)");
      if (r.result_kind && !RESULT.includes(r.result_kind)) miss.push(`result_kind (one of ${RESULT.join(", ")})`);
      if (r.transfer && !TRANSFER[r.transfer]) miss.push(`transfer (one of ${Object.keys(TRANSFER).join(", ")})`);
      if (miss.length) { problems.push(`${at}: accepted but missing ${miss.join(", ")}`); continue; }
      const year = String(c.date || "").slice(0, 4);
      accepted.push({ id: c.id || null, cycles, week: j.week, study: {
        by: [c.first_author, c.venue].filter(Boolean).join(", ") + (year ? `, ${year}` : ""), title: c.title, url: c.url, type: GRADE[r.grade], where: r.where,
        scale: r.sample_size ? `Sample: ${r.sample_size}` : "", limit: r.limit || "", finding: r.finding.trim(),
        living: { week: j.week, grade: r.grade, sample_size: r.sample_size || "", effect_size: r.effect_size || "", unit_cost: r.unit_cost || "",
          agro_climatic_zone: r.agro_climatic_zone || "", failure_modes: r.failure_modes || "", streams: c.streams || [],
          outcome: r.outcome || "", result_kind: r.result_kind || "", transfer: r.transfer ? TRANSFER[r.transfer] : "" } } });
    }
  }
  return { accepted, problems, counts };
}
module.exports = { load, GRADE, LOOPS, RESULT, TRANSFER };
