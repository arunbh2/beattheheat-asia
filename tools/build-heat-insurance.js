// Common Shade: the heat insurance hub, inside Paying when heat strikes:
//   /paying-when-heat-strikes/insurance/            start here: what it is, reader paths, lifecycle, cautions
//   /paying-when-heat-strikes/insurance/products/   one record per product version, and a comparison of designs
//   /paying-when-heat-strikes/insurance/method/     scope, evidence levels, research log and gaps
//   /paying-when-heat-strikes/insurance/products.json  the versioned records (the data a future MCP adapter reads)
// plus md(SITE) for llms-full.txt. Records: tools/heat-insurance.js. Words: tools/heat-insurance-text.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = require("./site-origin.js").SITE;
const H = require("./heat-insurance.js"), T = require("./heat-insurance-text.js");
const BASE = "paying-when-heat-strikes/insurance";
const DATA_VERSION = "1.0.0";
const nf = v => v == null || v === "" ? "not found" : v;
const enrolledWords = v => Array.isArray(v) ? v.map(x => typeof x === "object" && x ? `${Number(x.number).toLocaleString("en-GB")} ${x.unit} (${x.year})` : x) : v, yesNo = v => ({ true: "yes", false: "no" })[String(v)] || v;
const amt = v => /^\d{4,}(\.\d+)?$/.test(String(v)) ? Number(v).toLocaleString("en-GB") : nf(v);

module.exports = function buildHeatInsurance({ page, write, esc, hero, V }) {
  const bad = H.validate(); if (bad.length) throw new Error("heat insurance: " + bad.join("; "));
  const m = H.load(), P = m.products;
  const ext = (u, l) => `<a href="${esc(u)}" rel="noopener" target="_blank">${esc(l)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const sub = cur => `<nav class="he-sub" aria-label="Heat insurance">${[["", "Start here"], ["how-it-works/", "How it works"], ["products/", "Products"], ["tools/", "Tools"], ["city-records/", "City records"], ["evidence/", "Organisations, rules and data"], ["method/", "Method and gaps"]].map(([u, l]) => `<a href="/${BASE}/${u}"${u === cur ? ' aria-current="page"' : ""}>${esc(l)}</a>`).join("")}<a href="/paying-when-heat-strikes/">Paying when heat strikes</a></nav>`;
  const count = (k, v) => P.filter(p => p[k] === v).length;
  const shell = (cur, h, lede, inner) => `${hero("Heat insurance", esc(h), esc(lede))}
  <div class="container hx-ins">${sub(cur)}${inner}</div>`;

  // ---- start here
  const start = shell("", T.title, T.lede, `
    <section class="cty-s" id="what"><h2>What heat insurance is</h2><p>${esc(T.what)}</p>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">Before relying on it</p><ul class="he-list">${T.cautions.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div><p><a href="/${BASE}/how-it-works/">How it works, term by term</a> · <a href="/${BASE}/how-it-works/#basis-risk">Basis risk</a> · <a href="/${BASE}/tools/">Try the learning tools</a> · <a href="/${BASE}/city-records/">Trigger levels and basis risk, city by city</a></p></section>
    <section class="cty-s" id="readers"><h2>Start from your question</h2>
      <div class="he-roles">${T.readers.map(r => `<div class="he-role" id="for-${r.id}"><h3>${esc(r.h)}</h3><ul>${r.q.map(q => `<li>${esc(q)}</li>`).join("")}</ul><ul class="hx-links">${r.go.map(([u, l]) => `<li><a href="${esc(u.startsWith("/") || u.startsWith("#") ? u : `/${BASE}/${u}`)}">${esc(l)}</a></li>`).join("")}</ul></div>`).join("")}</div></section>
    <section class="cty-s" id="lifecycle"><h2>From design to money received</h2><p class="he-intro">Every step can delay or block a payment. A payout approved by an insurer is not yet money in a person's hands.</p>
      <ol class="hx-steps">${T.lifecycle.map(s => `<li>${esc(s)}</li>`).join("")}</ol></section>
    ${require("./heat-reports-text.js").hubNote(esc)}
    <section class="cty-s" id="landscape"><h2>What has been documented so far</h2>
      <p>${P.length} product versions: ${count("category", "direct-heat")} direct extreme-heat insurance, ${count("category", "adjacent")} adjacent climate insurance or risk transfer, and ${count("category", "concept")} proposed concepts. By status: ${["active", "pilot", "paused", "ended", "unclear"].map(s => [s, count("status", s)]).filter(([, n]) => n).map(([s, n]) => `${n} ${s}`).join(", ")}.</p>
      <p><a href="/${BASE}/products/">See every product record</a> · <a href="/${BASE}/products/#compare">Compare documented designs</a> · <a href="/${BASE}/evidence/">Organisations, rules, data and evaluations</a> (${m.organisations.length} organisations, ${m.regulation.length} rules, ${m.datasets.length} datasets, ${m.evaluations.length} evaluations checked so far) · <a href="/${BASE}/method/">How this was researched, and the gaps</a></p>
      <p class="sol-caveat">${esc(T.editorial)}</p></section>`);
  write(BASE, page(BASE, `${T.title}: Paying when heat strikes`, T.lede, start));

  // ---- products
  const row = (l, v) => `<div><dt>${esc(l)}</dt><dd>${typeof v === "object" && v && !Array.isArray(v) ? (v.amount ? `${esc(amt(v.amount))} ${esc(v.currency)} (${esc(v.kind)}, ${esc(v.year)}; ${esc(v.scope)})` : esc(JSON.stringify(v))) : esc(nf(Array.isArray(v) ? v.join("; ") || "not found" : v))}</dd></div>`;
  const block = (h, o, labels) => `<details class="hx-list"><summary>${esc(h)}</summary><dl class="hx-roles">${Object.entries(labels).map(([k, l]) => row(l, o[k])).join("")}</dl></details>`;
  const card = p => `<li class="cs-card hx-rec" id="${esc(p.id)}"><h3 class="hx-ph">${esc(p.name)}</h3>
      <p class="hx-meta"><span class="hx-chip">${esc(p.countries.join(", ") || "not found")}</span> <span class="hx-chip">Status: ${esc(p.status)}</span> <span class="hx-chip">${esc(p.evidence_check)}</span></p>
      <p><b>Who it is for:</b> ${esc(p.target_group)}. <b>What it covers:</b> ${esc(p.hazard)}</p>
      <p><b>Partners, as recorded:</b> ${p.partners.length ? p.partners.map(x => `${esc(x.name)} (${esc(x.role)})`).join("; ") : "not found"}</p>
      ${block("The contract", p.contract, { insurer: "Insurer", policyholder: "Policyholder", beneficiary: "Beneficiary", premium_payer: "Who pays the premium", premium: "Premium", sum_insured: "Sum insured or limit", coverage_period: "Coverage period", trigger: "Trigger", threshold: "Threshold and duration", payout_curve: "Payout structure", aggregate_limit: "Limits", exclusions: "Exclusions", notification: "How a claim or notice works" })}
      ${block("The data that settle it", p.data, { dataset: "Dataset", variable: "Variable", resolution: "Geography or resolution", calculation_agent: "Who calculates", verification: "Who verifies", latency: "Publication delay", fallback: "Fallback source" })}
      ${block("How money reaches people", p.delivery, { enrolment: "Enrolment", payment_pathway: "Payment pathway", payment_state: "Did it pay?", observed_payment_time: "Observed payment time", complaints: "Complaints and redress" })}
      ${block("Who pays, and results", Object.assign({}, p.finance, { enrolled: enrolledWords(p.results.enrolled), never_triggered: yesNo(p.results.never_triggered), outcomes: p.results.outcomes, evidence_kind: p.results.evidence_kind }), { subsidy: "Premium support", donor_role: "Funders", risk_capacity: "Risk capacity", renewal_financing: "Renewal and continuity", enrolled: "Enrolled", never_triggered: "Seasons with no payment", outcomes: "Outcomes", evidence_kind: "Kind of evidence" })}
      ${p.results.payouts.length ? `<p class="hx-reading"><b>Payments recorded:</b> ${p.results.payouts.map(x => `${esc(amt(x.amount))} ${esc(nf(x.currency))} (${esc(nf(x.kind))}, ${esc(nf(x.date))}${x.recipients ? `; ${esc(x.recipients)}` : ""})`).join("; ")}. Kept in their own currency and kind; never added together.</p>` : ""}
      ${p.limits.length ? `<p class="hx-reading"><b>Limits and basis risk:</b> ${esc(p.limits.join(" "))}</p>` : ""}
      ${p.contract.redesign && !/^not /.test(p.contract.redesign) ? `<p class="hx-reading"><b>Changed from the earlier version:</b> ${esc(p.contract.redesign)}</p>` : ""}
      ${p.earlier_version || (p.later_versions || []).length ? `<p class="hx-reading"><b>Versions:</b> ${p.earlier_version ? `earlier version <a href="#${esc(p.earlier_version)}">${esc((P.find(x => x.id === p.earlier_version) || {}).name || p.earlier_version)}</a>` : ""}${(p.later_versions || []).map(id => `later version <a href="#${esc(id)}">${esc((P.find(x => x.id === id) || {}).name || id)}</a>`).join("; ")}</p>` : ""}
      ${(p.checked_claims || []).length ? `<details class="hx-list"><summary>Content-checked evidence (${p.checked_claims.length})</summary><ul class="he-list">${p.checked_claims.map(c => `<li>${esc(c.text)}${c.source_ref ? ` <span class="hx-src">(${ext(c.source_ref.url, c.source_ref.label)})</span>` : ""}</li>`).join("")}</ul><p class="sol-caveat">Each line was found in its source by verify-sources.yml (heat insurance research, December 2026 batches). Where two sources differ, both are kept.</p></details>` : ""}
      <p class="hx-src">Sources: ${p.sources.length ? p.sources.map(s => ext(s.url, s.label)).join("; ") : "see the claims"}${p.aliases.length ? ` · Also recorded in the research as ${esc(p.aliases.join(", "))}` : ""}</p></li>`;
  const direct = P.filter(p => p.category === "direct-heat");
  const cols = [["Product", p => p.name], ["Where", p => p.countries.join(", ")], ["Status", p => p.status], ["For", p => p.target_group], ["Trigger", p => p.contract.trigger], ["Threshold", p => p.contract.threshold], ["Coverage period", p => p.contract.coverage_period], ["Premium paid by", p => p.contract.premium_payer], ["Data", p => p.data.dataset], ["Did it pay?", p => p.delivery.payment_state], ["Complaints", p => p.delivery.complaints]];
  const products = shell("products/", T.products.title, T.products.lede, `
    <section class="cty-s"><p class="he-intro">${esc(T.products.note)}</p></section>
    <section class="cty-s" id="compare"><h2>${esc(T.products.compare)}</h2><p class="he-intro">${esc(T.products.compareNote)}</p>
      <div class="fo-tablewrap" role="region" aria-label="${esc(T.products.compare)}" tabindex="0"><table class="fo-table"><thead><tr>${cols.map(([h]) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${direct.map(p => `<tr><th scope="row"><a href="#${esc(p.id)}">${esc(p.name)}</a></th>${cols.slice(1).map(([, f]) => `<td>${esc(nf(f(p)))}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>
    ${Object.entries(T.products.groups).map(([k, h]) => { const L = P.filter(p => p.category === k); return L.length ? `<section class="cty-s" id="${k}"><h2>${esc(h)} <span class="he-n">${L.length}</span></h2><ul class="hx-recs">${L.map(card).join("")}</ul></section>` : ""; }).join("")}
    <p class="sol-caveat">${esc(T.editorial)} <a href="/${BASE}/products.json">Download the records (JSON, version ${DATA_VERSION})</a></p>`);
  write(`${BASE}/products`, page(`${BASE}/products`, `${T.products.title}: Heat insurance`, T.products.lede, products));

  // ---- method
  const method = shell("method/", T.method.title, T.method.lede, `
    <section class="cty-s"><h2>Scope</h2><p>${esc(T.method.scope)}</p></section>
    <section class="cty-s"><h2>Evidence levels</h2><dl class="hx-roles">${T.method.levels.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>
    <section class="cty-s"><h2>Where the records come from</h2><ul class="he-list"><li>The risk-finance research behind <a href="/paying-when-heat-strikes/">Paying when heat strikes</a>: research/2026-10/riskfin (October 2026), with its source register, unverified leads and exclusions.</li><li>Later research waves: research/2026-12/heat-insurance, each with its search log, inclusion decisions, conflicting claims and unreachable sources; claims publish only once verify-sources.yml finds every term.</li><li>The audit of earlier wording and the corrections made: research/2026-11/heat-insurance/AUDIT.md.</li></ul></section>
    <section class="cty-s"><h2>Gaps</h2><ul class="he-list">${T.method.gaps.map(g => `<li>${esc(g)}</li>`).join("")}</ul></section>
    <p class="sol-caveat">${esc(T.editorial)}</p>`);
  write(`${BASE}/method`, page(`${BASE}/method`, `${T.method.title}: Heat insurance`, T.method.lede, method));

  // ---- how it works (explainers and guides)
  const E = T.explain;
  const tbl = (o, id) => `<div class="fo-tablewrap" role="region" aria-label="${esc(o.h)}" tabindex="0"><table class="fo-table" id="${id}-table"><thead><tr>${o.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${o.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const dl = items => `<dl class="hx-roles">${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const ul = items => `<ul class="he-list">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const toc = [["compare", E.compare.h], ["roles", E.roles.h], ["terms", E.terms.h], ["basis-risk", E.basis.h], ["data", E.data.h], ["pricing", E.pricing.h], ["funders", E.funders.h], ["equity", E.equity.h], ["outcomes", E.outcomes.h]];
  const explain = shell("how-it-works/", E.title, E.lede, `
    <nav class="cty-s" aria-label="On this page"><ul class="hx-links">${toc.map(([id, h]) => `<li><a href="#${id}">${esc(h)}</a></li>`).join("")}</ul></nav>
    <section class="cty-s" id="compare"><h2>${esc(E.compare.h)}</h2>${tbl(E.compare, "compare")}</section>
    <section class="cty-s" id="roles"><h2>${esc(E.roles.h)}</h2>${dl(E.roles.items)}</section>
    <section class="cty-s" id="terms"><h2>${esc(E.terms.h)}</h2>${dl(E.terms.items)}
      <div class="cs-note cs-note--example"><p class="cs-note__label">${esc(E.example.h)}</p><p>${esc(E.example.text)}</p><p class="sol-caveat">${esc(E.teaching)} <a href="/${BASE}/tools/#trigger">Try the rules in the trigger explorer</a></p></div></section>
    <section class="cty-s" id="basis-risk"><h2>${esc(E.basis.h)}</h2><p>${esc(E.basis.lede)}</p>${dl(E.basis.kinds)}
      <h3>What can reduce it</h3>${ul(E.basis.responses)}<p><a href="/${BASE}/tools/#basis">See basis risk in a teaching example</a></p></section>
    <section class="cty-s" id="data"><h2>${esc(E.data.h)}</h2><p>${esc(E.data.lede)}</p>${ul(E.data.items)}
      <div class="cs-note cs-note--watch"><p class="cs-note__label">Easy to confuse</p>${ul(E.data.cautions)}</div></section>
    <section class="cty-s" id="pricing"><h2>${esc(E.pricing.h)}</h2><p>${esc(E.pricing.lede)}</p><h3>Why prices can rise</h3>${ul(E.pricing.risks)}<p class="sol-caveat">${esc(E.pricing.note)}</p></section>
    <section class="cty-s" id="funders"><h2>${esc(E.funders.h)}</h2>${tbl(E.funders, "funders")}<p>${esc(E.funders.after)}</p><p><a href="/${BASE}/tools/#financing">Compare financing routes</a></p></section>
    <section class="cty-s" id="equity"><h2>${esc(E.equity.h)}</h2>${ul(E.equity.items)}<div class="cs-note cs-note--limit"><p class="cs-note__label">A limit</p><p>${esc(E.equity.note)}</p></div></section>
    <section class="cty-s" id="outcomes"><h2>${esc(E.outcomes.h)}</h2><ol class="hx-steps">${E.outcomes.ladder.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p>${esc(E.outcomes.note)}</p></section>
    <p class="sol-caveat">${esc(T.editorial)}</p>`);
  write(`${BASE}/how-it-works`, page(`${BASE}/how-it-works`, `${E.title}: Heat insurance`, E.lede, explain));

  // ---- tools (heat-insurance/tools.js on heat-insurance/insurance-core.js; synthetic data, nothing leaves the browser)
  const TT = T.tools, num = (n, l, v, extra = "") => `<label class="hx-f"><span>${esc(l)}</span><input name="${n}" type="number" inputmode="decimal" value="${v}"${extra}></label>`;
  const sel = (n, l, opts) => `<label class="hx-f"><span>${esc(l)}</span><select name="${n}">${opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("")}</select></label>`;
  const txt = (n, l, hint) => `<label class="hx-f hx-f--wide"><span>${esc(l)}</span><input name="${n}" type="text" placeholder="${esc(hint)}"></label>`;
  const syn = `<p class="cs-note__label hx-syn">${esc(TT.synthetic)}</p>`;
  const tools = shell("tools/", TT.title, TT.lede, `
    <section class="cty-s cs-card" id="trigger" data-tool="trigger"><h2>Trigger and payout explorer</h2><p>Change the rules and watch which days pay. The 60-day series is invented.</p>${syn}
      <div class="hx-form">${num("threshold", "Trigger (°C)", 42, ' step="0.5"')}${sel("comparison", "Counts when the day is", [[">=", "at or above the trigger"], [">", "above the trigger"]])}${num("min_days", "Consecutive days needed", 3, ' min="1" step="1"')}${num("payout_per_event", "Payment per event", 500, ' min="0"')}${num("payout_per_extra_day", "Extra per added day", 100, ' min="0"')}${num("aggregate_cap", "Season limit", 1000, ' min="0"')}${sel("missing", "A missing day", [["break", "ends a run"], ["skip", "is skipped"]])}</div>
      <div class="hx-chart" data-chart="trigger" aria-hidden="true"></div><div class="hx-out" data-out="trigger" aria-live="polite"><noscript>The explorer needs JavaScript; the rules are explained on <a href="/${BASE}/how-it-works/#terms">How it works</a>.</noscript></div></section>
    <section class="cty-s cs-card" id="basis" data-tool="basis"><h2>Basis risk, in a teaching example</h2><p>The same invented season, with invented daily income losses beside it. Move the trigger and see losses fall outside the days that pay.</p>${syn}
      <div class="hx-form">${num("threshold", "Trigger (°C)", 42, ' step="0.5"')}${num("min_days", "Consecutive days needed", 3, ' min="1" step="1"')}</div>
      <div class="hx-out" data-out="basis" aria-live="polite"></div></section>
    <section class="cty-s cs-card" id="financing" data-tool="financing"><h2>Financing routes side by side</h2><p>Common Shade's comparison of routes. Combinations are common; none is recommended for a specific case.</p>
      <div class="fo-tablewrap" role="region" aria-label="Financing routes" tabindex="0" data-out="financing"></div></section>
    <section class="cty-s cs-card" id="compare" data-tool="compare"><h2>Compare documented products</h2><p>Pick two or more records. Values are as recorded; "not found" means the sources read do not show it.</p>
      <fieldset class="hx-picks" data-picks><legend>Products (direct extreme-heat insurance)</legend></fieldset>
      <div class="hx-out" data-out="compare" aria-live="polite"></div></section>
    <section class="cty-s cs-card" id="concept" data-tool="concept"><h2>Concept brief builder</h2><div class="cs-note cs-note--limit"><p class="cs-note__label">What this is</p><p>${esc(TT.concept)}</p></div>
      <p>Your answers stay in this browser. Leave a field blank and the brief marks it as still to be decided.</p>
      <div class="hx-form">${txt("beneficiaries", "Who the cover is for", "e.g. home-based garment workers in one district")}${txt("geography", "Country and place", "")}${txt("loss", "The loss or disruption addressed", "e.g. days of lost earnings")}${txt("timing", "When money is needed", "e.g. during the heatwave, not after")}${txt("premium_payer", "Who would pay the premium", "")}${txt("loss_data", "Loss or exposure data available", "")}${txt("index", "Candidate index", "")}${txt("index_reason", "Why that index may fit", "")}${txt("dataset", "Dataset that would settle it", "")}${txt("distribution", "How money would reach people", "")}${txt("complaints", "How people could complain", "")}${txt("existing_protection", "Protection already in place", "")}</div>
      <p class="hx-actions"><button type="button" class="hx-btn" data-build>Build the brief</button> <button type="button" class="hx-btn" data-download>Download as text</button> <button type="button" class="hx-btn" data-print>Print</button> <button type="button" class="hx-btn" data-clear>Clear</button></p>
      <div class="hx-out" data-out="concept" aria-live="polite"></div></section>
    <p class="sol-caveat">These are learning tools: educational, not validated against observed losses. The same functions are documented for agents in docs/mcp/heat-insurance-tools.md (no live service). ${esc(T.editorial)}</p>`);
  write(`${BASE}/tools`, page(`${BASE}/tools`, `${TT.title}: Heat insurance`, TT.lede, tools, `<script>window.HXINSDATA=${JSON.stringify(direct.map(p => ({ id: p.id, name: p.name })))};</script><script src="/heat-insurance/insurance-core.js?v=${V}" defer></script><script src="/heat-insurance/tools.js?v=${V}" defer></script>`));

  // ---- city records: historical trigger levels and station-versus-grid basis risk (tools/trigger-records.js)
  const TR = require("./trigger-records.js"), CR = TR.load(), TRT = TR.T;
  const c1 = v => v == null ? "needs a longer record" : `${v.toFixed(1)} °C`;
  const passed = L => L.in5 == null ? "-" : `${L.recent.passed} of ${L.recent.valid}${L.recent.years.length ? ` <span class="hx-src">(${L.recent.years.join(", ")})</span>` : ""}`;
  const crow = c => { const g = c.grid.levels, st = c.station, sl = st && st.levels, b = c.basis;
    return `<tr data-country="${esc(c.country)}" id="${esc(c.id)}"><th scope="row"><a href="/cities/${esc(c.id)}/">${esc(c.name)}</a><br><span class="hx-src">${esc(c.country)}</span></th>
      <td data-label="Grid: 1 in 2 / 5 / 10 years">${c1(g.in2)} · ${c1(g.in5)} · ${c1(g.in10)}</td><td data-label="Grid: recent years passing 1 in 5">${passed(g)}</td>
      <td data-label="Station">${st ? `${esc(st.name)}<br><span class="hx-src">${esc(st.km)} km from the centre; ${esc(st.valid_years)} of ${esc(st.of)} years complete (${esc(st.completeness_pct)}%)</span>` : "None passed the rules"}</td>
      <td data-label="Station: 1 in 2 / 5 / 10 years">${sl ? `${c1(sl.in2)} · ${c1(sl.in5)} · ${c1(sl.in10)}` : st ? `Not used: step change around ${esc(st.daytime_break)}` : "-"}</td><td data-label="Station: recent years passing 1 in 5">${sl ? passed(sl) : "-"}</td>
      <td data-label="Station minus grid">${b ? `${b.mean_diff_c > 0 ? "+" : ""}${b.mean_diff_c.toFixed(1)} °C on average; 95% of years within ${b.p95_abs_diff_c.toFixed(1)} °C <span class="hx-src">(${b.pairs} years)</span>` : "-"}</td>
      <td data-label="Agreement on 1-in-5 years">${b ? `Both in ${b.agree.both} of ${b.agree.either} years <span class="hx-src">(station only ${b.agree.station_only}, grid only ${b.agree.grid_only})</span>` : "-"}</td></tr>`; };
  const ctys = [...new Set(CR.map(c => c.country))];
  const records = shell("city-records/", TRT.title, TRT.lede, `
    <div class="cs-note cs-note--limit"><p class="cs-note__label">Not pricing or advice</p><p>${esc(TRT.disclaimer)}</p></div>
    <section class="cty-s" id="what"><h2>What this shows</h2>${TRT.what.map(p => `<p>${esc(p)}</p>`).join("")}
      <dl class="hx-roles">${TRT.terms.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <p><a href="/${BASE}/how-it-works/#basis-risk">Basis risk, explained</a> · <a href="/${BASE}/tools/">Try the trigger and basis-risk tools on example data</a></p></section>
    <section class="cty-s" id="cities"><h2>The cities</h2>
      <p class="hx-actions"><label for="cr-country">Country</label> <select id="cr-country" data-cr-filter><option value="">All countries</option>${ctys.map(c => `<option>${esc(c)}</option>`).join("")}</select> <span data-cr-count aria-live="polite">${CR.length} cities shown</span></p>
      <div class="fo-tablewrap" role="region" aria-label="Trigger levels and basis risk by city" tabindex="0"><table class="fo-table"><caption>Hottest day of the year: levels from 1991 to 2020, recent years from 2021 to 2025</caption>
        <thead><tr><th scope="col">City</th><th scope="col">Grid: 1 in 2 / 5 / 10 years</th><th scope="col">Grid: recent years passing 1 in 5</th><th scope="col">Station</th><th scope="col">Station: 1 in 2 / 5 / 10 years</th><th scope="col">Station: recent years passing 1 in 5</th><th scope="col">Station minus grid</th><th scope="col">Agreement on 1-in-5 years</th></tr></thead>
        <tbody>${CR.map(crow).join("")}</tbody></table></div>
      <p><a href="/${BASE}/city-records.csv" download>Download CSV</a> · <a href="/${BASE}/city-records.json" download>Download JSON</a></p></section>
    <section class="cty-s" id="limits"><h2>Limits</h2><ul class="he-list">${TRT.limits.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <section class="cty-s" id="sources"><h2>Sources and method</h2><p>${esc(TRT.sources)}</p><p>Levels use Weibull plotting positions on the yearly hottest days, interpolated between ranks; a level needs at least ${TR.MIN_YEARS[2]}, ${TR.MIN_YEARS[5]} and ${TR.MIN_YEARS[10]} valid years for one in 2, 5 and 10 years. The gap's 95th percentile is a nearest-rank percentile over the years both records have. ${esc(TRT.licence)}</p></section>`);
  write(`${BASE}/city-records`, page(`${BASE}/city-records`, `${TRT.title}: Heat insurance`, TRT.lede, records, `<script src="/heat-insurance/city-records.js?v=${V}" defer></script>`));
  fs.writeFileSync(path.join(ROOT, BASE, "city-records.csv"), TR.csv(CR));
  fs.writeFileSync(path.join(ROOT, BASE, "city-records.json"), JSON.stringify({ _meta: { dataset: "Common Shade trigger levels and basis risk by city", licence: "CC BY 4.0", sources: TRT.sources, disclaimer: TRT.disclaimer, limits: TRT.limits, baseline: TR.BASE, recent: TR.RECENT, min_years: TR.MIN_YEARS }, data: CR }, null, 1) + "\n");

  // ---- organisations, rules, datasets and evaluations (content-checked wave records only)
  const claimsOf = o => (o.claims || []).map(c => { const g = require("./source-gate.js").get(c.source); return `<li>${esc(c.text)}${g ? ` <span class="hx-src">(${ext(g.url, [g.title, g.publisher, g.year].filter(Boolean).join(", "))})</span>` : ""}</li>`; }).join("");
  const kv = (o, labels) => `<dl class="hx-roles">${Object.entries(labels).map(([k, l]) => row(l, o[k])).join("")}</dl>`;
  const none = what => `<p class="he-intro">No ${what} has passed the source check yet. Records waiting for the check are not shown.</p>`;
  const sec = (id, h, lede, L, f) => `<section class="cty-s" id="${id}"><h2>${esc(h)} <span class="he-n">${L.length}</span></h2><p class="he-intro">${esc(lede)}</p>${L.length ? `<ul class="hx-recs">${L.map(f).join("")}</ul>` : none(h.toLowerCase())}</section>`;
  const evid = shell("evidence/", "Organisations, rules, data and evaluations", "Who builds, sells, funds and studies heat insurance in the records; the rules that govern it where they were found; the datasets a contract could settle on; and the independent evaluations read. Every line here was found in its source by the content check.", `
    ${sec("organisations", "Organisations", "Named only for the part a source describes. Being named in a programme does not imply any other role.", m.organisations, o => `<li class="cs-card hx-rec" id="${esc(o.id)}"><h3 class="hx-ph">${esc(o.name)}</h3><p class="hx-meta"><span class="hx-chip">${esc(String(o.kind || "not found").replace(/-/g, " "))}</span> <span class="hx-chip">${esc([].concat(o.countries || []).join(", ") || "not found")}</span></p><ul class="he-list">${claimsOf(o)}</ul></li>`)}
    ${sec("regulation", "Rules and regulators", "What a source shows a regulator did, and what it does not: a committee, a sandbox or a filing is not market-wide approval.", m.regulation, r => `<li class="cs-card hx-rec" id="${esc(r.id)}"><h3 class="hx-ph">${esc(r.regulator)}: ${esc(r.instrument)}</h3><p class="hx-meta"><span class="hx-chip">${esc(r.jurisdiction)}</span> <span class="hx-chip">${esc(r.date || "date not found")}</span></p><p>${esc(r.summary)}</p><p class="hx-reading"><b>What it is:</b> ${esc(r.scope)}</p><ul class="he-list">${claimsOf(r)}</ul></li>`)}
    ${sec("datasets", "Datasets", "Whether a dataset is fit to settle a contract depends on more than availability; \"not found\" means the sources read do not say.", m.datasets, d => `<li class="cs-card hx-rec" id="${esc(d.id)}"><h3 class="hx-ph">${esc(d.name)}</h3>${kv(d, { variable: "Variable", basis: "Basis", spatial_resolution: "Spatial resolution", temporal_resolution: "Time resolution", coverage_start: "History from", latency: "Publication delay", revisions: "Revisions", licence: "Licence", contract_use: "Documented contract use" })}<ul class="he-list">${claimsOf(d)}</ul></li>`)}
    ${sec("evaluations", "Evaluations", "Independent studies read so far. None found yet evaluates a heat product in the region; these speak to demand, gender and basis risk in other index insurance.", m.evaluations, e => `<li class="cs-card hx-rec" id="${esc(e.id)}"><h3 class="hx-ph">${esc(e.subject)}</h3>${kv(e, { design: "Design", comparator: "Comparison", outcomes: "Outcomes measured", findings: "Findings", independence: "Independence", limits: "Limits" })}<ul class="he-list">${claimsOf(e)}</ul></li>`)}
    <p class="sol-caveat">${m.held.length ? `${m.held.length} product record${m.held.length === 1 ? " is" : "s are"} waiting for the source check and not shown. ` : ""}${esc(T.editorial)}</p>`);
  write(`${BASE}/evidence`, page(`${BASE}/evidence`, "Organisations, rules, data and evaluations: Heat insurance", "Who builds, sells, funds and studies heat insurance, the rules found, candidate datasets and independent evaluations, each line content-checked.", evid));

  // ---- versioned data
  fs.writeFileSync(path.join(ROOT, BASE, "products.json"), JSON.stringify({ dataset: "Common Shade heat insurance products", version: DATA_VERSION, generated: new Date().toISOString().slice(0, 10),
    rules: ["A missing value is 'not found', never zero.", "Money stays in its own currency and kind; nothing is added up or converted.", "A payout is contract performance, not evidence of welfare.", "Provider-reported and independent evidence are kept apart.", "Nothing here is an offer, quote or recommendation."],
    categories: H.CATEGORY, products: P, organisations: m.organisations, regulation: m.regulation, datasets: m.datasets, evaluations: m.evaluations }, null, 1) + "\n");
  console.log(`heat insurance: ${P.length} product versions (${direct.length} direct heat), ${m.held.length} held back`);
};

const TR_MD = S => require("./trigger-records.js").md(S);
module.exports.md = function md() {
  const P = H.load().products;
  return [`## ${T.title}`, "", T.lede, "", `${SITE}/${BASE}/ · products ${SITE}/${BASE}/products/ · data ${SITE}/${BASE}/products.json`, "", T.what, "", ...T.cautions.map(c => `- ${c}`), "",
    `### ${T.explain.title}`, "", `${SITE}/${BASE}/how-it-works/`, "", T.explain.basis.lede, "", ...T.explain.basis.kinds.map(([k, v]) => `- ${k}: ${v}`), "", T.explain.pricing.lede, "", T.explain.outcomes.note, "", T.explain.equity.note, "",
    `### ${T.tools.title}`, "", `${SITE}/${BASE}/tools/`, "", `${T.tools.lede} ${T.tools.synthetic} ${T.tools.concept}`, "",
    TR_MD(SITE), "### Documented direct heat products", "",
    ...P.filter(p => p.category === "direct-heat").map(p => `- ${p.name} (${p.countries.join(", ")}; status: ${p.status}). For: ${p.target_group}. Trigger: ${p.contract.trigger}; threshold: ${p.contract.threshold}. Premium paid by: ${p.contract.premium_payer}. Did it pay: ${p.delivery.payment_state}. ${SITE}/${BASE}/products/#${p.id}`), ""].join("\n");
};
module.exports.DATA_VERSION = DATA_VERSION;
