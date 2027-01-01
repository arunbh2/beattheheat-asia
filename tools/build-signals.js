// Common Shade: /signals/, "Signals". External developments in heat policy, finance, research and practice, each with an
// inspectable record. Commitments are tracked deliverable by deliverable: a five-step checklist per deliverable (never a
// filled bar: evidence at one step does not stand in for the steps before it), then, folded, every milestone with the
// sources it rests on, what each source establishes and whether the site's source check confirmed it, what is unknown,
// the next evidence that would change the record, and when it was reviewed. Findings, gatherings and guidance keep their
// own shape and never climb the ladder. Each watch (COP31, the 2027 hot season) keeps its scope, cut-off and dated check-ins, and links to records
// rather than repeating them. Every record and milestone has a stable anchor.
// With no script, everything is on the page in order of latest development. signals/signals.js adds the finder (search,
// filters and views kept in the URL), saved records (this browser only), a print briefing and a text download.
// Model: tools/signals-model.js. Words shared with llms-full.txt: tools/signals-text.js. Data: data/site/signals.json and
// the derived data/site/signals-checks.json (node tools/signals-sync.js). Called by build-pages.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const SH = require("./shared-heat-text.js");
const fs = require("fs"), path = require("path"), T = require("./signals-text.js"), SM = require("./signals-model.js");
const ROOT = path.join(__dirname, "..");
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")), arr = x => Array.isArray(x) ? x : Object.values(x || {});

// the context every card needs: names for actions, people and places, the check records and today's date
function context(today) {
  const levers = Object.fromEntries(arr(J("data/core/LEVERS.json").levers || J("data/core/LEVERS.json")).map(l => [l.id, l.title]));
  const people = Object.fromEntries(arr(J("data/core/AT_RISK.json")).map(r => [r.id, r.name || r.title]));
  const countries = new Set(fs.readdirSync(path.join(ROOT, "countries"), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name));
  return { levers, people, countries, CHECKS: J("data/site/signals-checks.json"), today };
}
const PLACE = Object.assign({ global: "Global", region: "South and Southeast Asia" }, Object.fromEntries(Object.entries(require("./signals-context.js").NAME).map(([k, v]) => [k, v.replace(/^the /, "")])));
const STATE_MARK = { confirmed: "✓", reported: "◐", unverified: "○", scheduled: "◷", none: "–", na: "·" };

function render(esc, ctx) {
  const WATCHES = Object.fromEntries(J("data/site/signals.json").groups.filter(g => g.checkins).map(g => [g.id, g.label]));
  const ENSO_FINDING = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "data", "site", "enso-outlook.json"), "utf8")).finding;
  const e = s => esc(s).replace(/ °C/g, " °C");   // a figure and its unit stay on one line
  const ext = (u, l) => `<a href="${e(u)}" target="_blank" rel="noopener">${e(l)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const time = d => `<time datetime="${e(d)}">${e(SM.date(d))}</time>`;
  const srcOf = (s, id) => (s.sources || []).find(x => x.id === id);
  // one piece of evidence: the source, its type, what it establishes, and what the check found
  const evidence = (s, ev) => {
    const r = SM.evidenceState(ev, s, ctx.CHECKS), x = r.src || {};
    const chk = r.check ? `checked ${e(SM.date(r.check.checked))}${ev.terms ? ` for “${ev.terms.map(e).join("”, “")}”` : ""}` : e(r.why || "");
    // the checked page's own sentence holding the longest term this evidence rests on (tools/signals-sync.js keeps only prose)
    const recs = x.url ? SM.sourceCheck(x.url, ctx.CHECKS).content.filter(c => c.passages) : [];
    const q = (ev.terms || []).slice().sort((a, b) => b.length - a.length).map(t => recs.map(c => c.passages[t]).find(Boolean)).find(Boolean);
    return `<li class="sg-ev sg-ev--${r.state}"><span class="sg-ev__src">${x.url ? ext(x.url, x.label) : e(ev.source)} <span class="sg-tag">${x.type === "original" ? "Original" : "Secondary"}</span></span>
          <span class="sg-ev__est">${e(ev.establishes)}</span><span class="sg-ev__chk"><span aria-hidden="true">${STATE_MARK[r.state]}</span> ${e(SM.STATE[r.state].short)}: ${chk}</span>${q ? `<span class="sg-ev__q"><span class="sg-lab">${e(T.PROOF)}</span><q>${e(q)}</q></span>` : ""}</li>`;
  };
  // the steps with evidence (or a scheduled date) as rows; every other step in one plain sentence, so nothing is implied
  const checklist = (s, d) => {
    const C = SM.checklist(d, s, ctx.CHECKS, ctx.today), shown = C.filter(c => /confirmed|reported|unverified|scheduled/.test(c.status));
    const top = Math.max(-1, ...shown.map(c => SM.RUNGS.indexOf(c.rung)));
    const earlier = C.filter(c => c.status === "none" && SM.RUNGS.indexOf(c.rung) < top).map(c => c.label);
    const later = C.filter(c => c.status === "none" && SM.RUNGS.indexOf(c.rung) > top && c.rung !== "evaluated").map(c => c.label);
    const evalNone = C.some(c => c.rung === "evaluated" && c.status === "none"), na = C.filter(c => c.status === "na").map(c => c.label);
    const list = a => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0];
    const gaps = [earlier.length ? `${list(earlier)}: no separate evidence recorded.` : "",
      later.length ? `${list(later)}: not verified in the sources checked.` : "", evalNone ? "No evaluation found." : "",
      na.length ? `${list(na)}: not tracked for this kind of deliverable.` : ""].filter(Boolean).join(" ");
    return `<ol class="sg-check" aria-label="Steps with evidence for: ${e(d.what)}">${shown.map(c =>
      `<li class="is-${c.status}"><span class="sg-check__l"><span aria-hidden="true">${STATE_MARK[c.status]}</span> ${e(c.label)}</span><span class="sg-check__t">${e(c.text)}</span></li>`).join("")}</ol>${gaps ? `<p class="sg-gaps">${e(gaps)}</p>` : ""}`;
  };
  // the next step, on the card itself: what the record says would show it, and who made the commitment, both from the
  // record's own sourced fields. No one is named as late or responsible for a gap (a step not reached is "not verified").
  const evaluated = (s, d) => SM.checklist(d, s, ctx.CHECKS, ctx.today).some(c => c.rung === "evaluated" && /confirmed|reported/.test(c.status));
  const deliverable = (s, d) => `<section class="sg-del" id="${e(s.id)}--${e(d.id)}" data-del="${e(d.id)}">
        <h4 class="sg-del__what">${e(d.what)} <span class="sg-tag">${e(SM.TYPES[d.type].label)}</span></h4>
        ${checklist(s, d)}${d.next && !evaluated(s, d) ? `<p class="sg-nextstep"><span class="sg-lab">${e(T.NEXT_STEP)}</span>${e(d.next)} <span class="sg-small">${e(T.MADE_BY(d.holder || s.who))}</span></p>` : ""}</section>`;
  // the folded record: milestones with evidence, world events, sourced facts, conflicts, unknowns, next evidence
  const record = (s, d) => {
    const tl = SM.timeline(d).map(t => {
      const head = t.kind === "event" ? `<b>${e(SM.EVENTS[t.step])}</b>` : `<b>${e(SM.STEPS[t.step].label)}</b>${t.step === "evaluated" ? ` <span class="sg-tag">${e(SM.FINDINGS[t.findings])}</span>` : ""}${t.scheduled && SM.key(t.date) > SM.key(ctx.today) ? ` <span class="sg-tag">Scheduled, not yet reached</span>` : ""}`;
      const amt = t.amount ? ` <span class="sg-tag">${t.amount.disclosed === false ? "Amount not disclosed" : e(`${t.amount.currency || ""} ${t.amount.value || ""}`.trim())}</span>` : "";
      return `<li id="${e(s.id)}--${e(d.id)}--${e(t.id || t.step + "-" + t.date)}"><p class="sg-ms">${time(t.date)} ${head}${amt}. ${e(t.note)}</p><ul class="sg-evs">${(t.evidence || []).map(x => evidence(s, x)).join("")}</ul></li>`;
    }).join("");
    const path = SM.timeline(d).filter(t => t.kind === "milestone" && /^\d{4}/.test(t.date || "")).map(t => `${e(SM.STEPS[t.step].label)} ${time(t.date)}${t.scheduled && SM.key(t.date) > SM.key(ctx.today) ? " (scheduled)" : ""}`);
    return `<div class="sg-rec__d">${s.deliverables.length > 1 ? `<h4>${e(d.what)}</h4>` : `<h4>Dated steps and their evidence</h4>`}${path.length > 1 ? `<p class="sg-path"><span class="sg-lab">${e(T.PATH)}</span>${path.join(' <span aria-hidden="true">→</span> ')}</p>` : ""}<ol class="sg-tl">${tl}</ol>
        ${(d.facts || []).length ? `<p class="sg-lab">Also in the sources</p><ul class="sg-facts">${d.facts.map(f => `<li>${e(f.text)}<ul class="sg-evs">${f.evidence.map(x => evidence(s, x)).join("")}</ul></li>`).join("")}</ul>` : ""}
        ${(d.conflicts || []).length ? `<p class="sg-lab">Sources differ</p><ul>${d.conflicts.map(c => `<li>${e(c.note)} (${c.sources.map(id => e((srcOf(s, id) || {}).label || id)).join("; ")})</li>`).join("")}</ul>` : ""}
        ${d.unknown.length ? `<p class="sg-lab">Not known yet</p><ul class="sg-unk">${d.unknown.map(u => `<li>${e(u)}</li>`).join("")}</ul>` : ""}
        <p class="sg-next"><span class="sg-lab">What would change this record</span>${e(d.next)}</p></div>`;
  };
  const srcList = s => `<ul class="sg-evs">${(s.sources || []).map(x => {
    const c = SM.termsFound(x.url, null, ctx.CHECKS), sc = SM.sourceCheck(x.url, ctx.CHECKS);
    const st = c ? `checked ${e(SM.date(c.checked))}` : sc.content.length ? `opened ${e(SM.date(sc.content[0].checked))}; not every expected term was found` : sc.link.length ? `opened in a link check ${e(SM.date(sc.link[0].checked))}; content not checked` : "no check record in this repository";
    return `<li class="sg-ev"><span class="sg-ev__src">${ext(x.url, x.label)} <span class="sg-tag">${x.type === "original" ? "Original" : "Secondary"}</span></span><span class="sg-ev__chk">${st}</span></li>`; }).join("")}</ul>`;
  const lastChecked = s => (s.sources || []).map(x => { const c = SM.sourceCheck(x.url, ctx.CHECKS); return (c.content[0] || c.link[0] || {}).checked; }).filter(Boolean).sort().pop();
  const related = s => {
    const L = [];
    if (s.read) { const sl = require("./system-lenses-text.js").PAGES.find(x => s.read.startsWith(`/${x.slug}/`)); L.push(`<a href="${e(s.read)}">${e(sl ? sl.short : "Read beside it")}</a>`); }
    for (const p of s.places || []) if (ctx.countries.has(p)) L.push(`<a href="/countries/${e(p)}/">${e(PLACE[p] || p)}</a>`);
    for (const l of s.levers || []) L.push(`<a href="/actions/#${e(l)}">${e(ctx.levers[l] || l)}</a>`);
    if ((s.deliverables || []).some(d => d.type === "funding")) L.push(`<a href="/paying-for-protection/">Paying for protection</a>`);
    if ((s.populations || []).length) L.push(`<a href="/who-is-at-risk/">Who heat hits hardest</a>`);
    return L.length ? `<p class="sg-rel"><span class="sg-lab">Explore on Common Shade</span>${L.join("")}</p>` : "";
  };
  const reading = s => s.reading ? `<div class="sg-read"><h4 class="sg-rec__h">Common Shade's reading <span class="sg-tag">Interpretation</span></h4>
        <dl>${[["What has changed", "changed"], ["Why it may matter for heat protection", "matters"], ["Decisions it could affect", "decisions"], ["What remains uncertain", "uncertain"], ["What to examine next", "examine"]].map(([h, k]) => `<dt>${h}</dt><dd>${e(s.reading[k])}</dd>`).join("")}</dl>
        <p class="sg-small">Interpretation by Common Shade, reviewed ${e(SM.date(s.reading.reviewed))}, drawn only from the record above. It does not describe anyone's circumstances and is not an invitation to apply or partner.</p></div>` : "";
  // what a folded card says about its own evidence: for a commitment, the furthest step with evidence, how it was checked,
  // and the first thing the record says is not known; for the others, whether the first source is an original one
  const qualify = (s, ds) => {
    if (s.kind !== "commitment") { const x = (s.sources || [])[0]; return { text: x && x.type === "original" ? "Read in the original document." : "Known here from secondary reports.", src: x }; }
    let best = null;
    for (const d of ds) for (const m of d.milestones || []) { const st = SM.milestoneState(m, s, ctx.CHECKS).state, r = SM.RUNGS.indexOf(SM.STEPS[m.step].rung || m.step);
      if (!/confirmed|reported|unverified/.test(st) || (m.scheduled && SM.key(m.date) > SM.key(ctx.today))) continue;
      if (!best || r > best.r || (r === best.r && SM.key(m.date) > SM.key(best.m.date))) best = { r, st, d, m }; }
    const unk = ((best ? best.d : ds[0] || {}).unknown || [])[0];
    const src = best && (best.m.evidence || []).map(x => srcOf(s, x.source)).find(Boolean);
    return { state: best ? best.st : "", label: best ? `${SM.STEPS[best.m.step].label}: ${SM.STATE[best.st].short.toLowerCase()}.` : "", text: unk ? `Not known yet: ${unk.replace(/\.$/, "")}.` : "", src: src || (s.sources || [])[0] };
  };
  return function card(s) {
    const k = T.kindOf(s), isC = s.kind === "commitment", latest = SM.latest(s, ctx.today), up = SM.upcoming(s, ctx.today);
    const ds = s.deliverables || [], rungs = new Set(), states = new Set();
    for (const d of ds) for (const c of SM.checklist(d, s, ctx.CHECKS, ctx.today)) if (/confirmed|reported|unverified/.test(c.status)) { rungs.add(c.rung); states.add(c.status); }
    const nextMs = up.find(u => u.kind === "milestone"), checked = lastChecked(s);
    const Q = qualify(s, ds), reach = isC ? require("./equity-reach.js").signal(s, { esc: e }).replace(/^<details class="eq-reach"><summary>(.*?)<\/summary>/, '<div class="eq-reach"><h4 class="sg-rec__h">$1</h4>').replace(/<\/details>$/, "</div>") : "";
    return `<article class="sg-card sg-card--${s.kind}" id="${e(s.id)}" data-kind="${e(s.kind)}" data-group="${e(s.group)}" data-places="${e((s.places || []).join(" "))}" data-levers="${e((s.levers || []).join(" "))}" data-topics="${e((s.topics || []).join(" "))}" data-pops="${e((s.populations || []).join(" "))}" data-latest="${e(latest)}" data-due="${e((s.review || {}).due || "")}" data-up="${e(nextMs ? nextMs.date : "")}" data-rungs="${[...rungs].join(" ")}" data-states="${[...states].join(" ")}">
      <p class="sg-meta"><span class="sg-meta__d"><span class="visually-hidden">Latest development </span>${time(latest)}</span><span class="sg-meta__p">${e((s.places || []).map(p => PLACE[p] || p).join(", ") || s.where)}</span><span class="sg-kind sg-kind--${s.kind}">${e(k.label)}</span></p>
      <h3 class="sg-h"><a href="#${e(s.id)}">${e(s.title)}</a></h3>
      <p class="sg-sum">${e(s.summary)}</p>
      ${nextMs ? `<p class="sg-up"><span aria-hidden="true">◷</span> ${e(nextMs.what)}: ${time(nextMs.date)}. Reaching this date will not, by itself, show the rule is being followed.</p>` : ""}
      <p class="sg-qual">${Q.state ? `<span class="sg-state sg-state--${Q.state}"><span aria-hidden="true">${STATE_MARK[Q.state]}</span> ${e(Q.label)}</span> ` : ""}${e(Q.text)}</p>
      ${Q.src ? `<p class="sg-src"><span class="sg-lab">Source</span>${ext(Q.src.url, Q.src.label)}</p>` : ""}
      <details class="sg-rec"><summary>${isC ? "Every step, its evidence and what is not known" : "What to watch, sources and review"}</summary>
        <p class="sg-who">${e(s.who)} <span aria-hidden="true">·</span> ${e(s.where)}${WATCHES[s.group] ? ` <a class="sg-tag sg-tag--watch" href="#${e(s.group)}">${e(WATCHES[s.group])}</a>` : ""}</p>
        ${s.relevance && s.relevance.basis === "interpreted" ? `<p class="sg-rlv"><span class="sg-tag">Heat link: Common Shade's reading</span> ${e(s.relevance.note)}</p>` : ""}
        ${isC ? `<div class="sg-dels"><h4 class="sg-rec__h">What is tracked (${ds.length} deliverable${ds.length > 1 ? "s" : ""})</h4>${ds.map(d => deliverable(s, d)).join("")}</div>` : `<p class="sg-next"><span class="sg-lab">What to watch</span>${e(s.next)}</p>`}
        ${isC ? ds.map(d => record(s, d)).join("") : srcList(s)}
        ${(s.corrections || []).length ? `<p class="sg-lab">Corrected by Common Shade</p><ul>${s.corrections.map(c => `<li>${time(c.date)} ${e(c.note)} <a href="/corrections/">Corrections</a></li>`).join("")}</ul>` : ""}
        ${reading(s)}
        ${reach}
        ${s.id === ENSO_FINDING ? `<p class="sg-small">Read with the <a href="#el-nino-watch">El Niño watch</a>, which shows the latest official bulletin, and the explainer <a href="/el-nino/">El Niño and heat in Asia</a>.</p>` : ""}
        ${related(s)}
        <p class="sg-review"><span class="sg-lab">Review</span>Record last reviewed ${time(s.review.reviewed)}. Sources last checked ${checked ? time(checked) : "never"}. Next review due ${time(s.review.due)}. <a href="#sg-method">What a review covers</a></p>
      </details>
      <p class="sg-tools" hidden><button type="button" class="sg-save" data-save="${e(s.id)}" aria-pressed="false">Save<span class="visually-hidden"> ${e(s.title)}</span></button><button type="button" class="sg-copy" data-copy="${e(s.id)}">Copy link<span class="visually-hidden"> to ${e(s.title)}</span></button></p>
    </article>`;
  };
}

module.exports = function signals({ page, write, esc, hero }) {
  const EO = require("./enso-outlook.js"), EOD = EO.load().O;
  const V = (require("fs").readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const D = T.load(), today = new Date().toISOString().slice(0, 10), ctx = context(today), card = render(esc, ctx), e = s => esc(s);
  const O = SM.overview(D, ctx.CHECKS, today), B = O.buckets;
  const sorted = D.signals.slice().sort((a, b) => SM.key(SM.latest(b, today)).localeCompare(SM.key(SM.latest(a, today))) || a.id.localeCompare(b.id));
  // event and season watches: every group with dated check-ins, open ones first, a closed one folded below
  const watches = D.groups.filter(g => g.checkins).sort((a, b) => (a.synthesis ? 1 : 0) - (b.synthesis ? 1 : 0));
  // what moved, and the feed and calendar for following it (tools/signals-feeds.js)
  const F = require("./signals-feeds.js"), MV = F.moved(D, today, s => T.kindOf(s).label), ENSO = J("data/site/enso-outlook.json");
  fs.writeFileSync(path.join(ROOT, "signals", "feed.xml"), F.atom(D, today, T.LEDE));
  const CAL = F.ics(D, today, ENSO); fs.writeFileSync(path.join(ROOT, "signals", "calendar.ics"), CAL.text);
  // the newest records render on the page; the rest load from cards.json when a reader asks for them (signals.js), and
  // /signals/all/ lists every record for readers without JavaScript, so the page stays light however many records there are
  // a published State of the field edition links to a deliverable by its own address: that address stays on the page once the
  // record is no longer among the newest
  const briefs = fs.readdirSync(path.join(ROOT, "data/site/briefs")).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).map(f => fs.readFileSync(path.join(ROOT, "data/site/briefs", f), "utf8")).join("");
  const cited = s => briefs.includes(s.id) ? (s.deliverables || []).map(d => `<span id="${e(s.id)}--${e(d.id)}"></span>`).join("") : "";
  const FIRST = 8, html = sorted.map(s => ({ id: s.id, html: card(s).replace(/>\s*\n\s*</g, "><") })), shownFirst = html.slice(0, FIRST), rest = html.slice(FIRST);
  fs.writeFileSync(path.join(ROOT, "signals", "cards.json"), JSON.stringify({ about: "Record cards for /signals/ beyond the newest " + FIRST + ", loaded on request by signals/signals.js. Built by tools/build-signals.js from data/site/signals.json; do not edit.", cards: rest }) + "\n");
  // the open record as rows (signals/records.csv and .json): one row per record, the furthest step that has evidence and
  // how it was checked, as on the cards; the page filters these rows in the browser to download the view a reader has open
  const rowOf = x => { const got = new Map();
    for (const d of x.deliverables || []) for (const c of SM.checklist(d, x, ctx.CHECKS, today)) if (/confirmed|reported|unverified/.test(c.status)) { const o = got.get(c.rung); if (!o || ["confirmed", "reported", "unverified"].indexOf(c.status) < ["confirmed", "reported", "unverified"].indexOf(o)) got.set(c.rung, c.status); }
    const top = SM.RUNGS.filter(r => got.has(r)).pop(), nx = SM.upcoming(x, today).find(u => u.kind === "milestone");
    return { id: x.id, title: x.title, kind: T.kindOf(x).label, who: x.who, where: x.where, places: (x.places || []).join("; "), latest_development: SM.latest(x, today),
      furthest_step_with_evidence: top ? SM.RUNG_LABEL[top] : "", evidence_for_that_step: top ? SM.STATE[got.get(top)].label : "", next_scheduled_step: nx ? `${nx.what} (${nx.date})` : "",
      review_due: (x.review || {}).due || "", url: `${ORIGIN.SITE}/signals/#${x.id}` }; };
  const ROWS = sorted.map(rowOf), COLS = Object.keys(ROWS[0] || {});
  const csvCell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  fs.writeFileSync(path.join(ROOT, "signals", "records.csv"), [COLS.join(","), ...ROWS.map(r => COLS.map(k => csvCell(r[k])).join(","))].join("\n") + "\n");
  fs.writeFileSync(path.join(ROOT, "signals", "records.json"), JSON.stringify({ about: "Every record on Common Shade's Signals page, one row each: the furthest step with evidence and how it was checked. Missing evidence means not verified, not failed. The full record, with sources and milestones, is /data/site/signals.json.", licence: "CC BY 4.0", fields: COLS, records: ROWS }, null, 1) + "\n");
  const mvItem = m => `<li><time datetime="${e(m.date)}">${e(SM.date(m.date))}</time><span class="sg-mv__what">${e(m.what)}</span><a href="#${e(m.anchor)}">${e(m.item)}</a>${m.item !== m.s.title ? `<span class="sg-mv__in">${e(m.s.title)}</span>` : ""}</li>`;
  const enNext = ENSO.status && ENSO.status.next > today ? ENSO.status : null;
  // the rolling window moves with the day; the month above does not. The whole list is one press away, so the page does not
  // tell December twice; the dates ahead stay in view.
  const movedHtml = `<section class="sg-moved" id="moved" aria-labelledby="moved-h"><div class="container">
    <h2 class="sg-h2" id="moved-h">What moved in the last ${F.WINDOW} days</h2>
    <p class="sg-small">${e(T.MOVED_NOTE(F.WINDOW))} The window moves every day.</p>
    ${MV.past.length ? `<details class="sg-mvfold"><summary>${MV.past.length} dated step${MV.past.length === 1 ? "" : "s"}, newest ${e(SM.date(MV.past[0].date))}</summary><ol class="sg-mv">${MV.past.map(mvItem).join("")}</ol></details>` : `<p>${e(T.MOVED_NONE(F.WINDOW))}</p>`}
    ${MV.ahead.length || enNext ? `<h3 class="sg-h3">Coming up</h3><ol class="sg-mv sg-mv--ahead">${MV.ahead.map(m => mvItem(Object.assign({}, m, { what: m.what + " (scheduled)" }))).concat(enNext ? [`<li><time datetime="${e(enNext.next)}">${e(SM.date(enNext.next))}</time><span class="sg-mv__what">Next bulletin</span><a href="#el-nino-watch">${e(enNext.issuer)}, ${e(enNext.bulletin)}</a></li>`] : []).sort((a, b) => a.match(/datetime="([^"]+)/)[1].localeCompare(b.match(/datetime="([^"]+)/)[1])).join("")}</ol><p class="sg-small">${e(T.AHEAD_NOTE)}</p>` : `<p class="sg-small">No scheduled step in the next ${F.AHEAD} days is in the records.</p>`}
    <nav class="sg-jump" aria-label="Watches and method"><span class="sg-lab">Followed over time</span><a href="#el-nino-watch">El Niño watch</a>${watches.map(g => `<a href="#${e(g.id)}">${e(g.label)}${g.synthesis ? " (closed)" : ""}</a>`).join("")}<a href="#where">Where commitments stand</a><a href="#sg-method">How records are kept</a></nav>
  </div></section>`;
  const opt = (v, l, n) => `<option value="${e(v)}">${e(l)}${n === undefined ? "" : ` (${n})`}</option>`;
  const nOf = (f, v) => D.signals.filter(s => [].concat(s[f] || []).includes(v)).length, P = T.PAGE;
  const placesUsed = [...new Set([...D.signals.flatMap(s => s.places || []), ...Object.keys(require("./signals-harvest.js").PLACES)])].sort((a, b) => a === "region" ? -1 : b === "region" ? 1 : (PLACE[a] || a).localeCompare(PLACE[b] || b)).filter((p, i, a) => a.indexOf(p) === i);
  const leversUsed = [...new Set(D.signals.flatMap(s => s.levers || []))].sort((a, b) => (ctx.levers[a] || a).localeCompare(ctx.levers[b] || b));
  const topicsUsed = Object.keys(T.TOPICS).filter(t => D.signals.some(s => (s.topics || []).includes(t)));
  const popsUsed = [...new Set(D.signals.flatMap(s => s.populations || []))];
  // where records are: every place the weekly harvest searches, alphabetical (never ranked), with its records here and
  // when the harvest last searched it; a zero describes the records kept here, not the place (tools/signals-harvest.js)
  const H = require("./signals-harvest.js"), LS = H.lastSearched(), CN = require("./signals-context.js").NAME;
  const covRows = Object.keys(H.PLACES).filter(p => p !== "region").map(p => ({ p, name: (CN[p] || p).replace(/^the /, ""), n: D.signals.filter(s => (s.places || []).includes(p)).length }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const coverage = `<div class="sg-cov" id="coverage"><h3 class="sg-h3">${e(T.COV_H)}</h3><p class="sg-small">${e(T.COV_NOTE)}</p>
      <ul class="sg-cov__l">${covRows.map(r => `<li class="${r.n ? "" : "is-zero"}"><a href="/signals/?place=${e(r.p)}#records"><b>${r.n}</b> ${e(r.name)}</a><span>${LS[r.p] ? `${e(T.COV_SEARCHED)} ${e(SM.date(LS[r.p]))}` : e(T.COV_NOT_YET)}</span></li>`).join("")}
      <li><a href="/signals/?place=region#records"><b>${D.signals.filter(s => (s.places || []).includes("region")).length}</b> ${e(T.COV_REGION)}</a><span>${LS.region ? `${e(T.COV_SEARCHED)} ${e(SM.date(LS.region))}` : e(T.COV_NOT_YET)}</span></li></ul></div>`;
  const overview = `<ol class="sg-ov">${[...SM.RUNGS, "none"].filter(r => r !== "none" || B.none.n).map(r => `<li${B[r].n ? "" : ' class="is-empty"'}><span class="sg-ov__n">${B[r].n}</span>
        <span class="sg-ov__l"><b>${r === "none" ? "No step with evidence yet" : e(SM.RUNG_LABEL[r])}</b>${r === "none" ? "" : ` <span>${e(D.ladder.find(l => l.id === r).means)}</span>`}${B[r].reportedOnly ? ` <span class="sg-ov__f">${B[r].reportedOnly} of these rest${B[r].reportedOnly === 1 ? "s" : ""} on secondary reports only.</span>` : ""}${B[r].unverified ? ` <span class="sg-ov__f">${B[r].unverified} not verified by a content check.</span>` : ""}</span></li>`).join("")}</ol>`;
  const checkinsOf = g => (g.checkins || []).map(c => `<li><p><b>${time2(c.date)} · ${e(c.label)}</b> ${e(c.note)}</p><ul>${c.added.map(id => { const s = D.signals.find(x => x.id === id); return `<li><a href="#${e(id)}">${e(s.title)}</a> <span class="sg-tag">${e(T.kindOf(s).label)}</span></li>`; }).join("")}</ul></li>`).join("");
  const watchSection = g => `<section class="sg-cop" id="${e(g.id)}" aria-labelledby="${e(g.id)}-h"><div class="container">
    ${g.synthesis ? `<details class="sg-cop__fold" id="${e(g.id)}-fold"><summary><span class="sg-cop__when">${e(g.when || "")}</span><h2 class="sg-h2" id="${e(g.id)}-h">${e(g.label)} (closed)</h2><span class="sg-cop__hint">${e(g.fold_hint ? g.fold_hint : T.FOLD_HINT((g.checkins || []).length))}</span></summary>` : `<p class="sg-cop__when">${e(g.when || "")}</p>
    <h2 class="sg-h2" id="${e(g.id)}-h">${e(g.label)}</h2>`}
    <p class="sg-cop__p">${e(g.intro)}</p>
    <dl class="sg-cop__dl"><dt>Scope</dt><dd>${e(g.scope)}</dd><dt>Review cut-off</dt><dd>${time2(g.cutoff)}. Developments after this date are not yet reflected.</dd>
      <dt>Following</dt><dd>${g.watching.map(w => `<span class="sg-chip">${e(w)}</span>`).join(" ")}</dd></dl>
    ${(g.follows || []).length ? `<p class="sg-cop__p"><b>Already followed.</b> ${e(g.follows_note || "")}</p><div class="sg-checkins"><ul>${g.follows.map(id => { const s = D.signals.find(x => x.id === id); return `<li><a href="#${e(id)}">${e(s.title)}</a> <span class="sg-tag">${e(T.kindOf(s).label)}</span></li>`; }).join("")}</ul></div>` : ""}
    ${g.reading ? `<p class="sg-cop__p"><b>${e(g.reading.label)}.</b> ${e(g.reading.text)}</p>` : ""}
    <details class="sg-cop__ci"><summary>Dated check-ins (${(g.checkins || []).length}), latest ${time2((g.checkins || []).slice(-1)[0].date)}</summary><ol class="sg-checkins">${checkinsOf(g)}</ol></details>
    <p class="sg-cop__p"><b>Closing synthesis.</b> ${g.synthesis ? `${e(g.synthesis.text)} (reviewed ${time2(g.synthesis.reviewed)})` : e(g.pending || T.NO_SYNTHESIS)}</p>
    <p class="sg-cop__p sg-small">${e(g.note || T.WATCH_NOTE)}</p>
    ${g.synthesis ? "</details>" : ""}
  </div></section>`;
  function time2(d) { return `<time datetime="${e(d)}">${e(SM.date(d))}</time>`; }
  // the month's briefing opens the page (data/site/signals-editions, tools/signals-edition.js); its permanent address keeps
  // it whole when a later month takes this place
  const ED = require("./signals-edition.js"), EV = require("./signals-edition-view.js"), editions = ED.all(), edition = ED.current(editions);
  for (const x of editions) { const bad = ED.validate(x, D, ctx.CHECKS); if (bad.length) throw new Error(`signals edition ${x.id}: ${bad.join("; ")}`); }
  const mon = m => ED.monthName(m).split(" ")[0], ev = edition && EV.view(edition, D, esc, { home: true, today });
  // the permanent opening: what Signals is, when it was last reviewed, and the search. The month's briefing keeps its own page.
  const reviewed = sorted.map(s => (s.review || {}).reviewed || "").sort().pop(), srcChecked = sorted.flatMap(s => (s.sources || []).map(x => { const c = SM.sourceCheck(x.url, ctx.CHECKS); return (c.content[0] || c.link[0] || {}).checked; })).filter(Boolean).sort().pop();
  const years = [...new Set(sorted.map(s => SM.latest(s, today).slice(0, 4)))].sort().reverse(), nLatest = y => sorted.filter(s => SM.latest(s, today).startsWith(y)).length;
  const opening = `<header class="sx-open"><div class="container"><h1 class="pg-h1">${e(T.TITLE)}</h1><p class="pg-lede">${e(P.desc)}</p>
    <p class="sx-rev"><span>Last reviewed ${time2(reviewed)}.</span> <span>Sources last checked ${time2(srcChecked)}.</span> ${sorted.length} records. ${e(P.sel)} <a href="#sg-method">How records are kept</a></p></div></header>`;
  // dated decisions: scheduled steps in the records, then the dates issuers have announced for the month ahead
  const sched = sorted.flatMap(s => SM.upcoming(s, today).filter(u => u.kind === "milestone").map(u => ({ date: u.date, what: u.what, h: s.title, at: `#${s.id}`, by: s.where })));
  const issuers = (edition ? edition.ahead.dates : []).filter(x => x.date > today).map(x => ({ date: x.date, what: x.what, h: x.issuer, at: `#${x.record}`, use: x.use }));
  const upPanel = `${sched.length ? "" : `<p>${e(P.none)}</p>`}${sched.length ? `<ol class="sx-when">${sched.map(u => `<li data-on="${e(u.date)}">${time2(u.date)}<span>${e(u.what)}: <a href="${e(u.at)}">${e(u.h)}</a>, ${e(u.by)}</span></li>`).join("")}</ol><p class="sg-small">${e(T.AHEAD_NOTE)}</p>` : ""}
      ${issuers.length ? `<h3>${e(P.issuers)}</h3><ol class="sx-when">${issuers.map(u => `<li data-on="${e(u.date)}">${time2(u.date)}<span><a href="${e(u.at)}">${e(u.what)}</a>, ${e(u.h)}. ${e(u.use)}</span></li>`).join("")}</ol>` : ""}
      ${edition && edition.ahead.questions.length ? `<h3>${e(P.open)}</h3><ul>${edition.ahead.questions.map(q => `<li>${e(q)}</li>`).join("")}</ul>` : ""}<p class="sx-own" data-own></p>`;
  const line = [...SM.RUNGS].map(r => `<li><b>${B[r].n}</b> ${e(SM.RUNG_LABEL[r].toLowerCase())}</li>`).join("");
  const nCommit = sorted.filter(s => s.kind === "commitment").length;
  const panels = `<div class="sx-panel" data-panel="commitments" hidden><p>${nCommit} commitments hold ${O.deliverables} separate deliverables. A record shows the furthest step that has evidence. <a href="#where">What each step means, and how the counting works</a></p></div>
      <div class="sx-panel" data-panel="findings" hidden><p>${e(P.findings)}</p></div>
      <div class="sx-panel" data-panel="upcoming" hidden>${upPanel}</div>
      <div class="sx-panel" data-panel="saved" hidden><p>${e(P.saved)} <button type="button" data-act="clear-saved" class="sg-link">Forget saved records</button></p></div>`;
  const sofLatest = require("./sof-model.js").published()[0];
  const rail = `<aside class="sx-rail" aria-label="Also on Signals">
      <section aria-labelledby="sx-r1"><h2 id="sx-r1">Where commitments stand</h2><p>Furthest step with evidence, for ${O.deliverables} deliverables.</p><ul class="sx-steps">${line}</ul><p class="sx-go"><a href="?view=commitments" data-view="commitments">Commitments and delivery</a></p></section>
      ${ev ? ev.ahead : ""}
      <section aria-labelledby="sx-r3" data-saved-rail hidden><h2 id="sx-r3">Saved records</h2><p data-saved-n></p><p class="sx-go"><a href="?view=saved" data-view="saved">Open saved records</a></p></section>
      ${edition ? `<section id="edition" aria-labelledby="sx-r4"><h2 id="sx-r4">${e(edition.title)}</h2><p>${e(edition.lead ? edition.lead.h : edition.deck)}</p><p class="sx-go" id="dates"><a href="${EV.url(edition)}">Read the briefing</a> <a href="${EV.url(edition)}#dates">${e(mon(edition.id))} in dates</a></p></section>` : ""}
      ${sofLatest ? `<section aria-labelledby="sx-r5"><h2 id="sx-r5">State of the field</h2><p>${e(sofLatest.argument.headline)}</p><p class="sx-go"><a href="/whats-new/">Read the ${e(ED.monthName(sofLatest.id))} assessment</a></p></section>` : ""}
    </aside>`;
  const tight = h => h.replace(/>\s*\n\s*(?=<\/?(?:section|div|p|h\d|ul|ol|li|dl|dt|dd|article|details|summary|form|label|option|nav|header|table|tr|time datetime)\b)/g, ">");   // line breaks between blocks are for people reading this file
  const body = `${opening}
  <section class="sg-year sx-year" id="records" aria-labelledby="records-h"><div class="container sx-grid"><div class="sx-main">
    <h2 class="visually-hidden" id="records-h">Records</h2>
    <form class="sg-find" id="sg-find" role="search" aria-label="Find signals" onsubmit="return false">
      <div class="sg-fields sg-fields--main">
        <label class="sg-f sg-f--q"><span>Search the records</span><input type="search" name="q" autocomplete="off" placeholder="A place, an institution, a word"></label>
        <label class="sg-f"><span>Place</span><select name="place">${opt("", "Any place")}${placesUsed.map(p => opt(p, PLACE[p] || p, nOf("places", p))).join("")}</select></label>
        <label class="sg-f"><span>Latest development</span><select name="period">${P.period.map(([v, l]) => opt(v, l)).join("")}${years.map(y => opt(y, `In ${y}`, nLatest(y))).join("")}</select></label>
      </div>
      <details class="sg-more-f"><summary>More filters <span class="sg-nf"></span></summary><div class="sg-fields">
        <label class="sg-f"><span>Kind of record</span><select name="kind">${opt("", "Any kind")}${D.kinds.map(k => opt(k.id, k.label, nOf("kind", k.id))).join("")}</select></label>
        <label class="sg-f"><span>Institution</span><input type="text" name="org" autocomplete="off" list="sg-orgs" placeholder="A ministry, a bank, a union"><datalist id="sg-orgs"></datalist></label>
        <label class="sg-f"><span>Action it touches</span><select name="lever">${opt("", "Any action")}${leversUsed.map(l => opt(l, ctx.levers[l] || l, nOf("levers", l))).join("")}</select></label>
        ${topicsUsed.length ? `<label class="sg-f"><span>Topic</span><select name="topic" aria-describedby="sg-topic-n">${opt("", "Any topic")}${topicsUsed.map(t => opt(t, T.TOPICS[t], nOf("topics", t))).join("")}</select></label>` : ""}
        ${popsUsed.length ? `<label class="sg-f"><span>People named in the record</span><select name="pop">${opt("", "Anyone")}${popsUsed.map(p => opt(p, ctx.people[p] || p, nOf("populations", p))).join("")}</select></label>` : ""}
        <label class="sg-f"><span>Step with evidence</span><select name="rung">${opt("", "Any step")}${SM.RUNGS.map(r => opt(r, SM.RUNG_LABEL[r])).join("")}</select></label>
        <label class="sg-f"><span>Evidence</span><select name="state">${opt("", "Any")}${["confirmed", "reported", "unverified"].map(s => opt(s, SM.STATE[s].label)).join("")}</select></label>
        <label class="sg-f sg-f--c"><input type="checkbox" name="due" value="1"> <span>Due for our review within 30 days</span></label>
      </div><p class="sg-small" id="sg-topic-n">${e(P.topicNote(sorted.filter(s => (s.topics || []).length).length, sorted.length))}</p></details>
      <nav class="sx-views" aria-label="Views of the records"><ul>${P.views.map(([v, l]) => `<li><a href="${v === "recent" ? "/signals/" : `?view=${v}`}" data-view="${v}"${v === "recent" ? ' aria-current="true"' : ""}>${e(l)}${v === "saved" ? " <span data-saved-c></span>" : ""}</a></li>`).join("")}</ul></nav>
      <div class="sg-chips" id="sg-chips" role="group" aria-label="Filters on" hidden></div>
      <p class="sx-off" id="sx-off" role="alert" hidden></p>
      <div class="sx-bar"><p class="sg-status" role="status" aria-live="polite" tabindex="-1"></p>
        <div class="sx-layout" role="group" aria-label="Show records as"><button type="button" data-layout="cards" aria-pressed="true">List</button><button type="button" data-layout="table" aria-pressed="false">Table</button></div></div>
      ${panels}
    </form>
    <div class="sg-list" id="sg-list" data-total="${sorted.length}" data-more="${rest.length ? "/signals/cards.json?v=" + T.V : ""}">${shownFirst.map(c => c.html).join("")}</div>
    ${rest.length ? `<p class="sg-morelink" id="sg-morelink">${e(T.SHOWING(shownFirst.length, sorted.length))} <a href="/signals/all/">${e(T.SEE_ALL(sorted.length))}</a></p>
    <details class="sg-older" id="sg-older"><summary>${sorted.length - FIRST} older records, by title</summary><p class="sg-small">${e(T.OLDER)}</p><ol>${sorted.slice(FIRST).map(s => `<li id="${e(s.id)}"><a href="/signals/all/#${e(s.id)}">${e(s.title)}</a> <span class="sg-small">${e(SM.date(SM.latest(s, today)))}</span>${cited(s)}</li>`).join("")}</ol></details>` : ""}
    <div class="fo-tablewrap" id="sg-table" role="region" aria-label="Records shown, as a table" tabindex="0" hidden></div>
    <div class="cs-note cs-note--watch sg-fail" id="sg-fail" hidden><span class="cs-note__label">Not everything loaded</span><p>The older records did not load, so this view is incomplete. It does not mean nothing matches.</p><p><button type="button" class="sg-link" data-retry>Try again</button> or <a href="/signals/all/">read every record on one page</a>.</p></div>
    <p class="sg-empty" id="sg-empty" hidden>${e(T.EMPTY)} <button type="button" data-act="reset" class="sg-link">Clear filters</button></p>
    <details class="sg-more-f sg-use" id="sg-use" hidden><summary>Share, print or download this view</summary>
      <div class="sg-actions"><button type="button" data-act="share">Copy link</button><button type="button" data-act="whatsapp">Copy for WhatsApp</button><button type="button" data-act="print">Print</button><button type="button" data-act="download">Text file</button><button type="button" data-act="csv">CSV</button><button type="button" data-act="json">JSON</button></div></details>
    <dl class="sg-reuse"><div><dt>Follow, without an account</dt><dd><a href="/signals/feed.xml" type="application/atom+xml">Feed of records (Atom)</a> <a href="/signals/calendar.ics" type="text/calendar">Calendar of scheduled dates (${CAL.n})</a></dd></div>
      <div><dt>Every record as data</dt><dd><a href="/signals/records.csv" download>Spreadsheet (CSV)</a> <a href="/signals/records.json">Rows (JSON)</a> <a href="/data/site/signals.json">Full records with sources (JSON)</a></dd></div>
      <div><dt>Read or print</dt><dd><a href="/signals/all/">Every record on one page</a> <a href="?layout=table#records">Compact table</a> <a href="/signals/index.md">Plain text</a></dd></div>
      ${editions.length ? `<div><dt>Monthly briefings</dt><dd>${editions.slice().reverse().map(x => `<a href="${EV.url(x)}">${e(ED.monthName(x.id))}</a>`).join(" ")} <a href="/whats-new/">State of the field</a></dd></div>` : ""}</dl>
  </div>${rail}</div></section>
  ${movedHtml}
  <section class="sg-glance" id="where" aria-labelledby="sg-glance-h"><div class="container">
    <p class="eyebrow eyebrow--break">Where the commitments stand</p>
    <h2 class="sg-h2" id="sg-glance-h">From promise to proof, deliverable by deliverable</h2>
    <p class="sg-denom">${e(T.denominator(O))}</p>
    ${overview}
    <p class="sg-note">${e(T.NOTE)}</p>
    <p class="sg-keys"><span><span aria-hidden="true">✓</span> ${e(SM.STATE.confirmed.label)}</span><span><span aria-hidden="true">◐</span> ${e(SM.STATE.reported.label)}</span><span><span aria-hidden="true">○</span> ${e(SM.STATE.unverified.label)}</span><span><span aria-hidden="true">◷</span> Scheduled: a future date, not yet reached</span><span><span aria-hidden="true">–</span> Not verified in the sources checked</span></p>
    <p class="sg-kinds">${D.kinds.map(k => `<span><span class="sg-kind sg-kind--${k.id}">${e(k.label)}</span> ${e(k.means)}</span>`).join("")}</p>
    ${coverage}
    <div class="cs-note sg-cq" id="commitment-questions"><span class="cs-note__label">${e(SH.COMMITMENT.h)}</span><p>${e(SH.COMMITMENT.intro)}</p><ol>${SH.COMMITMENT.questions.map(q => `<li>${e(q)}</li>`).join("")}</ol></div>
  </div></section>
  <section class="sg-watch" id="el-nino-watch" aria-labelledby="enso-watch-h"><div class="container">
    ${EO.panel(e, { today })}
    <p class="sg-small">A hot, dry season can strain water, power, work, schools and care at once, in the same households. <a href="/el-nino/#daily">How these pathways connect</a>, and why the outlook alone cannot say which matters where.</p>
    <p class="sg-small">An outlook is a finding, not a commitment, so it stays outside the commitments above. The finding is tracked as <a href="#${e(EOD.finding)}">${e((D.signals.find(x => x.id === EOD.finding) || {}).title || "the El Niño record")}</a>; preparedness commitments made in response are tracked as their own records: ${EOD.commitments.map(id => { const x = D.signals.find(r => r.id === id); return x ? `<a href="#${e(id)}">${e(x.title)}</a>` : ""; }).filter(Boolean).join(" · ")}.</p>
  </div></section>
  ${watches.map(watchSection).join("\n")}
  <section class="sg-method" id="sg-method" aria-labelledby="sg-method-h"><div class="container">
    <h2 class="sg-h2" id="sg-method-h">How records are kept</h2>
    <h3 class="sg-h3">What this page is for</h3>
    <ul class="sg-uses">${T.USES.map(u => `<li>${e(u)}</li>`).join("")}</ul>
    <p class="sg-small">${e(T.DISTINCT)} <a href="/growing/">Watch Common Shade grow</a> · <a href="/evidence-map/">Evidence map</a> · <a href="/paying-for-protection/">Paying for protection</a> · <a href="/heat-economy/flows/">Funding traced</a></p>
    <h3 class="sg-h3">Method</h3>
    <ul class="sg-uses">${T.METHOD.map(m => `<li>${e(m)}</li>`).join("")}</ul>
    <p class="sg-small">${e(SM.REVIEW_SCOPE)}</p>
    <p class="hub-p sg-more">Know of a development we have missed, or one that has moved? <a href="/join/?about=Signals#way-share">Tell us, with its source</a>. The whole record is open: <a href="/data/site/signals.json">signals.json</a>, with its <a href="/data/site/signals-checks.json">source-check records</a>, and a <a href="/signals/index.md">plain-text version</a>. See also <a href="/whats-new/">State of the field</a> and <a href="/news/">Heat in the news</a>.</p>
  </div></section>
  <script src="/signals/signals.js?v=${T.V}" defer></script>`;
  const css = `\n  <link rel="stylesheet" href="/signals/signals.css?v=${V}">`;
  const feedLink = `\n  <link rel="alternate" type="application/atom+xml" title="Common Shade: Signals" href="/signals/feed.xml">`;
  write("signals", page("signals", "Signals: what is changing in the response to extreme heat", P.desc, tight(body), `\n  <link rel="stylesheet" href="/el-nino/watch.css?v=${V}">${css}
  <link rel="stylesheet" href="/signals/home.css?v=${V}">
  <noscript><style>#sg-find{display:none}</style></noscript>${feedLink}`));
  // each month's permanent page, its text and the calendar of the dates its issuers announced
  for (const x of editions) {
    const st = ED.status(x, today);
    write(`signals/${x.id}`, page(`signals/${x.id}`, x.title, `${x.short} ${st.label}, with sources, dates and what is not yet confirmed.`, `${EV.pageBody(x, D, esc, { today, since: ED.since(x, D, ctx.CHECKS, today), others: editions.filter(o => o !== x) })}
  <script src="/signals/edition.js?v=${T.V}" defer></script>`, css + `\n  <link rel="stylesheet" href="/signals/edition.css?v=${V}">` + feedLink));
    fs.writeFileSync(path.join(ROOT, "signals", x.id, "briefing.md"), EV.markdown(x, D, today));
    fs.writeFileSync(path.join(ROOT, "signals", x.id, "ahead.ics"), F.aheadIcs(x, EV.url(x)));
  }
  // every record on one page, for readers without JavaScript and for printing the lot
  // the full list is read without a script, so it leaves out what only the script uses (the filter values, Save and Copy
  // link), links to other pages, the summary of check dates each source shows for itself, and the lines a record says twice: every fact, step and source stays
  const plain = h => h.replace(/ data-[a-z]+="[^"]*"/g, "").replace(/<p class="sg-tools"[\s\S]*?<\/p>/g, "").replace(/<p class="sg-src">[\s\S]*?<\/p>/g, "").replace(/<p class="sg-path">[\s\S]*?<\/p>/g, "")
    .replace(/ target="_blank" rel="noopener"/g, "").replace(/<span class="visually-hidden"> \(opens in a new tab\)<\/span>/g, "").replace(/ Sources last checked [\s\S]*?\. (?=Next review)/g, " ").replace(/<p class="sg-rel">[\s\S]*?<\/p>/g, "")
    .replace(/<p class="sg-next"><span class="sg-lab">What would change this record<\/span>([\s\S]*?)<\/p>/g, (m, t) => h.includes(`</span>${t} <span class="sg-small">`) ? "" : m).replace(/ aria-label="Steps with evidence for: [^"]*"/g, "").replace(/<a href="#sg-method">What a review covers<\/a>/g, "").replace(/href="#/g, 'href="/signals/#').replace(/>\s*\n\s*</g, "><");
  write("signals/all", page("signals/all", "Signals: every record", `All ${sorted.length} records on Signals, newest first, on one page.`, `${hero("Signals", "Every record", e(T.ALL_LEDE))}
  <section class="sg-year" aria-label="Every record"><div class="container"><div class="sg-list">${html.map(c => plain(c.html)).join("")}</div>
    <p class="hub-p"><a href="/signals/">Back to Signals</a>, with what moved, the filters and the watches.</p></div></section>`, css + feedLink));
  return D.signals.length;
};
module.exports.render = render;
module.exports.context = context;
