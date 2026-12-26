// Common Shade: "What can we agree today?" (/when-the-rains-fail/cluster-plan/), "Who is still going without?" (/recovery/), their
// five sheets and the files to fill in; maintainer note: docs/cluster-plan.md. Words: cluster-plan-text.js, recovery-text.js.
// Rules: when-the-rains-fail/cluster-plan/core.js. What a choice shows: view.js beside it, used here, in the page and in the files.
// The four plans, their dates and amounts belong to who-can-act-text.js and are read from it, never copied. SEEN in
// cluster-plan-text.js records what these words were written against; a change there stops the build until someone reads them again.
//   on()  the switch, data/site/cluster-plan.json   problems()  what is wrong with the words   node tools/build-cluster-plan.js --seen
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), ROOT = path.join(__dirname, "..");
const T = require("./cluster-plan-text.js"), D = require("./recovery-text.js"), W = require("./who-can-act-text.js"), M = require("../when-the-rains-fail/money-in-time/core.js"), C = require("../when-the-rains-fail/cluster-plan/core.js"), VW = require("../when-the-rains-fail/cluster-plan/view.js"), MV = require("../when-the-rains-fail/money-in-time/view.js"), G = require("./source-gate.js"), ND = require("./nav-data.js");
const LIB = { cr: require("../research/2026-12/cluster-recovery/claims.js"), mt: require("../research/2026-12/money-in-time/claims.js") };
const ID = "cluster-plan", MIT = "/when-the-rains-fail/money-in-time/", esc = VW.esc, strip = u => u.replace(/^\/|\/$/g, "");
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const on = () => ND.on(ID);
// the four examples belong to two other pages; with either of them off, only the blank guide is left
const examples = () => ND.on("money-in-time") && ND.on("will-it-work-here");
const split = k => { const m = /^(\w+):(.+)$/.exec(k); return m ? [m[1], m[2]] : ["cr", k]; }, line = k => { const [l, x] = split(k); return LIB[l] && LIB[l].line(x); };
const src = k => { const [l] = split(k), x = line(k); return LIB[l].source(x.src) || G.get(x.src); }, ok = k => { const l = line(k); return !!l && (split(k)[0] !== "mt" || ND.on("money-in-time")) && G.found(l.src, l.terms); };
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`, anchor = k => "ev-" + split(k)[1];
const evs = keys => `<ul class="wtr-evs">${keys.map(k => { const l = line(k), s = src(k); return `<li id="${anchor(k)}">${esc(l.text)} <span class="wtr-src">About: ${esc(l.place)}. What it can’t show: ${esc(l.limit)} ${esc(s.kind || "Report")}, ${s.year}${l.at ? `, ${esc(l.at)}` : ""}. ${ext(s.read || s.url, `${s.publisher}, ${s.title}`)}</span></li>`; }).join("")}</ul>`;
const cite = (keys, about) => { const k = (keys || []).filter(ok); return k.length ? `<ul>${k.map(x => `<li>${esc(line(x).text)} <a href="#${anchor(x)}">Source and limit<span class="visually-hidden">: ${esc(about)}</span></a></li>`).join("")}</ul>` : ""; };
const sec = (id, h, inner, lede) => `<section id="${id}" aria-labelledby="${id}-h"><h2 id="${id}-h">${esc(h)}</h2>${lede ? `<p>${esc(lede)}</p>` : ""}${inner}</section>`, list = a => `<ul>${a.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`, dl = r => `<dl class="cpl-note">${r.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const fold = (t, inner, cls = "") => `<details class="wtr-fold${cls}"><summary>${esc(t)}</summary>${inner}</details>`, tab = (h, cols, rows) => MV.scroll(h, VW.table(cols, rows)), files = a => `<ul class="cpl-files">${a.map(([f, t]) => `<li><a href="${T.URL}downloads/${f}" download>${esc(t)}</a></li>`).join("")}</ul>`;
const short = s => VW.date(s).replace(/ \d{4}$/, "");

// ---- the four plans, with every amount and date read from who-can-act-text.js ----
const plan = id => W.CASES.find(c => c.id === id), once = (c, re) => c.money.find(m => re.test(m[0]));
function facts() {
  const t = plan("tank"), f = plan("fodder"), o = plan("food"), s = plan("solar"), cv = M.cover(f.store), bx = C.box(o.cash), out = -o.cash.rows.reduce((n, r) => n + Math.min(0, r[2]), 0), sale = o.cash.rows.reduce((n, r) => n + Math.max(0, r[2]), 0), day = re => o.cash.rows.find(r => re.test(r[0]))[1];
  return { tank: { walk: M.inr(t.money[0][2]), walkBy: VW.date(t.money[0][1]), keep: M.inr(t.money[1][2]), keepBy: VW.date(t.money[1][1]) },
    fodder: { store: f.store.store, perDay: f.store.perDay, order: f.store.coming[0].n, due: VW.date(f.store.coming[0].on), orderCost: M.inr(f.money[0][2]), storeCost: M.inr(f.money[2][2]), lead: f.store.lead, look: VW.date(M.iso(M.day(cv.first) - f.store.lead)), last: short(M.iso(M.day(cv.first) - 1)) },
    food: { sale: M.inr(sale), costs: M.inr(out), open: M.inr(o.cash.open), margin: M.inr(sale - out), short: M.inr(-bx.low), from: VW.date(bx.from), back: VW.date(bx.back), buy: VW.date(o.cash.rows[0][1]), bill: short(day(/bill/)) },
    solar: { pump: M.inr(s.money[0][2]), run: M.inr(s.money[1][2] + s.money[2][2]), testBy: VW.date(s.money[3][1]) } };
}
// the store and the box again, for each choice on the page. The rules are the money page's own
function sums(id, pick) {
  if (id === "fodder") { const s = plan(id).store, d = s.coming[0], half = d.n / 2, first = M.cover(s), last = M.iso(M.day(first.first) - 1), co = { order: s.coming, half: [Object.assign({}, d, { on: last, n: half }), Object.assign({}, d, { n: half })], late: [Object.assign({}, d, { on: M.iso(M.day(d.on) + 10) })] }[pick], r = M.cover(Object.assign({}, s, { coming: co }));
    return ["The store, day by day", r.days ? `Empty for ${r.days} days, from ${short(r.first)} to ${VW.date(r.last)}. ${r.need} quintals are missing on those days.` : `No empty day between ${short(s.from)} and ${VW.date(s.to)}, if both deliveries come and the count is right.`, r]; }
  if (id === "food") { const c = plan(id).cash, pay = c.rows[c.rows.length - 1], send = c.rows.find(r => /Deliver/.test(r[0])), rest = c.rows.filter(r => r !== pay), rows = { june: c.rows, half: rest.map(r => r === send ? [r[0] + ", and half the money", r[1], pay[2] / 2] : r).concat([[pay[0] + " the other half", pay[1], pay[2] / 2]]), late: rest.concat([[pay[0], M.addMonths ? M.addMonths(pay[1], 1) : pay[1], pay[2]]]) }[pick], b = C.box({ open: c.open, rows });
    return ["The box, day by day", `Lowest: ${M.inr(b.low)}. Below zero from ${short(b.from)} until ${VW.date(b.back)}, ${b.days} days. At the end: ${M.inr(b.close)}.`, b]; }
  return null;
}
let BUILT;
function cases() {
  if (BUILT) return BUILT; const F = facts(); BUILT = {};
  Object.keys(T.CASES).forEach(id => { const c = T.CASES[id], fl = s => VW.fill(s, id === "food" && /The box is|the box is|short/.test(s) ? F.food : F[id]), v = {};
    c.o.forEach(([k]) => { const s = sums(id, k), o = Object.assign({}, F[id]); if (id === "food") { o.from = VW.date(s[2].from); o.back = VW.date(s[2].back); } v[k] = {}; ["now", "hold", "by", "money"].forEach(q => { v[k][q] = VW.fill(c.v[k][q], o); }); if (s) v[k].sum = [s[0], s[1]]; });
    BUILT[id] = { q: c.q, see: fl(c.see), pick: c.pick, o: c.o.map(o => [o[0], fl(o[1])]), v, agree: c.agree, ask: c.ask, after: c.after, unsure: plan(id).miss, split: c.split && Object.assign({}, c.split, { rows: c.split.rows.map(r => r.map(fl)) }) }; });
  return BUILT;
}
const tank = s => VW.fill(s, facts().tank);

// ---- what these words were written against ----
const hash = x => crypto.createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 12);
const seen = () => Object.fromEntries(W.CASES.map(c => [c.id, { because: c.because, money: c.money.map(m => [m[1], m[2]]), words: hash([c.t, c.limit, c.moneySay, c.miss, c.money.map(m => [m[0], m[3]])]), when: hash(c.store || c.cash || ""), route: hash(c.route), sources: c.route.filter(r => r[2]).every(r => ok("mt:" + r[2])) }]));
function problems(S = seen()) {
  const out = [], B = require("./build-will-it-work.js"), BC = require("../plan/will-it-work-here/core.js"), O = B.options(); // that page's own rules decide; this only reads the answer
  if (examples()) {
    Object.keys(S).concat(Object.keys(T.SEEN)).filter((x, i, a) => a.indexOf(x) === i).forEach(id => { const a = S[id], b = T.SEEN[id]; if (!a || !b) return out.push(`"${id}" isn't in both who-can-act-text.js and SEEN`); Object.keys(a).forEach(k => { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) out.push(`${id}: its ${k === "sources" ? "route rests on a source that no longer passes" : `"${k}" changed in who-can-act-text.js`}. Read ${id} in cluster-plan-text.js again, then run node tools/build-cluster-plan.js --seen`); }); });
    if (Object.keys(T.CASES).join() !== W.CASES.map(c => c.id).join()) out.push("the four plans aren't the same four, in the same order");
    W.CASES.forEach(c => { const o = O.find(x => x.id === c.id), v = o && BC.view(o, o.ex, { second: false }), b = v && (v.because ? v.because.id || v.because : v.state === "split" && v.next.id); if (b !== c.because) out.push(`${c.id}: Will it work here? now stops it at "${b}"`); });
    if (!out.length) { const x = JSON.stringify(cases()); if (/\{\w+\}/.test(x)) out.push("an amount or date has no value: " + x.match(/\{\w+\}/)[0]); }
  }
  T.EV.keys.concat(D.EV.keys, T.STAGES.list.flatMap(s => s.keys || []), D.CHAINS.list.flatMap(s => s.keys), D.CLAIM.keys, D.EXIT.keys).forEach(k => { if (!line(k)) out.push(`no evidence line called "${k}"`); });
  T.STAGES.list.forEach(s => { if (s.write.length !== s.ex.length) out.push(`${s.id}: ${s.write.length} things to write and ${s.ex.length} examples`); }); D.MEASURES.rows.forEach(r => { if (r.length !== D.FIELDS.length + 2 || r.some(x => !x)) out.push(`the measure "${r[0]}" has a gap`); }); D.STRESS.rows.forEach(r => { if (r.length !== 7) out.push(`"${r[0]}" has a gap`); });
  return out;
}
// each row of the "what stops a plan" table, worked out, never typed
const stopRows = () => T.STOPS.tests.map(([t, d]) => { const p = Object.assign({}, T.STOPS.base, d), s = C.stops(p); return { t, stops: s, step: C.step(p), row: [t, s.map(k => T.STOPS.say[k]).join(" "), T.STOPS.step[C.step(p)]] }; });
function counts() {
  const y = (token, used) => ({ token, used }), again = C.tally([y("T1", true), y("T2", false), y("T1", true)]), apart = C.tally([y("T1", true), y("T2", false), y("T2", true)]), p = C.pair([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => y("T" + i, i < 4)), [1, 2, 3, 4, 5, 6, 7, 8, 11].map(i => y("T" + i, i < 6))), late = C.access([{ id: "a", used: 32, asked: 40, when: "March" }, { id: "b", used: 6, asked: 20, when: "May" }]), gone = C.access([{ id: "a", used: 32, asked: 40 }, { id: "b", used: "", asked: "" }]), zero = C.access([{ id: "a", used: 32, asked: 40 }, { id: "b", used: 0, asked: 0 }]);
  return [["One home was asked twice", "Count its token once", `${again.used} of ${again.asked} homes, and ${again.again} answer set aside`], ["One home gave two different answers", "Leave it out until someone asks again", `${apart.used} of ${apart.asked} home${apart.asked === 1 ? "" : "s"}, and ${apart.apart} set aside`],
    ["Two of ten homes moved away before the second count", "Compare only homes found both times", `${p.both} homes: ${p.was} said yes the first time, ${p.now} the second. ${p.gone} gone, ${p.joined} new`], ["One hamlet was asked in March and the other in May", "Ask both in one week", late.all ? "" : D.TOOL.no.when], ["Nobody went to the upper hamlet", "Write “not asked”, not 0", gone.all ? "" : D.TOOL.no.missing], ["Someone wrote 0 of 0", "Leave the share empty", zero.all ? "" : `“${D.TOOL.bad.zero}”`]];
}

// ---- the planning page ----
const sel = (name, t, opts, v, id) => `<label><span${id ? ` id="${id}"` : ""}>${esc(t)}</span> <select name="${name}">${opts.map(([k, l]) => `<option value="${k}"${k === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
const head = (P, id) => `<article class="container br wtr" id="${id}">
  <header class="cs-opening"><p class="cs-eyebrow"><a href="/act/">Act</a>${ND.shows("/when-the-rains-fail/") ? ` · <a href="/when-the-rains-fail/">When the rains fail</a>` : ""}</p><h1>${esc(P.title)}</h1><p class="cs-lede">${esc(P.lede)}</p></header>`;
const scripts = (v, u) => [MIT + "core.js", T.URL + "core.js", T.URL + "view.js", u + "tool.js"].map(f => `<script src="${f}?v=${v}" defer></script>`).join(""), sheetLinks = o => `<p class="wca-links">${Object.values(o).map(s => `<a href="/print/${s.slug}/">${esc(s.title)}</a>`).join("")}</p>`, json = x => JSON.stringify(x).replace(/</g, "\\u003c");
const moneyRows = c => c.money.map(m => [m[0], m[1] ? VW.date(m[1]) : "Not known", m[2] === null ? "Not known" : M.inr(m[2]), m[3]]);
function planPage(v) {
  const P = T.PAGE, N = T.NOTE, S = T.STAGES, ex = examples(), K = ex ? cases() : null, ids = ex ? Object.keys(K) : [], x0 = id => ({ pick: K[id].o[0][0], view: "", act: "ask" }), good = T.EV.keys.filter(ok), F = N.f;
  const one = id => { const c = K[id]; return fold(c.q, tab(c.q + ": the money", W.SAY.cols, moneyRows(plan(id))) + c.o.map(([k, l], i) => `<h3>${esc(l)}</h3>${dl(VW.note(N, c, { pick: k, view: "", act: "ask" }).filter(r => ["now", "hold", "by", "money", "sum"].includes(r[0])).map(r => [r[1], r[2]]))}`).join("") + (c.split ? `<h3>${esc(c.split.h)}</h3>${tab(c.split.h, c.split.cols, c.split.rows)}<p>${esc(c.split.say)}</p>` : "") + `<p class="cpl-files"><a href="/when-the-rains-fail/who-can-act/#${id}">Which office to ask, and what paper<span class="visually-hidden">: ${esc(c.q)}</span></a></p>`); };
  const stage = (s, i) => `<details class="wtr-fold cpl-stage" id="${s.id}"><summary>${i + 1}. ${esc(s.t)}</summary>${dl(["decide", "need", "who", "check", "stops", "when", "fix"].map(k => [S.f[k], s[k]]))}<h3>${esc(S.f.write)}</h3>${list(s.write)}${s.note ? `<p>${esc(s.note)}</p>` : ""}${cite(s.keys, s.t)}<p class="wca-links">${s.links.filter(l => ND.shows(l[0])).map(l => `<a href="${l[0]}">${esc(l[1])}</a>`).join("")}</p></details>`;
  return `${head(P, "cpl")}
  <p>${esc(P.need)}</p><p class="wtr-src">${esc(ex ? P.not : P.not.replace(/^.*?made up\. /, ""))}</p><p class="cpl-files"><a href="/print/${T.SHEETS.guide.slug}/">${esc(P.paper)}</a></p>
  ${ex ? `<section id="start" aria-labelledby="start-h"><h2 id="start-h">${esc(P.pickH)}</h2>
    <form class="wtr-js" id="cpl-form" autocomplete="off" hidden><div class="wtr-ctl">${sel("plan", "Problem", ids.map(i => [i, K[i].q]), ids[0])}${sel("pick", K[ids[0]].pick, K[ids[0]].o, K[ids[0]].o[0][0], "cpl-pick-l")}${sel("view", N.view, N.viewO, "")}${sel("act", N.act, N.actO, "ask")}</div></form>
    <div class="mit-box"><p class="mit-tag" id="cpl-tag">${esc(P.tagMade)}</p><h3>${esc(N.h)}</h3><div id="cpl-out" aria-live="polite">${VW.noteHtml(N, K[ids[0]], x0(ids[0]))}</div></div>
    <p class="wtr-go wtr-js" hidden><button type="button" class="wtr-btn wtr-btn--go" id="cpl-print">${esc(N.print)}</button><button type="button" class="wtr-btn" id="cpl-reset">${esc(N.reset)}</button></p><p class="wtr-status" id="cpl-st" role="status"></p></section>
  ${sec("four", "The four problems in full", ids.map(one).join(""), T.SOLVE)}
  ${sec("trace", T.TRACE.h, tab(T.TRACE.h, T.TRACE.cols, T.TRACE.rows.map(r => r.map(tank))) + dl(T.TRACE.put), T.TRACE.lede)}` : sec("start", N.h, list([F.see, F.unsure, F.now, F.hold, N.view, F.agree, F.ask, F.by, F.after]) + `<p><b>${esc(N.status)}</b></p>`)}
  ${sec("stages", S.h, S.list.map(stage).join(""), S.lede)}
  ${ex ? sec("stops", T.STOPS.h, tab(T.STOPS.h, T.STOPS.cols, stopRows().map(r => r.row)), T.STOPS.lede) : ""}
  ${sec("papers", T.PAPERS.h, `<h3>${esc(T.PAPERS.print)}</h3>${sheetLinks(T.SHEETS)}<h3>${esc(T.PAPERS.files)}</h3><p>${esc(T.PAPERS.blankNote)}</p>${files(PK().BLANK)}${ex ? `<h3>${esc(T.PAPERS.ex)}</h3><p>${esc(T.PAPERS.exNote)}</p>${files(PK().WORKED)}` : ""}`, T.PAPERS.lede)}
  <p class="cpl-files"><a href="${T.BACK}">Something was built? Ask who is still going without</a></p>
  ${sec("limits", T.LIMIT.h, list(T.LIMIT.p))}
  ${good.length ? sec("evidence", T.EV.h, fold(`Read the ${good.length} findings`, evs(good)), T.EV.lede) : ""}
  ${ex ? `<script type="application/json" id="cpl-data">${json({ note: N, cases: Object.fromEntries(ids.map(i => [i, Object.assign({}, K[i], { split: undefined })])), made: P.tagMade, iff: P.tagIf, cleared: N.cleared })}</script>` : ""}
</article>${ex ? scripts(v, T.URL) : ""}`;
}
// ---- the page about afterwards ----
function backPage(v) {
  const P = D.PAGE, X = D.TOOL, good = D.EV.keys.filter(ok), num = (k, q) => `<label>${esc(X.g[k])}: ${esc(X.f[q].charAt(0).toLowerCase() + X.f[q].slice(1))} <input name="${k}_${q}" type="text" inputmode="numeric" maxlength="7" value="${D.EX[k][q]}"></label>`;
  return `${head(P, "rec")}
  <p>${esc(P.not)}</p><p class="cpl-files"><a href="/print/${D.SHEETS.count.slug}/">Print the count sheet</a></p>
  ${sec("count", X.h, `<form class="wtr-js" id="rec-form" autocomplete="off" hidden><p class="wtr-src">${esc(P.priv)}</p><div class="wtr-ctl">${["a", "b"].map(k => num(k, "asked") + num(k, "used")).join("")}</div><fieldset><legend>${esc(X.factsH)}</legend>${X.facts.map(([k, t]) => `<label class="cpl-tick"><input type="checkbox" name="${k}" checked> <span>${esc(t)}</span></label>`).join("")}</fieldset></form>
    <div class="mit-box"><p class="mit-tag" id="rec-tag">${esc(P.tagMade)}</p><div id="rec-out" aria-live="polite">${VW.reviewHtml(D, D.EX)}</div></div>
    <p class="wtr-go wtr-js" hidden><button type="button" class="wtr-btn wtr-btn--go" id="rec-print">${esc(X.print)}</button><button type="button" class="wtr-btn" id="rec-csv">${esc(X.csv)}</button><button type="button" class="wtr-btn" id="rec-reset">${esc(X.reset)}</button></p><p class="wtr-status" id="rec-st" role="status"></p>`, X.lede)}
  ${sec("minutes", D.LOG.h, `<div id="rec-log">${VW.logHtml(D, D.EX)}</div><p>${esc(D.LOG.end)}</p>`, D.LOG.lede)}
  ${sec("wrong", D.COUNT.h, tab(D.COUNT.h, D.COUNT.cols, counts()))}
  ${sec("when", D.TIME.h, tab(D.TIME.h, D.TIME.cols, D.TIME.rows), D.TIME.lede)}
  ${sec("claims", D.CLAIM.h, tab(D.CLAIM.h, D.CLAIM.cols, D.CLAIM.rows) + cite(D.CLAIM.keys, D.CLAIM.h), D.CLAIM.lede)}
  ${sec("chains", D.CHAINS.h, D.CHAINS.list.map(c => fold(c.t, `<ol class="cpl-chain">${c.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p>${esc(c.also)}</p>${cite(c.keys, c.t)}${D.MEASURES.rows.filter(r => r[1] === c.id).map(r => `<h3>${esc(r[2])}</h3>${dl(D.FIELDS.slice(1).map((f, i) => [f, r[i + 3]]))}`).join("")}`, " cpl-stage")).join("") + `<h3>${esc(D.MEASURES.h)}</h3><p>${esc(D.MEASURES.lede)}</p><p><b>${esc(D.MEASURES.pub)}:</b> ${esc(D.PUB)}</p><p class="cpl-files"><a href="${T.URL}downloads/measures.csv" download>Save all ${D.MEASURES.rows.length} as a table</a></p>`, D.CHAINS.lede)}
  ${sec("check", D.VERIFY.h, `<h3>${esc(D.VERIFY.planH)}</h3>${list(D.VERIFY.plan)}<h3>${esc(D.VERIFY.argueH)}</h3>${list(D.VERIFY.argue)}`)}
  ${sec("hard-year", D.STRESS.h, `<form class="wtr-js" id="rec-stress" autocomplete="off" hidden><div class="wtr-ctl">${sel("what", D.STRESS.pick, D.STRESS.rows.map(r => [r[0], r[1]]), D.STRESS.rows[0][0])}</div></form><div class="wtr-js mit-box" id="rec-hard" aria-live="polite" hidden></div>${fold(`Read all ${D.STRESS.rows.length}`, D.STRESS.rows.map(r => VW.stress(D.STRESS, r[0])).join(""))}`, D.STRESS.lede)}
  ${sec("leaving", D.EXIT.h, list(D.EXIT.asks) + cite(D.EXIT.keys, D.EXIT.h), D.EXIT.lede)}
  ${sec("papers", "Papers to take away", sheetLinks(D.SHEETS) + files(PK().AFTER))}
  <p class="cpl-files"><a href="${T.URL}">Planning something new? Start with one step</a></p>
  ${sec("limits", D.LIMIT.h, list(D.LIMIT.p))}
  ${good.length ? sec("evidence", D.EV.h, fold(`Read the ${good.length} findings`, evs(good)), D.EV.lede) : ""}
  <script type="application/json" id="rec-data">${json({ PAGE: { title: P.title, not: P.not, tagMade: P.tagMade, tagYours: P.tagYours }, EX: D.EX, TOOL: X, SAY: D.SAY, LOG: D.LOG, STRESS: D.STRESS })}</script>
</article>${scripts(v, D.URL)}`;
}
const PK = () => require("./cluster-plan-packs.js");
function pages({ page: pg, write }) {
  const dir = path.join(ROOT, strip(T.URL), "downloads"), keep = f => fs.existsSync(path.join(dir, f)) && fs.rmSync(path.join(dir, f)), all = PK().NAMES;
  if (!on()) { ND.sweep(); all.forEach(keep); if (fs.existsSync(dir) && !fs.readdirSync(dir).length) fs.rmdirSync(dir); return console.log(`cluster plan: switched off in data/site/${ID}.json; its two pages, five sheets and files are not published`); }
  const p = problems(); if (p.length) throw new Error("cluster plan: " + p.join("; "));
  const v = V(), css = ["/a-livable-future/wb-heat.css", "/when-the-rains-fail/guide.css", MIT + "tool.css", T.URL + "tool.css"].map(f => `<link rel="stylesheet" href="${f}?v=${v}">`).join("");
  write(strip(T.URL), pg(strip(T.URL), T.PAGE.title, T.PAGE.desc, planPage(v), css)); write(strip(D.URL), pg(strip(D.URL), D.PAGE.title, D.PAGE.desc, backPage(v), css));
  const out = PK().make({ worked: examples() }); fs.mkdirSync(dir, { recursive: true }); all.filter(f => !out[f]).forEach(keep); Object.keys(out).forEach(f => fs.writeFileSync(path.join(dir, f), out[f]));
  const held = LIB.cr.LINES.filter(l => !ok(l.key)).map(l => l.key); console.log(`cluster plan: 2 pages, ${examples() ? "4 plans" : "the blank guide only"}, ${D.MEASURES.rows.length} measures, ${Object.keys(out).length} files, ${LIB.cr.LINES.length - held.length} evidence lines${held.length ? `; held: ${held.join(", ")}` : ""}`);
}

// ---- the sheets ----
const B = "border:1px solid #888;padding:4px;text-align:left;vertical-align:top;overflow-wrap:break-word", grid = (cols, n, h, first = [], w) => `<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:9pt;line-height:1.3">${w ? `<colgroup>${w.map(x => `<col style="width:${x}%">`).join("")}</colgroup>` : ""}<thead><tr>${cols.map(c => `<th scope="col" style="${B}">${esc(c)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr>${cols.map((c, j) => j || !first[i] ? `<td style="${B};height:${h}px"></td>` : `<th scope="row" style="${B};height:${h}px;font-weight:400;font-size:9.5pt;text-transform:none;letter-spacing:0">${esc(first[i])}</th>`).join("")}</tr>`).join("")}</tbody></table>`;
const ask = (q, h) => `<div style="break-inside:avoid;border-top:1px solid #888;padding:4px 0"><b>${esc(q)}</b><div style="height:${h}px"></div></div>`, turn = h => `<h2 style="break-before:page">${esc(h)}</h2>`, top = "<p>Place: ______________________ Date: ______________ Written by (role): ______________________</p>";
function sheets() {
  if (!on()) return [];
  const two = "<style>.two, .two .fit { min-height: 0 !important }</style>", w = (s, body, live, kind) => Object.assign({ body: two + body, live, kind }, s), g = T.GUIDE, r = T.ROLES, c = T.COSTS, s = D.SHEET, x = D.SHEETS, a = T.SHEETS;
  return [w(a.guide, `<div style="font-size:14pt;line-height:1.5">${g.front.map(([h, q]) => `<h2>${esc(h)}</h2>${list(q).replace(/<li>/g, `<li style="font-size:14pt;line-height:1.55">`)}`).join("")}</div>` + turn(g.backH) + top + g.back.map(([q, h]) => ask(q, Math.round(h * 1.35))).join("") + `<p><b>${esc(g.end)}</b></p>`, T.URL, T.PAGE.title),
    w(a.roles, top + grid(r.cols, 9, 88, [], [26, 16, 13, 15, 13, 17]) + turn(r.calH) + grid(r.cal, 12, 62, r.months, [13, 29, 29, 29]), T.URL + "#stages", T.PAGE.title),
    w(a.costs, top + grid(c.cols, 7, 104, [], [18, 9, 13, 11, 11, 14, 11, 13]) + "<p>Keep “once” and “every year” apart, and leave a price empty if nobody knows it.</p>" + turn(c.buyH) + grid(["Step", "What we have", "Seen by"], c.buy.length, 50, c.buy, [40, 42, 18]) + `<h2>${esc(c.showH)}</h2>` + grid(["Paper", "Have it? Where is it?"], c.show.length, 32, c.show, [52, 48]) + `<p>${esc(c.end)}</p>`, T.URL + "#pay", T.PAGE.title),
    w(x.count, top + `<p>${esc(s.q)}</p>` + grid(s.cols, 14, 52, [], [14, 9, 9, 14, 54]) + turn("Put the hamlets side by side") + grid(s.sums, 4, 40) + `<p>${esc(s.end)}</p><h2>${esc(D.VERIFY.planH)}</h2>${list(D.VERIFY.plan)}<h2>${esc(s.fiveH)}</h2>` + Object.keys(D.SAY.q).map(k => ask(D.SAY.q[k], 46)).join(""), D.URL, D.PAGE.title),
    w(x.leave, top + grid(["Ask", ...s.talk], D.EXIT.asks.length, 80, D.EXIT.asks, [46, 9, 13, 32]) + turn(D.YEAR2.h) + grid(D.YEAR2.cols, D.YEAR2.rows.length, 72, D.YEAR2.rows, [34, 22, 22, 22]) + `<h2>${esc(D.VERIFY.argueH)}</h2>${list(D.VERIFY.argue)}`, D.URL + "#leaving", D.PAGE.title)];
}
function md(site) {
  if (!on()) return "";
  const li = k => { const l = line(k), s = src(k); return `- ${l.text} About: ${l.place}. Limit: ${l.limit} (${s.publisher}, ${s.year}: ${s.url})`; }, S = T.STAGES, R = VW.review(D, D.EX), ex = examples(), K = ex && cases();
  return `## ${T.PAGE.title}\n\n${T.PAGE.lede} ${T.NOTE.status}\n\nPage: ${site}${T.URL}\nSheets: ${Object.values(T.SHEETS).map(s => `${site}/print/${s.slug}/`).join(" · ")}\n\n${ex ? `${T.SOLVE} All made up.\n\n${Object.keys(K).map(id => `### ${K[id].q}\n\n${K[id].see}\n\n${K[id].o.map(([k, l]) => `- ${l}: ${K[id].v[k].now} What waits: ${K[id].v[k].hold} ${K[id].v[k].money}`).join("\n")}`).join("\n\n")}\n\n` : ""}### ${S.h}\n\n${S.list.map((s, i) => `${i + 1}. ${s.t}: ${s.decide} What would stop it: ${s.stops}`).join("\n")}\n\n${T.LIMIT.p.map(p => `- ${p}`).join("\n")}\n\n## ${D.PAGE.title}\n\n${D.PAGE.lede} ${D.PAGE.not}\n\nPage: ${site}${D.URL}\nSheets: ${Object.values(D.SHEETS).map(s => `${site}/print/${s.slug}/`).join(" · ")}\n\n${R.head.join(" ")}\n\n${R.say.map(r => `- ${r[1]}: ${r[2]}`).join("\n")}\n\n### ${D.CLAIM.h}\n\n${D.CLAIM.rows.map(r => `- ${r[0]} ${r[1]}. Needs: ${r[2]}. Can’t show: ${r[3]}.`).join("\n")}\n\n### ${D.MEASURES.h}\n\n${D.MEASURES.rows.map(r => `- ${r[2]} ${r[5]}, out of ${r[6].charAt(0).toLowerCase() + r[6].slice(1)}. Can’t show: ${r[13]}.`).join("\n")}\n\n### ${D.EV.h}\n\n${T.EV.keys.concat(D.EV.keys).filter((k, i, a) => a.indexOf(k) === i && ok(k)).map(li).join("\n")}\n\n${D.LIMIT.p.map(p => `- ${p}`).join("\n")}\n`;
}
module.exports = { on, examples, problems, seen, cases, facts, sums, stopRows, counts, moneyRows, pages, sheets, md, ok, line, tank, planPage, backPage, ID };
if (require.main === module && process.argv.includes("--seen")) { // write what the words were last read against. Run it only after reading them
  const f = path.join(__dirname, "cluster-plan-text.js"), t = fs.readFileSync(f, "utf8"); fs.writeFileSync(f, t.replace(/const SEEN = [\s\S]*?;\nmodule/, () => "const SEEN = " + JSON.stringify(seen()) + ";\nmodule")); console.log("recorded what the four plans say today");
}
