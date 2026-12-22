// Phase 5.4: "What to check on the ground" (/plan/field-check/), and the blocks it puts on other pages.
//   page({ page, write })  the tool page: three prompts, a first check and at most three questions (each with why it
//                          appears), five pathways, the field sheet (A4 and low-ink), after the visit, the six questions for
//                          the investment note, costs and the hand-over preview. Called by tools/build-pages.js.
//   context()              runs at the end of tools/build-static.js, between markers, so a second run changes nothing:
//                          "What the map tells us / cannot tell us / what to check locally" on city and India atlas state
//                          pages (<!--fc-map-->), a link after each solution card (<!--fc-sol-->), a line on Plan a response,
//                          the investment pages and each sector workbook (<!--fc-plan-->), "Same afternoon, different work"
//                          and the seven measures on /wet-bulb-wall/ (<!--fc-same-->), the reading guide on the India heat
//                          action plan archive (<!--fc-hap-->) and a link to the measures from the workplace law, El Niño
//                          and Tool Finder pages (<!--fc-link-->).
//   md(site)               the llms-full.txt section. Lines resting on a document whose licence is not stated or is
//                          non-commercial (sources.js `exports: false`) are never in it.
// Words: tools/field-check-text.js. Claims: research/2026-12/field-check/claims.js. A line shows only when the source
// check found every term its claims rest on (tools/source-gate.js found()); a held line is left out and named in the log.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const T = require("./field-check-text.js");
const G = require("./source-gate.js");
const CL = require("../research/2026-12/field-check/claims.js");
const SRC = require("../research/2026-12/field-check/sources.js");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const HELD = new Set();

// ---------- the gate ----------
const claim = id => { const c = CL.byId(id); if (!c) throw new Error(`build-field-check: no claim ${id}`); return c; };
const ok = id => { const c = claim(id); return G.found(c.parent, c.terms); };
const docOf = c => SRC.DOCS.find(d => d.id === c.parent) || SRC.EXTRA.find(d => d.id === c.parent);
const restricted = id => { const c = claim(id); return c.exports === false || (docOf(c) || {}).exports === false; };
// a citation names the publisher, title, year and the printed page; chapter authors are never named on a page
const cite = id => { const c = claim(id), d = docOf(c) || {}; return `${d.publisher}, ${d.title} (${d.year})${c.at && c.at.printed ? `, p. ${c.at.printed}` : ""}`; };
const allOk = ids => { const good = (ids || []).length > 0 && ids.every(ok); if (!good) (ids || []).filter(i => !ok(i)).forEach(i => HELD.add(i)); return good; };
// a reason: the documents when every claim passed, otherwise the named rule (or the held rule)
function why(w) {
  if (w && w.claims && allOk(w.claims)) return { src: w.claims.map(cite).filter((x, i, a) => a.indexOf(x) === i), restricted: w.claims.some(restricted) };
  return { rule: T.RULES[(w && w.rule) || "held"] };
}
// a method record (a staged reference, not a claim): shown as a source once it passed
const method = id => { if (/^fc-/.test(id)) return ok(id) ? cite(id) : null; const r = G.get(id); return r && G.passed(id) ? `${r.publisher ? r.publisher + ", " : ""}${r.title}${r.year ? ` (${r.year})` : ""}` : null; };
const whyHtml = w => `<p class="fc-why"><span class="fc-why__l">${esc(T.WORDS.why)}:</span> ${w.src ? esc(w.src.join("; ")) : esc(w.rule)}</p>`;
// a line with claims shows only when they passed; a line with `rule` shows as Common Shade's rule
// several claims from one document read as one citation with their pages together ("pp. 2, 3"), never the title twice
const citeAll = ids => { const by = new Map(); for (const id of ids) { const c = claim(id), d = docOf(c) || {}, k = `${d.publisher}, ${d.title} (${d.year})`; const e = by.get(k) || []; if (c.at && c.at.printed && !e.includes(String(c.at.printed))) e.push(String(c.at.printed)); by.set(k, e); }
  return [...by].map(([k, pp]) => pp.length ? `${k}, ${pp.length > 1 ? "pp." : "p."} ${pp.join(", ")}` : k); };
const line = x => x.claims ? (allOk(x.claims) ? { text: x.text, src: citeAll(x.claims), restricted: x.claims.some(restricted) } : null) : { text: x.text, rule: x.rule };
// words resting on a document that may not travel in CC BY exports (sources.js `exports: false`) sit between
// <!--no-twin--> markers, which the Markdown twins leave out (toMd in tools/build-agent-files.js); the page keeps them
const nt = (on, h) => on ? `<!--no-twin-->${h}<!--/no-twin-->` : h;
const lineHtml = l => nt(l.restricted, `<li>${esc(l.text)} <span class="fc-src">(${esc(l.src ? l.src.join("; ") : l.rule)})</span></li>`);

// ---------- the definitions the page script reads ----------
function defs() {
  const q = x => Object.assign({ id: x.id, text: x.text }, { why: why(x.why) });
  const path_ = p => ({ label: p.label, setting: p.setting,
    first: Object.fromEntries(Object.entries(p.first).map(([k, v]) => [k, { text: v.text, why: why(v.why) }])),
    questions: p.questions.map(q), more: (p.more || []).map(x => ({ id: x.id, text: x.text, why: x.why ? why(x.why) : null })),
    inclusion: { text: p.inclusion.text, why: why(p.inclusion.why) }, never: p.never, indicators: p.indicators,
    evidence: p.evidence && allOk(p.evidence.claims) ? { label: p.evidence.label, lines: p.evidence.claims.map(id => ({ text: claim(id).limit, src: cite(id), restricted: restricted(id) })) } : null });
  const IT = require("./heat-investment-text.js");
  const cities = J("data/core/LIVE_CITIES.json").map(c => ({ id: c.id, name: c.name, country: c.country })).sort((a, b) => a.name.localeCompare(b.name));
  const states = J("data/atlas-india/spine.json").states.map(s => ({ id: s.id, name: s.name })).filter(s => s.id && s.name).sort((a, b) => a.name.localeCompare(b.name));
  return { prompts: T.PROMPTS, settings: T.SETTINGS, groups: T.GROUPS, decisions: T.DECISIONS, words: T.WORDS, after: T.AFTER, sheet: T.SHEET, handoff: T.HANDOFF, noteQ: T.NOTE_Q,
    sectors: T.SECTORS, privacy: T.PAGE.privacy, general: { first: { any: { text: T.GENERAL.first.any.text, why: why(T.GENERAL.first.any.why) } }, questions: T.GENERAL.questions.map(q), inclusion: { text: T.GENERAL.inclusion.text, why: why(T.GENERAL.inclusion.why) } },
    pathways: Object.fromEntries(Object.entries(T.PATHWAYS).map(([k, p]) => [k, path_(p)])),
    indicators: IT.INDICATORS.map(i => ({ id: i.id, name: i.name })), cities, states, investBase: IT.BASE };
}

// ---------- the page ----------
function pathwayHtml(key, p) {
  const f = p.first.any;
  return `<details class="cs-card fc-path" id="path-${key}"${key === "school" ? " open" : ""}><summary><span class="fc-path__h">${esc(p.label)}</span></summary>
    <p class="fc-label">${esc(T.WORDS.first)}</p><p class="fc-first">${esc(f.text)}</p>${whyHtml(f.why)}
    <p class="fc-label">${esc(T.WORDS.questions)}</p><ol class="fc-qs">${p.questions.map(x => `<li><p>${esc(x.text)}</p>${whyHtml(x.why)}</li>`).join("")}</ol>
    <details class="fc-more"><summary>${esc(T.WORDS.more)}</summary><ul class="he-list">${p.more.map(x => `<li>${esc(x.text)}${x.why ? ` <span class="fc-src">(${esc(x.why.src ? x.why.src.join("; ") : x.why.rule)})</span>` : ""}</li>`).join("")}</ul>
    ${p.evidence ? `<div class="cs-note cs-note--limit"><p class="cs-note__label">${esc(p.evidence.label)}</p><ul class="he-list">${p.evidence.lines.map(l => nt(l.restricted, `<li>${esc(l.text)} <span class="fc-src">(${esc(l.src)})</span></li>`)).join("")}</ul></div>` : ""}</details>
    <div class="cs-note cs-note--watch"><p class="cs-note__label">${esc(T.WORDS.inclusion)}</p><p>${esc(p.inclusion.text)}</p>${whyHtml(p.inclusion.why)}</div>
    <p class="fc-never"><strong>${esc(T.WORDS.never)}:</strong> ${esc(p.never)}</p></details>`;
}
function sheetHtml() {
  return `<table class="fc-sheet__t"><tbody>${T.SHEET.fields.map((f, i) => `<tr><th scope="row">${esc(f)}</th><td data-fc-f="${i}"></td></tr>`).join("")}</tbody></table>`;
}
function body(D) {
  const P = T.PROMPTS, W = T.WORDS;
  const radios = (name, list) => list.map(([v, l]) => `<label class="fc-opt"><input type="radio" name="${name}" value="${esc(v)}"> ${esc(l)}</label>`).join("");
  const agra = T.AGRA.lines.map(line).filter(Boolean);
  const docs = SRC.DOCS.map(d => { const n = CL.CLAIMS.filter(c => c.parent === d.id), s = n.filter(c => ok(c.id)).length;
    return `<li><a href="${esc(d.read || d.url)}">${esc(d.title)}</a>, ${esc(d.publisher)} (${esc(d.date || d.year)}). ${esc(d.kind)}; licence: ${esc(d.licence)}. ${s ? "" : `<span class="fc-src">(${esc(T.DOCS_NOTE.held)})</span>`}</li>`; }).join("");
  return `<article class="container br fc" id="fc">
  <header class="cs-opening fc-open"><p class="cs-eyebrow"><a href="/act/">Act</a> · <a href="/plan/">Plan a response</a></p><h1>${esc(T.PAGE.title)}</h1>
    <p class="cs-lede">${esc(T.PAGE.lede)}</p><p class="fc-hint">${esc(T.PAGE.privacy)}</p></header>
  <noscript><p class="cs-note cs-note--example"><span class="cs-note__label">Without JavaScript</span> ${esc(T.PAGE.noscript)}</p></noscript>
  <form class="cs-card fc-start" id="fc-start" hidden>
    <fieldset><legend>${esc(P.where.legend)}</legend><p class="fc-hint">${esc(P.where.hint)}</p>
      <div class="fc-opts">${radios("fc-where", [["city", P.where.city], ["state", P.where.state], ["setting", P.where.setting], ["open", P.where.open]])}</div>
      <p class="fc-sub" data-fc-for="city" hidden><label>${esc(P.where.city)} <select id="fc-city"><option value="">Choose</option>${D.cities.map(c => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.country)})</option>`).join("")}</select></label></p>
      <p class="fc-sub" data-fc-for="state" hidden><label>${esc(P.where.state)} <select id="fc-state"><option value="">Choose</option>${D.states.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("")}</select></label></p>
      <p class="fc-sub" data-fc-for="setting" hidden><label>${esc(P.where.setting)} <select id="fc-setting"><option value="">Choose</option>${Object.entries(T.SETTINGS).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select></label></p>
    </fieldset>
    <fieldset><legend>${esc(P.who.legend)}</legend><p class="fc-hint">${esc(P.who.hint)}</p>
      <div class="fc-opts">${radios("fc-group", Object.entries(T.GROUPS).map(([k, g]) => [k, g.label]))}</div>
      <p class="fc-sub"><label>${esc(P.who.label)} <input id="fc-glabel" maxlength="160" autocomplete="off"></label> <label>${esc(P.who.period)} <input id="fc-gperiod" maxlength="160" autocomplete="off"></label></p>
    </fieldset>
    <fieldset><legend>${esc(P.decision.legend)}</legend><div class="fc-opts">${radios("fc-decision", Object.entries(T.DECISIONS).map(([k, d]) => [k, d.label]))}</div></fieldset>
    <p id="fc-from" class="fc-hint" hidden></p>
    <p><button type="submit" class="btn btn--primary">${esc(P.submit)}</button></p>
  </form>
  <div id="fc-out" aria-live="polite"></div>
  <p class="fc-status" id="fc-status" role="status"></p>

  <section class="fc-sec" id="pathways" aria-labelledby="pathways-h"><h2 id="pathways-h">Five pathways</h2>
    <p>Each pathway starts with one check and three questions, each with the reason it appears, then a fold with methods, comparisons and monitoring. A question resting on a document shows the document; otherwise it names Common Shade's editorial rule.</p>
    ${Object.entries(D.pathways).map(([k, p]) => pathwayHtml(k, p)).join("")}
    <div class="cs-card fc-path"><p class="fc-label">Any other place</p><ol class="fc-qs">${D.general.questions.map(x => `<li><p>${esc(x.text)}</p>${whyHtml(x.why)}</li>`).join("")}</ol></div>
  </section>

  <section class="fc-sec fc-sheet" id="sheet" aria-labelledby="sheet-h"><h2 id="sheet-h">${esc(T.SHEET.title)}</h2>
    <p class="fc-noprint">One page to take on the visit. It holds no names, addresses, health details or contact details.</p>
    <p class="fc-noprint fc-tools"><button type="button" class="btn" id="fc-print">${esc(W.print)}</button> <label class="fc-opt"><input type="checkbox" id="fc-lowink"> ${esc(T.SHEET.lowink)}</label></p>
    <div class="fc-sheet__page" id="fc-sheet"><p class="fc-sheet__brand">Common Shade · ${esc(T.PAGE.title)}</p>${sheetHtml()}
      <div class="fc-sheet__app" id="fc-appendix" hidden><p class="fc-label">${esc(T.SHEET.appendix)}</p><ol></ol></div></div>
  </section>

  <section class="fc-sec" id="after" aria-labelledby="after-h"><h2 id="after-h">${esc(T.AFTER.heading)}</h2>
    <p>${esc(T.AFTER.note)}</p><div id="fc-after"><p class="fc-hint">Prepare a field sheet above to record what you saw, heard, measured or read.</p></div></section>

  <section class="fc-sec" id="note-questions" aria-labelledby="nq-h"><h2 id="nq-h">Six questions for the investment note</h2>
    <p>These travel to <a href="${esc(D.investBase)}note/">the note</a> in Assess a heat investment when you send the field sheet there.</p>
    <ol class="fc-qs" id="fc-nq">${Object.entries(T.NOTE_Q).map(([k, q]) => `<li data-q="${k}"><p>${esc(q)}</p></li>`).join("")}</ol></section>

  <section class="fc-sec" id="costs" aria-labelledby="costs-h"><h2 id="costs-h">${esc(W.costs)}</h2><p>${esc(W.costNote)}</p><div id="fc-costs"></div></section>

  <section class="fc-sec" id="handoff" aria-labelledby="handoff-h"><h2 id="handoff-h">${esc(T.HANDOFF.heading)}</h2><p>${esc(T.HANDOFF.intro)}</p><div id="fc-handoff"></div></section>

  ${agra.length ? `<section class="fc-sec" id="agra" aria-labelledby="agra-h"><h2 id="agra-h">${esc(T.AGRA.heading)}</h2><ul class="he-list">${agra.map(lineHtml).join("")}</ul>
    <div class="cs-note cs-note--limit"><p class="cs-note__label">Limits</p><p>${esc(T.AGRA.indicative)}</p><p>${esc(T.AGRA.table3)}</p></div></section>` : ""}

  <section class="fc-sec" id="sources" aria-labelledby="src-h"><h2 id="src-h">${esc(T.DOCS_NOTE.heading)}</h2><p>${esc(T.DOCS_NOTE.intro)}</p><ul class="he-list">${docs}</ul><p class="fc-hint">${esc(T.DOCS_NOTE.restricted)}</p></section>
  <div class="cs-note cs-note--limit"><p class="cs-note__label">Limits</p><p>${esc(T.LIMITS)}</p></div>
</article>`;
}

function page({ page: pg, write }) {
  HELD.clear();
  const D = defs(), v = V();
  const head = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/plan/field-check/field-check.css?v=${v}"><script>window.FC_DEF=${JSON.stringify(D).replace(/</g, "\\u003c")}</script><script src="/plan/field-check/core.js?v=${v}" defer></script><script src="/plan/field-check/field-check.js?v=${v}" defer></script>`;
  write("plan/field-check", pg("plan/field-check", T.PAGE.title, T.PAGE.desc, body(D), head));
  console.log(`  plan/field-check: five pathways, ${Object.values(D.pathways).reduce((n, p) => n + p.questions.length, 0)} questions${HELD.size ? `; held until the source check confirms them: ${[...HELD].sort().join(", ")}` : ""}`);
}

// ---------- blocks on other pages ----------
const strip = (h, m) => h.replace(new RegExp(`<!--${m}-->[\\s\\S]*?<!--/${m}-->\\n?`, "g"), "");
const put = (h, m, block, at) => { const i = at(h); return i < 0 ? h : h.slice(0, i) + `<!--${m}-->${block}<!--/${m}-->\n` + h.slice(i); };
// "What to check locally" on a city or India atlas page. A line applies only where its `scope` and `countries` allow
// (an exact country name; a page with no country, or a country not listed, never takes a country line, and nothing
// defaults to India) and where the page itself shows the dataset it `requires`. A line resting on a study made elsewhere
// keeps its source with a transferability note. Citations are numbered markers with the full references beside them.
const LOOPNAME = (() => { const L = J("data/core/LOOPS.json"); const a = Array.isArray(L) ? L : (L.data || Object.values(L)); const m = {}; for (const l of a) if (l && l.id) m[l.id] = l.name || l.title || l.id; return m; })();
const applies = (x, country, has) => {
  if (x.scope === "country" && !(x.countries || []).includes(country)) return false;
  if (x.requires && !has.has(x.requires)) return false;
  return true;
};
// what a built city page shows, read from its own HTML (never assumed)
function datasets(h, country) {
  const has = new Set();
  if (/Heat today/.test(h)) has.add("grid");
  if (/id="history" data-dz=/.test(h)) has.add("station");
  if (/id="districts"/.test(h)) has.add("districts");
  if (country === "India") has.add("district-index");
  return has;
}
// three or four of Common Shade's questions, chosen from the cycles and the groups the city's own profile names
function pickQuestions(profile, room) {
  const loops = new Set((profile && profile.loops || []).map(l => l.id)), risk = new Set(profile && profile.risk || []);
  const planText = profile && profile.hap && profile.hap.status === "plan" ? String(profile.hap.text || "") : "";
  const out = [];
  for (const q of T.MAP.bank) {
    if (q.plan) { if (planText && q.plan.test(planText)) out.push({ q, score: 99, why: T.MAP.askedPlan }); continue; }
    const hitL = (q.loops || []).filter(l => loops.has(l)), hitR = (q.risk || []).filter(r => risk.has(r));
    const score = hitL.length * 2 + hitR.length;
    if (!score) continue;
    const why = hitL.length ? `${T.MAP.asked} ${hitL.map(l => LOOPNAME[l] ? LOOPNAME[l].replace(/^The /, "the ") : l).join(" and ")}` : `${T.MAP.asked} who is at higher risk: ${hitR.map(r => T.MAP.groups[r] || r).join(", ")}`;
    out.push({ q, score, why });
  }
  out.sort((x, y) => y.score - x.score || T.MAP.bank.indexOf(x.q) - T.MAP.bank.indexOf(y.q));
  const chosen = out.slice(0, room);
  for (const id of T.MAP.fill) if (chosen.length < Math.min(3, room) && !chosen.some(c => c.q.id === id)) chosen.push({ q: T.MAP.bank.find(b => b.id === id), why: T.MAP.askedDefault });
  return chosen;
}
function mapBlock(href, o) {
  o = o || {};
  const country = o.country || "", home = country === "India", has = o.has || new Set();
  const refs = [], refOf = new Map();
  const marker = ids => { const by = new Map();
    for (const id of ids) { const c = claim(id), d = docOf(c) || {}; if (!refOf.has(d.id || c.parent)) { refs.push({ d, restricted: restricted(id) }); refOf.set(d.id || c.parent, refs.length); } const n = refOf.get(d.id || c.parent), e = by.get(n) || []; if (c.at && c.at.printed && !e.includes(String(c.at.printed))) e.push(String(c.at.printed)); by.set(n, e); }
    return [...by].map(([n, pp]) => `<a href="#fc-r${n}">[${n}${pp.length ? `, ${pp.length > 1 ? "pp." : "p."} ${pp.join(", ")}` : ""}]</a>`).join(" "); };
  const li = x => {
    if (!applies(x, country, has)) return "";
    const text = !home && x.elsewhere ? x.elsewhere : x.text;
    if (x.claims) { if (!allOk(x.claims)) return ""; return nt(x.claims.some(restricted), `<li>${esc(text)} <span class="fc-src">${marker(x.claims)}</span></li>`); }
    return `<li>${esc(text)} <span class="fc-src">(${esc(x.rule || x.why)})</span></li>`;
  };
  const part = (s, extra) => { const L = s.items.map(li).concat(extra || []).filter(Boolean); return L.length ? `<div class="fc-map__col"><h3>${esc(s.heading)}</h3><ul class="fc-list">${L.join("")}</ul></div>` : ""; };
  const tells = part(T.MAP.tells), cannot = part(T.MAP.cannot);
  const cited = T.MAP.check.items.map(li).filter(Boolean);
  const asks = pickQuestions(o.profile, Math.max(0, 4 - cited.length)).map(c => `<li>${esc(c.q.text)} <span class="fc-src">(${esc(c.why)})</span></li>`);
  const check = part(T.MAP.check, asks);
  const away = refs.length && !home;
  const refHtml = refs.length ? `<div class="fc-refs"><h3>${esc(T.MAP.refs)}</h3><ol>${refs.map((r, i) => nt(r.restricted, `<li id="fc-r${i + 1}">${esc(r.d.publisher)}, <a href="${esc(r.d.url)}">${esc(r.d.title)}</a> (${esc(r.d.year)}).${away ? ` ${esc(T.MAP.transfer)}` : ""}</li>`)).join("")}</ol></div>` : "";
  return `<section class="cs-card fc-map" id="field-check" aria-labelledby="field-check-h" data-fc-country="${esc(country)}"><h2 id="field-check-h">${esc(T.MAP.heading)}</h2>
    <div class="fc-map__cols">${tells}${cannot}${check}</div>${o.extra ? `<p class="sol-note">${esc(o.extra)}</p>` : ""}${refHtml}
    <p><a class="fc-map__go" href="${esc(href)}">${esc(T.MAP.go)}</a></p></section>`;
}
function sameBlock() {
  const S = T.SAME, show = allOk(S.claims), nat = allOk(S.national.claims), M = T.MEASURES, rs = S.claims.some(restricted), rn = S.national.claims.some(restricted);
  const cell = k => S.cells[k] ? esc(S.cells[k]) : `<span class="fc-absent">${esc(S.absent)}</span>`;
  const rows = M.rows.map(r => { const s = r.src.map(method).filter(Boolean); return `<tr><th scope="row">${esc(r.name)}</th><td>${esc(r.inputs)}</td><td>${esc(r.use)}</td><td>${esc(r.limit)}</td><td>${s.length ? esc(s.join("; ")) : `<span class="fc-src">${esc(T.DOCS_NOTE.held)}</span>`}</td></tr>`; }).join("");
  const grid = show ? nt(rs, `<div class="fc-same" data-fc-same><fieldset><legend>${esc(S.activity.legend)}</legend><label class="fc-opt"><input type="radio" name="fc-act" value="light" checked> ${esc(S.activity.light)}</label><label class="fc-opt"><input type="radio" name="fc-act" value="heavy"> ${esc(S.activity.heavy)}</label></fieldset>
      <fieldset><legend>${esc(S.sun.legend)}</legend><label class="fc-opt"><input type="radio" name="fc-sun" value="shade" checked> ${esc(S.sun.shade)}</label><label class="fc-opt"><input type="radio" name="fc-sun" value="sun"> ${esc(S.sun.sun)}</label></fieldset>
      <p class="fc-same__out" aria-live="polite" data-fc-same-out></p><script src="/plan/field-check/same.js?v=${V()}" defer></script></div>
    <div class="br-tablewrap" role="region" aria-label="${esc(S.heading)}" tabindex="0"><table class="br-table"><caption>${esc(S.intro)}</caption><thead><tr><th scope="col">Work</th><th scope="col">${esc(S.sun.shade)}</th><th scope="col">${esc(S.sun.sun)}</th></tr></thead>
      <tbody><tr><th scope="row">${esc(S.activity.light)}</th><td data-cell="light-shade">${cell("light-shade")}</td><td data-cell="light-sun">${cell("light-sun")}</td></tr><tr><th scope="row">${esc(S.activity.heavy)}</th><td data-cell="heavy-shade">${cell("heavy-shade")}</td><td data-cell="heavy-sun">${cell("heavy-sun")}</td></tr></tbody></table></div>
    <p>${esc(S.changes)}</p><div class="cs-note cs-note--limit"><p class="cs-note__label">Limits</p><p>${esc(S.modelled)}</p><p>${esc(S.unknown)}</p></div>
    <p class="fc-src">${esc(S.claims.map(cite).filter((x, i, a) => a.indexOf(x) === i).join("; "))}</p>`) : "";
  const natHtml = nat ? nt(rn, `<h3>${esc(S.national.heading)}</h3><p>${esc(S.national.intro)}</p><div class="br-tablewrap" role="region" aria-label="${esc(S.national.heading)}" tabindex="0"><table class="br-table"><thead><tr><th scope="col">Measure</th><th scope="col">Highest category</th><th scope="col">Share of land area</th></tr></thead><tbody>${S.national.rows.map(r => `<tr><th scope="row">${esc(r.measure)}</th><td>${esc(r.category)}</td><td>${esc(r.share)}</td></tr>`).join("")}</tbody></table></div>
    <div class="cs-note cs-note--limit"><p class="cs-note__label">Limits</p><p>${esc(S.national.limit)}</p></div><p class="fc-src">${esc(cite("fc-c-share"))}</p>${ok("fc-c-shram-live") ? `<p>${esc(S.shram)}</p>` : ""}`) : "";
  return `${show || nat ? `<section class="wbw-sec" id="same-afternoon" aria-labelledby="same-afternoon-h"><h2 id="same-afternoon-h">${esc(S.heading)}</h2>${grid}${natHtml}</section>` : ""}
  <section class="wbw-sec" id="measures" aria-labelledby="measures-h"><h2 id="measures-h">${esc(M.heading)}</h2><p>${esc(M.intro)}</p>
    <div class="br-tablewrap" role="region" aria-label="${esc(M.heading)}" tabindex="0"><table class="br-table"><thead><tr><th scope="col">Measure</th><th scope="col">What it takes in</th><th scope="col">Used for</th><th scope="col">What it leaves out</th><th scope="col">Method record</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="cs-note cs-note--watch"><span class="cs-note__label">Warnings</span> ${esc(M.warnings)} <a href="/sources/open-data/">Open data</a></p></section>`;
}
function hapBlock() {
  const H = T.HAP, w = H.why.map(x => allOk(x.claims) ? x.claims.map(cite) : []).flat().filter((x, i, a) => a.indexOf(x) === i), ask = allOk(H.ask.claims);
  return `<section class="container hap-sec" id="read-an-action" aria-labelledby="read-an-action-h"><h2 class="hub-h" id="read-an-action-h">${esc(H.heading)}</h2><p>${esc(H.intro)}</p>
    <div class="cs-card" id="fc-hap" data-fields='${esc(JSON.stringify(H.fields))}' data-states='${esc(JSON.stringify(H.states))}' data-meaning='${esc(JSON.stringify(H.meaning))}' data-external="${esc(H.external)}">
      <div class="br-tablewrap" role="region" aria-label="${esc(H.heading)}" tabindex="0"><table class="br-table"><thead><tr><th scope="col">Field</th><th scope="col">Default</th></tr></thead><tbody>${Object.values(H.fields).map(f => `<tr><th scope="row">${esc(f)}</th><td>${esc(H.states["not-assessed"])}</td></tr>`).join("")}</tbody></table></div></div>
    <ul class="he-list">${Object.entries(H.meaning).map(([k, m]) => `<li><strong>${esc(H.states[k])}:</strong> ${esc(m)}</li>`).join("")}<li>${esc(H.external)}.</li>${ask ? nt(H.ask.claims.some(restricted), `<li>${esc(H.ask.text)} <span class="fc-src">(${esc(cite(H.ask.claims[0]))})</span></li>`) : ""}</ul>
    ${w.length ? `<p class="fc-src">Why read one action at a time: ${esc(w.join("; "))}</p>` : ""}<p class="sol-note">${esc(H.none)}</p>
    <script>(function(){var b=document.getElementById("fc-hap"),v="${V()}",go=function(){if(go.d)return;go.d=1;var l=function(u,f){var s=document.createElement("script");s.src=u+"?v="+v;s.onload=f;document.head.appendChild(s);};l("/plan/field-check/core.js",function(){l("/plan/field-check/hap-guide.js");});};if(!b)return;if("IntersectionObserver"in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();go();}},{rootMargin:"600px"});o.observe(b);}else go();})();</script></section>`;
}
function context() {
  const n = { city: 0, state: 0, sol: 0, plan: 0, same: 0, hap: 0, link: 0 };
  const rw = (rel, f) => { const file = path.join(ROOT, rel); if (!fs.existsSync(file)) return false; const a = fs.readFileSync(file, "utf8"), b = f(a); if (b !== a) fs.writeFileSync(file, b); return true; };
  const DIST = { akola: 1, nanded: 1, jalgaon: 1 };
  const PROF = {}; for (const p of J("data/core/CITY_PROFILES.json")) PROF[p.id] = p;
  for (const c of J("data/core/LIVE_CITIES.json")) if (rw(`cities/${c.id}/index.html`, h => put(strip(h, "fc-map"), "fc-map", mapBlock(T.FROM.city(c.id), { extra: DIST[c.id] ? T.MAP.district : "", country: c.country, has: datasets(strip(h, "fc-map"), c.country), profile: PROF[c.id] }), x => { const i = x.indexOf("<!--dz-gaps-->"); return i >= 0 ? i : x.lastIndexOf("</main>"); }))) n.city++;
  for (const s of J("data/atlas-india/spine.json").states) if (s.id && rw(`atlas/india/${s.id}/index.html`, h => put(strip(h, "fc-map"), "fc-map", `<div class="br-s">${mapBlock(T.FROM.state(s.id), { country: "India", has: new Set(["grid", "district-index"]) })}</div>`, x => x.search(/<section class="br-s" id="method"/)))) n.state++;
  for (const d of fs.readdirSync(path.join(ROOT, "solutions"))) if (rw(`solutions/${d}/index.html`, h => !h.includes("<!--/card-->") ? h : put(strip(h, "fc-sol"), "fc-sol", `<p class="fc-sollink"><a href="${esc(T.FROM.solution(d))}">${esc(T.MAP.link)}</a></p>`, x => x.indexOf("<!--/card-->") + "<!--/card-->".length))) n.sol++;
  const planLine = (sec) => `<aside class="cs-card fc-planline"><p><strong>${esc(T.MAP.link)}</strong> ${esc(sec ? T.SECTORS[sec] : T.PAGE.short)}</p><p><a href="${esc(sec ? T.FROM.sector(sec) : T.PAGE.path)}">${esc(T.PAGE.title)}</a></p></aside>`;
  const end = x => x.lastIndexOf("</main>");
  for (const [rel, sec] of [["plan/index.html"], ["plan/investment/index.html"], ["plan/investment/review/index.html"], ...Object.keys(T.SECTORS).map(s => [`plan/investment/sectors/${s}/index.html`, s])])
    if (rw(rel, h => put(strip(h, "fc-plan"), "fc-plan", planLine(sec), end))) n.plan++;
  if (rw("wet-bulb-wall/index.html", h => put(strip(h, "fc-same"), "fc-same", sameBlock(), x => x.search(/<section class="wbw-sec" id="evidence"/)))) n.same++;
  if (rw("resources/heat-action-plans/india/index.html", h => put(strip(h, "fc-hap"), "fc-hap", hapBlock(), x => x.search(/<section class="container hap-sec" id="method"/)))) n.hap++;
  const link = `<p class="cs-note cs-note--example"><span class="cs-note__label">Measures</span> <a href="/wet-bulb-wall/#same-afternoon">${esc(T.SAME.heading)}</a>: the same weather read for light and heavy work, in shade and sun, and seven measures of heat side by side.</p>`;
  for (const rel of ["act/workplace-heat-law/index.html", "el-nino-and-cities/index.html", "heat-tools/index.html"]) if (rw(rel, h => put(strip(h, "fc-link"), "fc-link", link, end))) n.link++;
  console.log(`  field check: map panels on ${n.city} city and ${n.state} state pages, ${n.sol} solution links, ${n.plan} plan lines, Same afternoon ${n.same}, HAP guide ${n.hap}, ${n.link} links to the measures`);
}

// ---------- llms-full.txt (no line from a document that may not travel in CC BY exports or AI feeds) ----------
function md(site) {
  const D = defs(), rule = w => w.src && !w.restricted ? w.src.join("; ") : (w.rule || T.RULES.held);
  const out = [`## ${T.PAGE.title}`, "", `${site}${T.PAGE.path}: ${T.PAGE.lede} ${T.PAGE.short} ${T.PAGE.privacy}`, "",
    `Three prompts: ${T.PROMPTS.where.legend} ${T.PROMPTS.who.legend} ${T.PROMPTS.decision.legend} Decisions: ${Object.values(T.DECISIONS).map(d => d.label).join("; ")}.`, ""];
  for (const p of Object.values(D.pathways)) out.push(`### ${p.label}`, "", `First check: ${p.first.any.text}`, ...p.questions.map((q, i) => `${i + 1}. ${q.text} (Why: ${rule(q.why)})`), `Gender and inclusion: ${p.inclusion.text}`, `Never on this sheet: ${p.never}`, "");
  out.push("Six questions carried into the Heat Investment Note: " + Object.values(T.NOTE_Q).join(" "), "", `${T.AFTER.note} ${T.WORDS.costNote}`, "",
    `${T.MEASURES.heading}: ` + T.MEASURES.rows.filter(r => !r.src.every(x => /^fc-/.test(x) && restricted(x))).map(r => `${r.name} (takes in ${r.inputs.toLowerCase()}; used for ${r.use.toLowerCase()}; leaves out: ${r.limit.toLowerCase()})`).join("; ") + `. ${T.MEASURES.warnings}`, "",
    `Limits: ${T.LIMITS}`, "");
  return out.join("\n");
}

module.exports = { page, context, md, defs, ok, restricted, sameBlock, mapBlock, pickQuestions, datasets, applies };
