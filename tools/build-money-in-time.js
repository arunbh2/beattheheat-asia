// Common Shade: "Can the money reach the right people in time?" (/when-the-rains-fail/money-in-time/), "Who can act?"
// (/when-the-rains-fail/who-can-act/) and their four sheets; maintainer note: docs/money-in-time.md.
// Words and made-up amounts: money-in-time-text.js, who-can-act-text.js. Sums: when-the-rains-fail/money-in-time/core.js. What a
// choice shows: view.js beside it, used here and in the page. Evidence: research/2026-12/money-in-time/claims.js (and "rain:",
// "work:" and "sp:" lines checked for other pages), shown only while found() confirms their words.
//   on()  the switch, data/site/money-in-time.json   problems()  what is wrong with the words   pages()  build-pages.js
//   sheets()  build-print.js   md()  llms-full.txt
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const T = require("./money-in-time-text.js"), W = require("./who-can-act-text.js"), C = require("../when-the-rains-fail/money-in-time/core.js"), VW = require("../when-the-rains-fail/money-in-time/view.js"), G = require("./source-gate.js"), ND = require("./nav-data.js");
const LIB = { mt: require("../research/2026-12/money-in-time/claims.js"), rain: require("../research/2026-12/rains-fail/claims.js"), work: require("../research/2026-12/will-it-work/claims.js") };
const ID = "money-in-time", esc = VW.esc, strip = u => u.replace(/^\/|\/$/g, "");
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const on = () => ND.on(ID), low = s => s.charAt(0).toLowerCase() + s.slice(1);
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const from = k => { const m = /^(\w+):(.+)$/.exec(k); return m ? [LIB[m[1]], m[2]] : [LIB.mt, k]; }, line = k => { const [M, x] = from(k); return M && M.line(x); };
const src = k => { const [M] = from(k), l = line(k); return M.source(l.src) || G.get(l.src); }, ok = k => { const l = line(k); return !!l && G.found(l.src, l.terms); };
const anchor = k => "ev-" + k.replace(/^\w+:/, "");
const evItem = k => { const l = line(k), s = src(k); return `<li id="${anchor(k)}">${esc(l.text)} <span class="wtr-src">About: ${esc(l.place)}. What it can’t show: ${esc(l.limit)} ${esc(s.kind || "Report")}, ${s.year}${l.at ? `, ${esc(l.at)}` : ""}. ${ext(s.read || s.url, `${s.publisher}, ${s.title}`)}</span></li>`; };
const evs = keys => `<ul class="wtr-evs">${keys.map(evItem).join("")}</ul>`;
const sec = (id, h, inner, lede, cls = "") => `<section id="${id}"${cls ? ` class="${cls}"` : ""} aria-labelledby="${id}-h"><h2 id="${id}-h">${esc(h)}</h2>${lede ? `<p>${esc(lede)}</p>` : ""}${inner}</section>`;
const list = a => `<ul>${a.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`;
const field = (f, x) => f.map(([k, t]) => `<label>${esc(t)} <input name="${k}"${/On$|^from$|^to$/.test(k) ? ' type="date"' : ' type="text" inputmode="decimal" maxlength="14"'} value="${esc(x[k])}"></label>`).join("");
const sel = (name, t, opts, v) => `<label>${esc(t)} <select name="${name}">${opts.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;

const cash = c => { let n = c.open; return c.rows.map(r => { n += r[2]; return [r[0], VW.date(r[1]), r[2] ? C.inr(r[2]) : "No money moves", C.inr(n)]; }); };
function problems() {
  const out = [], B = require("./build-will-it-work.js"), BC = require("../plan/will-it-work-here/core.js"), O = B.options();
  W.CASES.forEach(c => {
    const o = O.find(x => x.id === c.id); if (!o) return out.push(`"${c.id}" isn't a plan in Will it work here?`);
    const v = BC.view(o, o.ex, { second: false }), b = v.because ? v.because.id || v.because : v.state === "split" && v.next.id; if (b !== c.because) out.push(`${c.id}: its made-up example there is stopped by "${b}", and this page says "${c.because}"`);
    ["limit", "moneySay", "change", "second"].forEach(k => { if (!c[k]) out.push(`${c.id} has no "${k}"`); }); if (!c.route.some(r => r[0] === "Ask")) out.push(`${c.id} names no role to ask`); if (c.miss.length < 2) out.push(`${c.id} lists too few open questions`);
    c.route.forEach(r => { if (r[2] && !line(r[2])) out.push(`${c.id}: no evidence line called "${r[2]}"`); }); c.money.forEach(m => { if (m[1] && C.day(m[1]) === null) out.push(`${c.id}: "${m[1]}" isn't a date`); });
  });
  T.EV.keys.concat(W.MIX.keys, W.HELP.keys, W.ROLES.rows.flatMap(r => r[3])).forEach(k => { if (!line(k)) out.push(`no evidence line called "${k}"`); });
  T.F.plans.forEach(p => { const L = VW.ledger(T.F, { plan: p.id, late: 0, milk: 1, crop: 1 }); if (L.why || L.faults.length) out.push(`the ${p.id} plan doesn't add up: ${L.why || L.faults.map(f => f.id + " " + f.why).join(", ")}`); });
  return out;
}

// ---- the family's money ----
function money(v) {
  const P = T.PAGE, X = T.TIME, R = T.PRESS, Y = T.YEAR, U = T.UI, c = { plan: "none", late: 0, milk: 1, crop: 1 }, ex = C.timing(X.ex), ea = C.timing(Object.assign({}, X.ex, { moneyOn: X.early })), n = x => x ? C.inr(x) : X.none, keys = T.EV.keys.filter(k => line(k) && ok(k));
  const tag = id => `<p class="mit-tag" id="${id}">${esc(U.made)}</p>`;
  return `<article class="container br wtr" id="mit">
  <header class="cs-opening"><p class="cs-eyebrow"><a href="/act/">Act</a>${ND.shows("/when-the-rains-fail/") ? ` · <a href="/when-the-rains-fail/">When the rains fail</a>` : ""}</p><h1>${esc(P.title)}</h1><p class="cs-lede">${esc(P.lede)}</p></header>
  <p>${esc(P.not)}</p>
  ${sec("start", P.startH, `<ul class="wtr-steps">${P.start.map(s => `<li><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><p><a href="${s[2]}">${esc(s[3])}</a></p></li>`).join("")}</ul>`)}
  ${sec("one-bill", X.h, `${VW.scroll(X.h, VW.table(X.cols, [[X.rows.short, n(ex.short), n(ea.short)], [X.rows.days, VW.wait(X, ex), VW.wait(X, ea)], [X.rows.close, C.inr(ex.close), C.inr(ea.close)]]))}<p>${esc(X.why)}</p>
    <form class="wtr-js" id="mit-time" autocomplete="off" hidden><p class="wtr-src">${esc(P.priv)}</p><div class="wtr-ctl">${field(X.f, X.ex)}</div><p class="wtr-go"><button type="button" class="wtr-btn" id="mit-early">${esc(X.early1)}</button></p></form>
    <div class="mit-box">${tag("mit-time-tag")}<div id="mit-time-out" aria-live="polite">${VW.timing(X, U, X.ex)}</div></div><p>${esc(X.ways)}</p><p class="wtr-src">${esc(X.swap)}</p>`, X.lede)}
  ${sec("pressure", R.h, `<form class="wtr-js" id="mit-press" autocomplete="off" hidden><div class="wtr-ctl">${field([["from", R.from], ["to", R.to]], R.ex)}</div><h3>${esc(R.less)}</h3><div class="wtr-ctl">${field(["crop", "milk", "wages"].map(k => [k, R.f[k]]), R.ex)}</div><h3>${esc(R.more)}</h3><div class="wtr-ctl">${field(["fodder", "water"].map(k => [k, R.f[k]]), R.ex)}</div><div class="wtr-ctl">${sel("net", R.net, R.netO, R.ex.net)}${sel("same", R.same, R.sameO, R.ex.same)}</div><div class="wtr-ctl">${field([["aid", R.aid]], R.ex)}${sel("aidIs", R.aidIs, R.aidO, R.ex.aidIs)}${field([["aidOn", R.aidOn]], R.ex)}</div></form>
    <div class="mit-box">${tag("mit-press-tag")}<div id="mit-press-out" aria-live="polite">${VW.pressure(R, U, R.ex)}</div></div>
    ${VW.scroll(R.h, VW.table(R.tab, R.tabRows.map(([t, d]) => { const r = C.pressure(Object.assign({}, R.ex, d)); return r.why ? [t, R.held, R.held] : [t, C.inr(r.gross), C.inr(r.left)]; })))}<p>${esc(R.not)}</p>`, R.lede)}
  ${sec("two-seasons", Y.h, `<form class="wtr-js" id="mit-year" autocomplete="off" hidden><div class="wtr-ctl">${sel("plan", Y.plan, T.F.plans.map(p => [p.id, p.t]), c.plan)}${sel("late", Y.late, Y.lateO, 0)}${sel("milk", Y.milk, Y.milkO, 1)}${sel("crop", Y.crop, Y.cropO, 1)}</div></form>
    <div class="mit-box">${tag("mit-year-tag")}<div id="mit-year-out">${VW.year(T.F, Y, c)}</div></div>
    <h3 id="side-by-side">${esc(Y.cmpH)}</h3><p>${esc(Y.cmpLede)}</p><div class="mit-cmp" id="mit-cmp">${VW.compare(T.F, Y, c)}</div><p>${esc(Y.second)}</p><p>${esc(Y.not)}</p>
    <p class="wtr-go wtr-js" hidden><button type="button" class="wtr-btn wtr-btn--go" id="mit-csv">${esc(U.csv)}</button><button type="button" class="wtr-btn" id="mit-print">${esc(U.print)}</button><button type="button" class="wtr-btn" id="mit-reset">${esc(U.reset)}</button></p><p class="wtr-status" id="mit-st" role="status"></p><p><a href="/print/${T.SHEET.slug}/">Print a blank month-by-month page</a></p>`, Y.lede)}
  ${sec("words", T.WORDS.h, `<details class="wtr-fold"><summary>Read the ${T.WORDS.rows.length} words and the sums</summary>${VW.scroll(T.WORDS.h, VW.table(["Word", "What it means", "How it counts"], T.WORDS.rows.map(r => r.slice(1))))}<dl>${T.WORDS.sums.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl><p>${esc(T.WORDS.round)}</p></details>`, T.WORDS.lede)}
  ${sec("limits", T.LIMIT.h, list(T.LIMIT.p))}
  ${keys.length ? sec("evidence", T.EV.h, evs(keys)) : ""}
  <script type="application/json" id="mit-data">${JSON.stringify({ PAGE: { title: P.title, not: P.not }, TIME: X, PRESS: R, F: T.F, YEAR: Y, WORDS: T.WORDS, UI: U }).replace(/</g, "\\u003c")}</script>
</article>${scripts(v, T.URL)}`;
}
const scripts = (v, u) => ["core.js", "view.js"].map(f => `<script src="${T.URL}${f}?v=${v}" defer></script>`).join("") + `<script src="${u}tool.js?v=${v}" defer></script>`;

// ---- who can act ----
const route = (c, S) => { const keep = c.route.filter(r => !r[2] || ok(r[2])), tagOf = r => r[2] ? `<a href="#${anchor(r[2])}">Source and limit</a>` : /couldn’t|treat with care/.test(r[0]) ? esc(S.gap) : esc(S.own); return `<dl class="wca-route">${keep.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])} <span class="wtr-src">${tagOf(r)}</span></dd></div>`).join("")}</dl>${keep.length < c.route.length ? `<p class="wtr-src">${esc(S.held)}</p>` : ""}`; };
const moneyRows = c => c.money.map(m => [m[0], m[1] ? VW.date(m[1]) : "Not known", m[2] === null ? "Not known" : C.inr(m[2]), m[3]]);
function work(c) {
  if (c.store) { const r = C.cover(c.store), by = C.iso(C.day(r.first) - c.store.lead); return `<p><b>${r.days} days with nothing in the store: ${VW.date(r.first)} to ${VW.date(r.last)}.</b> The store holds ${c.store.store} quintals on ${VW.date(c.store.from)} and the animals eat ${c.store.perDay} a day, so it lasts ${r.alone} days. ${r.need} quintals are missing before the order comes.</p><p>Look again by ${VW.date(by)}, while there are still ${c.store.lead} days to act.</p>`; }
  if (c.cash) { const R = cash(c.cash), x = c.cash.rows, out = -x.reduce((s, r) => s + Math.min(0, r[2]), 0), inn = x.reduce((s, r) => s + Math.max(0, r[2]), 0), lowest = R.reduce((a, r) => { const n = C.num(r[3].replace("−₹", "-").replace("₹", "")); return n < a ? n : a; }, 0), share = out / c.cash.share, days = C.day(x[x.length - 1][1]) - C.day(x[0][1]);
    return `${VW.scroll("The food order, day by day", VW.table(["Step", "Date", "Money", "In the box"], R))}<p><b>The order brings ${C.inr(inn - out)} more than it costs, and the box is ${C.inr(-lowest)} short for two months.</b> From the first purchase to the payment is ${days} days. The ${c.cash.hours} hours of work aren’t in these figures, because nobody is paid for them yet.</p><p>One-tenth of the order would need ${C.inr(share)}, which the box can cover. A small try also shows how many hours it takes and whether the buyer pays on time.</p>`; }
  return "";
}
function caseSec(c) { const S = W.SAY; return `<section class="wca-case" id="${c.id}" aria-labelledby="${c.id}-h"><h3 id="${c.id}-h">${esc(c.t)}</h3><p><b>${esc(S.limit)}.</b> ${esc(c.limit)}</p>
    <h4>${esc(S.money)}</h4>${VW.scroll(`${c.t}: ${low(S.money)}`, VW.table(S.cols, moneyRows(c)))}<p>${esc(c.moneySay)}</p>${work(c)}
    <h4>${esc(S.route)}</h4><p>${esc(c.route.find(r => r[0] === "Ask")[1])}</p><details class="wtr-fold"><summary>${esc(S.all)}<span class="visually-hidden">: ${esc(c.t)}</span></summary>${route(c, S)}</details>
    <h4>${esc(S.miss)}</h4>${list(c.miss)}<h4>${esc(S.change)}</h4><p>${esc(c.change)}</p>${c.alt ? `<p>${esc(c.alt)}</p>` : ""}<h4>${esc(S.second)}</h4><p>${esc(c.second)}</p>${ND.shows("/plan/will-it-work-here/") ? `<p><a href="/plan/will-it-work-here/#${c.id}">${esc(S.back)}</a></p>` : ""}</section>`; }
const tests = () => W.REC.tests.map(([t, rows, say]) => { const R = W.REC, r = C.reconcile(R.part, rows.map(x => Object.assign({}, R.row, x))); return { t, say, r }; });
function act(v) {
  const P = W.PAGE, S = W.SAY, R = W.REC, St = W.STAGES, all = LIB.mt.LINES.map(l => l.key).filter(ok), pr = W.ROLES.rows.flatMap(r => r[3]).filter(k => /:/.test(k) && ok(k)), ex = { cost: String(R.part.cost), given: String(R.row.approved), paid: String(R.row.paid) };
  return `<article class="container br wtr" id="wca">
  <header class="cs-opening"><p class="cs-eyebrow"><a href="/act/">Act</a>${ND.shows("/when-the-rains-fail/") ? ` · <a href="/when-the-rains-fail/">When the rains fail</a>` : ""}</p><h1>${esc(P.title)}</h1><p class="cs-lede">${esc(P.lede)}</p></header>
  <p>${esc(P.not)}</p><p>${esc(P.money)} <a href="${T.URL}">${esc(P.moneyL)}</a>.</p>
  ${sec("plans", P.pickH, `<p class="wca-links">${W.CASES.map(c => `<a href="#${c.id}">${esc(c.t)}</a>`).join("")}</p><p class="wtr-src">${esc(S.checked)}</p><p id="wca-fresh" hidden></p>${W.CASES.map(caseSec).join("")}`)}
  ${sec("stages", St.h, VW.scroll(St.h, VW.table(St.cols, St.rows)), St.lede)}
  ${sec("one-cost", R.h, `<form class="wtr-js" id="wca-sum" autocomplete="off" hidden><p class="wtr-src">${esc(T.PAGE.priv.replace("a real family’s figures", "names or account numbers"))}</p><div class="wtr-ctl">${field(R.f, ex)}</div><p class="wtr-go"><button type="button" class="wtr-btn" id="wca-reset">${esc(T.TIME.back)}</button></p></form><div class="mit-box"><p class="mit-tag" id="wca-tag">${esc(T.UI.made)}</p><div id="wca-out" aria-live="polite">${VW.sum(R, ex.cost, ex.given, ex.paid)}</div></div><p>${esc(R.not)}</p><p>${esc(R.loan)}</p>
    <h3 id="look-alike">${esc(R.sameH)}</h3><p>${esc(R.sameLede)}</p>${VW.scroll(R.sameH, VW.table(R.cols, tests().map(x => [x.t, x.say, C.inr(x.r.given), C.inr(x.r.paid)])))}`, R.lede)}
  ${W.MIX.keys.every(ok) ? sec("two-funds", W.MIX.h, `<ul>${W.MIX.keys.map(k => `<li>${esc(line(k).text)} <a href="#${anchor(k)}">Source and limit</a></li>`).join("")}</ul><p>${esc(W.MIX.say)}</p>`, W.MIX.lede) : ""}
  ${sec("roles", W.ROLES.h, VW.scroll(W.ROLES.h, `<table><thead><tr>${W.ROLES.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${W.ROLES.rows.map(([a, b, c, k, to]) => { const good = k.filter(ok); return `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}${good.length ? ` <span class="wtr-src">${good.map((x, i) => `<a href="#${anchor(x)}">Source${good.length > 1 ? " " + (i + 1) : ""}<span class="visually-hidden">: ${esc(a)}</span></a>`).join(" · ")}</span>` : ""}${to ? `<br><a href="${to[0]}">${esc(to[1])}</a>` : ""}</td><td>${esc(c)}</td></tr>`; }).join("")}</tbody></table>`), W.ROLES.lede)}
  ${sec("no-answer", W.HELP.h, list(W.HELP.p) + `<p>${esc(W.HELP.bad)}</p>`)}
  ${sec("take", "Take it to a meeting", `<p class="wca-links">${Object.values(W.SHEETS).map(s => `<a href="/print/${s.slug}/">${esc(s.title)}</a>`).join("")}</p>`, "Three one-page sheets to print and fill in by hand.")}
  ${sec("limits", W.LIMIT.h, list(W.LIMIT.p))}
  ${sec("evidence", W.EV.h, `<details class="wtr-fold" id="wca-ev"><summary>Read the ${all.length + pr.length} findings</summary>${evs(all.concat(pr))}</details>`, W.EV.lede)}
  <script type="application/json" id="wca-data">${JSON.stringify({ rec: { out: R.out, bad: R.bad }, ex, made: T.UI.made, yours: T.UI.yours, again: W.AGAIN, old: S.old }).replace(/</g, "\\u003c")}</script>
</article>${scripts(v, W.URL)}`;
}
function pages({ page: pg, write }) {
  if (!on()) { ND.sweep(); return console.log(`money in time: switched off in data/site/${ID}.json; its two pages and four sheets are not published`); }
  const p = problems(); if (p.length) throw new Error("money in time: " + p.join("; ") + ". Fix tools/money-in-time-text.js or tools/who-can-act-text.js");
  const v = V(), css = ["/a-livable-future/wb-heat.css", "/when-the-rains-fail/guide.css", T.URL + "tool.css"].map(f => `<link rel="stylesheet" href="${f}?v=${v}">`).join("");
  write(strip(T.URL), pg(strip(T.URL), T.PAGE.title, T.PAGE.desc, money(v), css)); write(strip(W.URL), pg(strip(W.URL), W.PAGE.title, W.PAGE.desc, act(v), css));
  const held = LIB.mt.LINES.filter(l => !ok(l.key)).map(l => l.key); console.log(`money in time: 2 pages, ${T.F.plans.length} plans, ${W.CASES.length} cases, ${LIB.mt.LINES.length - held.length} evidence lines${held.length ? `; held: ${held.join(", ")}` : ""}`);
}

// ---- the sheets ----
const grid = (cols, n, h, first = []) => `<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:7.6pt;line-height:1.3"><thead><tr>${cols.map(c => `<th scope="col" style="border:1px solid #888;padding:3px;text-align:left;vertical-align:bottom;hyphens:auto;overflow-wrap:break-word">${esc(c)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr>${cols.map((c, j) => `<td style="border:1px solid #888;height:${h}px;padding:3px">${j ? "" : esc(first[i] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const ask = (q, h) => `<div style="break-inside:avoid;border-top:1px solid #888;padding:4px 0"><b>${esc(q)}</b><div style="height:${h}px"></div></div>`;
function sheets() {
  if (!on()) return [];
  const S = W.SHEETS, M = T.SHEET, w = (s, body, live, kind) => Object.assign({ body, live, kind }, s);
  return [w(M, grid(M.cols, 13, 28) + M.asks.map(q => ask(q, 48)).join(""), T.URL, T.PAGE.title),
    w(S.meet, `<p>Plan: ______________________ Place: ______________ Date: __________</p>` + S.meet.rows.map(([t, q, h]) => ask(`${t}. ${q}`, Math.round(h * 1.75))).join("") + `<p>${esc(S.meet.end)}</p>`, W.URL, W.PAGE.title),
    w(S.reg, grid(S.reg.cols, 11, 58) + `<p>${esc(S.reg.end)}</p>`, W.URL + "#one-cost", W.PAGE.title),
    w(S.note, `<p>Which part of the cost: ______________________ Season: ______________</p><table style="width:100%;border-collapse:collapse">${S.note.sums.map(([a, b]) => `<tr><th scope="row" style="border:1px solid #888;padding:5px;width:16%;text-align:left">${esc(a)}</th><td style="border:1px solid #888;padding:5px">${esc(b)}</td><td style="border:1px solid #888;padding:5px;width:30%">₹</td></tr>`).join("")}</table><p>${esc(S.note.warn)}</p><h2>${esc(S.note.qH)}</h2>${grid(S.note.qCols, 7, 56)}<p>${esc(S.note.end)}</p>`, W.URL + "#one-cost", W.PAGE.title)];
}
function md(site) {
  if (!on()) return "";
  const li = k => { const l = line(k), s = src(k); return `- ${l.text} About: ${l.place}. Limit: ${l.limit} (${s.publisher}, ${s.year}: ${s.url})`; }, X = T.TIME;
  return `## ${T.PAGE.title}\n\n${T.PAGE.lede} ${X.lede} ${X.why} ${T.PAGE.not}\n\nPage: ${site}${T.URL}\nSheet: ${site}/print/${T.SHEET.slug}/\n\n${T.PRESS.not}\n\nWhat the words mean:\n\n${T.WORDS.rows.map(r => `- ${r[1]}: ${r[2]} (${r[3]})`).join("\n")}\n\n${T.WORDS.sums.map(r => `- ${r[0]}: ${r[1]}`).join("\n")}\n\n${T.LIMIT.p.map(p => `- ${p}`).join("\n")}\n\n## ${W.PAGE.title}\n\n${W.PAGE.lede} ${W.PAGE.not}\n\nPage: ${site}${W.URL}\nSheets: ${Object.values(W.SHEETS).map(s => `${site}/print/${s.slug}/`).join(" · ")}\n\n${W.CASES.map(c => `### ${c.t}\n\n${c.limit} ${c.moneySay}\n\n${c.route.filter(r => !r[2] || ok(r[2])).map(r => `- ${r[0]}: ${r[1]}`).join("\n")}\n\n${W.SAY.change}: ${c.change} ${W.SAY.second}: ${c.second}`).join("\n\n")}\n\n### ${W.MIX.h}\n\n${W.MIX.say}\n\n### ${W.EV.h}\n\n${LIB.mt.LINES.map(l => l.key).filter(ok).map(li).join("\n")}\n\n### ${W.LIMIT.h}\n\n${W.LIMIT.p.map(p => `- ${p}`).join("\n")}\n`;
}
module.exports = { on, problems, pages, sheets, md, ok, line, tests, cash, money, act, ID };
