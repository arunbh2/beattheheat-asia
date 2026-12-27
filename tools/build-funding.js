// Common Shade: funding, opportunities and careers. Called by tools/build-economy.js with its page template:
//   - landscape(): the "Funding landscape" and "What needs funding?" sections at the top of /heat-economy/money/
//   - pages(): the hand-overs at /heat-economy/money/opportunities/ and /heat-economy/money/careers/ (both lists now live
//     in Heat Opportunities, /opportunities/, built by tools/build-opportunities.js), and the CSV downloads
//   - the CSV downloads in /heat-economy/data/, and llms() for llms-full.txt
//   - forTopic(): short "Funding and opportunities" lines for other pages (at most three records each)
// Records come from data/funding/ through tools/funding-model.js; only records whose core facts passed the source check
// are shown.
"use strict";
const fs = require("fs"), path = require("path");
const M = require("./funding-model.js"), T = require("./funding-text.js");
const MOVED = require("./moved.js");
const ROOT = M.ROOT, SITE = require("./site-origin.js").SITE;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ext = (u, l) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l || u)}<span class="visually-hidden"> (opens in a new tab)</span></a>` : "";
const today = () => new Date().toISOString().slice(0, 10);
const cname = code => (M.load().C.COUNTRIES.find(([c]) => c === code) || [, code === "ASIA" ? "Asia" : code === "GLOBAL" ? "Global" : code === "ANY" ? "Any country" : code])[1];
const factText = f => f ? (f.confirmed === false ? `${f.text || ""} (not confirmed by the source check)` : f.text || "") : "";
const CATEGORY = { philanthropy: "Foundations and philanthropy", research: "Climate and health research funders", bilateral: "Bilateral programmes", multilateral: "Multilateral funds and development banks", adaptation: "Adaptation and resilience funds", lla: "Locally led and community grants", humanitarian: "Humanitarian and anticipatory finance", urban: "Urban resilience and municipal support", civil: "Civil society, rights and inclusion", cooling: "Sustainable cooling and energy", nature: "Nature, water and greening", innovation: "Innovation challenges and accelerators" };

// fields the pages and the export read, worked out once
function prep(r, kind) {
  const m = M.load(), C = m.C, org = m.byId[r.org] || {}, prog = m.byId[r.programme] || {};
  const amount = r.amount ? C.amountText(r.amount) + (r.amount.confirmed === false ? " (not confirmed)" : "") : "Not published";
  const E = r.eligibility || {}, G = r.geography || {};
  const base = { id: r.id, title: r.title, kind, type: r.type, instrument: r.instrument, topics: r.topics || [], activities: r.activities || [], access: r.access || [],
    relevance: (r.relevance || {}).label || "", relevance_why: (r.relevance || {}).why || "", stated_status: r.stated_status, rolling: !!r.rolling, withdrawn: !!r.withdrawn,
    opens: r.opens ? { date: r.opens.date } : null, deadlines: (r.deadlines || []).map(d => ({ stage: d.stage, date: d.date, time: d.time, tz: d.tz, wording: d.wording, confirmed: d.confirmed })),
    deadline_history: r.deadline_history || [], conflict: r.conflict || "", check: { checked: r.check.checked, ok: r.check.ok, confirmed: r.check.confirmed },
    official_url: r.official_url || "", application_url: r.application_url || "", asia: !!r.asia };
  if (kind === "careers") return Object.assign(base, { employer_name: org.name || r.employer || "", reference: r.reference || "", role: r.role, discipline: r.discipline || "", seniority: r.seniority || "", contribution: r.contribution || "",
    location_text: factText(r.location), countries: r.countries || [], remote: !!r.remote, remote_countries: r.remote_countries || [], remote_text: r.remote_text || "Not stated", contract_text: factText(r.contract) || "Not stated",
    pay: r.pay || "not-stated", salary_published: !!(r.salary && r.salary.text), salary_text: factText(r.salary) || "Not published", relevance: r.relevance_strength || "direct",
    search: [r.title, org.name, r.discipline, factText(r.location), r.relevance_why].join(" ") });
  return Object.assign(base, { org_name: org.name || r.employer || "", programme_name: prog.name || "", round: r.round || "", reference: r.reference || "", purpose_text: factText(r.purpose),
    eligibility: { applicants: E.applicants || [], lead_countries: E.lead_countries || [], requires: E.requires || [] }, geography: { countries: G.countries || [] },
    eligibility_text: factText(E) || "Not published", lead_text: E.lead_text || "", geography_text: factText(G) || "Not published", partnership_text: factText(r.partnership),
    amount: r.amount ? { min: r.amount.min, max: r.amount.max, currency: r.amount.currency, basis: r.amount.basis } : null, amount_text: amount, duration_text: factText(r.duration),
    access_text: (r.access || []).map(a => C.ACCESS_LABEL[a] || a).join("; ") || "Not stated", instrument_text: C.INSTRUMENT[r.instrument] || r.instrument || "",
    search: [r.title, org.name, prog.name, factText(r.purpose), factText(E), factText(G), r.relevance && r.relevance.why].join(" ") });
}

// ---- shared pieces ----
const chip = (cls, text, attr = "") => `<span class="fo-chip fo-chip--${cls}"${attr}>${esc(text)}</span>`;
const sourcesBlock = r => `<p class="fo-src"><b>${esc(T.CHECKED)}:</b> ${r.check.checked ? esc(M.load().C.deadlineText ? new Date(r.check.checked + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : r.check.checked) : "not yet"} · ${r.sources.filter(s => s.url).map(s => ext(s.url, s.label)).join(" · ")}</p>`;

// Signals records linked to a programme, each with the furthest step its own evidence shows: an announcement is not a call,
// an award or money disbursed
const sig = p => { const ids = ((p.links || {}).signals || []); if (!ids.length) return "";
  const SC = require("./signals-context.js"), D = require("./signals-text.js").load(), rows = ids.map(id => D.signals.find(s => s.id === id)).filter(Boolean);
  return rows.length ? `<div class="sol-f"><h4>On Signals</h4><ul class="sol-ul">${rows.map(s => `<li><a href="/signals/#${esc(s.id)}">${esc(s.title)}</a> <span class="fo-sub">${esc(SC.standing(s))}</span></li>`).join("")}</ul></div>` : ""; };
// ---- the landscape, at the top of /heat-economy/money/ ----
// a short status for a programme's linked rounds: never "closed" for the programme because one round closed
function roundState(opps) {
  const C = require("../heat-economy/funding-core.js"), now = today();
  if (!opps.length) return "No linked round in this collection";
  const st = opps.map(o => C.applicationStatus(o, now));
  const live = st.find(x => ["open", "closing", "rolling"].includes(x.status)), up = st.find(x => x.status === "upcoming");
  if (live) return `Round: ${live.label}`;
  if (up) return `Round: ${up.label}`;
  return "Linked round closed; programme continues";
}
function landscape() {
  const m = M.load(), C = m.C, P = m.PROG.slice().sort((a, b) => (CATEGORY[a.category] || "").localeCompare(CATEGORY[b.category] || "") || a.name.localeCompare(b.name));
  const oppsOf = id => m.OPP.filter(o => o.programme === id);
  const card = p => {
    const org = m.byId[p.org] || {}, opps = oppsOf(p.id), next = C.nextStep(p, today()), rel = (p.relevance || {});
    const past = (p.past_support || []).map(x => `<li>${esc(x.text)}${x.link ? ` <a href="${esc(x.link)}">${esc(x.link_label || "Record")}</a>` : ""}</li>`).join("");
    const NOT = require("./gap-words.js").NOT_DOC;
    return `<details class="sol he-card fo-prog" id="fund-${esc(p.id)}" data-q="${esc([p.name, org.name, factText(p.remit), rel.why].join(" ").toLowerCase())}" data-access="${esc((p.access || []).join(" "))}" data-rel="${esc(rel.label || "")}" data-cat="${esc(p.category || "")}" data-inst="${esc((p.instruments || []).join(" "))}">
      <summary><span class="sol-h">${esc(p.name)}</span><span class="sol-tags">${chip("rel", C.RELEVANCE[rel.label] || "")}${(p.access || []).slice(0, 2).map(a => chip("access", C.ACCESS_LABEL[a] || a)).join("")}${p.operational && p.operational !== "operational" ? chip("op", p.operational === "announced" ? "Announced, not yet operational" : "Closed") : ""}${chip("round", roundState(opps))}</span><span class="sol-sum">${esc(org.name || "")}${p.donors && p.donors.length ? `, with ${esc(p.donors.map(d => (m.byId[d] || {}).name || d).join(", "))}` : ""}</span></summary>
      <div class="sol-body">
        <div class="sol-f"><h4>What it supports</h4><p>${esc(factText(p.remit))}</p></div>${(p.activities || []).length ? `
        <div class="sol-f"><h4>What it could support</h4><p>${esc(p.activities.map(a => (C.ACTIVITIES.find(([k]) => k === a) || [, a])[1]).join(", "))}</p></div>` : ""}
        <div class="sol-f"><h4>How it connects to heat</h4><p><span class="fo-reading">Common Shade's reading.</span> ${esc(rel.why || "")}</p></div>
        <div class="sol-f"><h4>Who can receive money</h4><p>${esc(factText(p.recipients) || NOT)}</p></div>${p.geography ? `
        <div class="sol-f"><h4>Where</h4><p>${esc(factText(p.geography))}</p></div>` : ""}
        <div class="sol-f"><h4>How to approach it</h4><p>${esc((p.access || []).map(a => C.ACCESS_LABEL[a] || a).join("; "))}. ${esc(factText(p.access_note))}</p></div>
        <div class="sol-f"><h4>Restrictions</h4><p>${esc(p.limits_note ? factText(p.limits_note) : NOT)}</p></div>
        <div class="sol-f"><h4>Kind of money</h4><p>${esc((p.instruments || []).map(i => C.INSTRUMENT[i] || i).join(", ") || NOT)}</p></div>
        <div class="sol-f"><h4>Linked rounds in this collection</h4>${opps.length ? `<ul class="sol-ul">${opps.map(o => `<li><a href="/opportunities/${esc(o.id)}/">${esc(o.title)}</a> · ${esc(C.applicationStatus(o, today()).label)}</li>`).join("")}</ul><p class="fo-sub">A round that closed does not close the programme.</p>` : `<p>No linked round in this collection. ${p.access && p.access.includes("periodic-call") ? "Calls have been periodic; the next one is not announced." : ""}</p>`}</div>
        <div class="sol-f"><h4>Past support (not money available now)</h4>${past ? `<ul class="sol-ul">${past}</ul>` : `<p>${NOT}</p>`}</div>
        ${sig(p)}
        ${require("./equity-reach.js").programme(p, { esc, text: factText, orgName: org.name || "the funder" })}
        <p class="sol-go"><a class="fo-next" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(next)}<span class="visually-hidden">: ${esc(p.name)} (opens in a new tab)</span></a> <a class="fo-btn" href="/plan/#review-funding?programme=${esc(p.id)}">Review this programme<span class="visually-hidden">: ${esc(p.name)}, in Plan a response</span></a></p>
        ${sourcesBlock(p)}
      </div></details>`;
  };
  const opts = (list, any) => `<option value="">${esc(any)}</option>` + list.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("");
  const usedAccess = C.ACCESS.filter(([k]) => P.some(p => (p.access || []).includes(k))), usedCat = Object.entries(CATEGORY).filter(([k]) => P.some(p => p.category === k));
  const vopen = m.OPP.filter(o => C.isVerifiedOpen(o, today(), "opportunity")).length, cars = m.CAR.filter(c => C.isVerifiedOpen(c, today(), "career")).length;
  const html = `
        <section class="cty-s fo-land" id="landscape" aria-labelledby="landscape-h"><h2 id="landscape-h">${esc(T.LAND.h)} <span class="he-n">${P.length}</span></h2>
          <div class="sol-bar" role="search"><label class="sol-search"><span class="visually-hidden">Search the funding landscape</span><input type="search" data-lf="q" placeholder="For example: cooling, community, research, Bangladesh"></label>
            <label><span class="visually-hidden">Access route</span><select data-lf="access">${opts(usedAccess, "Any access route")}</select></label>
            ${require("./more-filters.js").more(`<label><span>Heat relevance</span><select data-lf="rel">${opts(Object.entries(C.RELEVANCE), "Any heat relevance")}</select></label>
            <label><span>Kind of funder</span><select data-lf="cat">${opts(usedCat, "Any kind of programme")}</select></label>`)}
            <p class="sol-count" id="fo-land-count" role="status" aria-live="polite"></p></div>
          <p class="he-intro">${esc(T.LAND.lede)}</p>
          <div class="he-group" data-landlist>${P.map(card).join("\n")}</div>
          <p class="sol-none" id="fo-land-none" hidden>No programme matches. Try fewer filters.</p>
          <p class="he-note"><b>The three relevance labels.</b> ${Object.values(C.RELEVANCE).map(esc).join("; ")}. The third is never presented as confirmed eligibility.</p>
          <p class="he-note">${esc(T.LAND.how)}</p>
          <div class="fo-paths">
            <a class="fo-path" href="/opportunities/?view=funding"><b>Open calls and tenders</b><span>${vopen} verified open now, with the archive of earlier rounds</span></a>
            <a class="fo-path" href="/opportunities/?view=jobs"><b>Careers</b><span>${m.CAR.length} listings, ${cars} verified open</span></a>
            <a class="fo-path" href="#needs"><b>What needs funding?</b><span>Where this dataset has verified support, and where it has little</span></a>
          </div>
          <!--explainer-slot-->
        </section>
        ${needs()}
        ${require("./equity-reach.js").summary(M.load().PROG, require("./signals-text.js").load().signals, esc)}`;
  return html;
}
function needs() {
  const m = M.load(), C = m.C, recs = [...m.PROG, ...m.OPP];
  const row = ([k, l]) => { const n = recs.filter(r => (r.activities || []).includes(k)), low = n.length < 3;
    return `<li class="fo-need${low ? " fo-need--gap" : ""}"><b>${esc(l)}</b><span class="fo-need__n">${n.length} record${n.length === 1 ? "" : "s"}${low ? ` · ${esc(T.NEEDS.gapNote)}` : ""}</span>${n.length ? `<span class="fo-need__l">${n.slice(0, 6).map(r => `<a href="${r.kind === "programme" ? `#fund-${esc(r.id)}` : `/opportunities/${esc(r.id)}/`}">${esc(r.name || r.title)}</a>`).join(" · ")}${n.length > 6 ? ` and ${n.length - 6} more` : ""}</span>` : ""}</li>`; };
  const topic = ([k, l]) => { const n = recs.filter(r => (r.topics || []).includes(k)).length; return `<li><b>${esc(l)}</b> <span class="fo-need__n">${n}${n < 3 ? ` · ${esc(T.NEEDS.gapNote)}` : ""}</span></li>`; };
  return `<section class="cty-s fo-needs" id="needs" aria-labelledby="needs-h"><h2 id="needs-h">${esc(T.NEEDS.h)}</h2><p class="he-intro">${esc(T.NEEDS.lede)}</p>
          <ul class="fo-needlist">${C.ACTIVITIES.map(row).join("")}</ul>
          <h3 class="he-shelf">By the heat problem it touches</h3><ul class="fo-topiclist">${C.TOPICS.map(topic).join("")}</ul>
          <ul class="he-list">${T.LIMITS.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>`;
}
const LAND_JS = `<script>
(function(){var cards=[].slice.call(document.querySelectorAll(".fo-prog")),ctl=[].slice.call(document.querySelectorAll("[data-lf]")),out=document.getElementById("fo-land-count"),none=document.getElementById("fo-land-none");if(!cards.length)return;
function run(){var n=0;cards.forEach(function(c){var ok=ctl.every(function(x){var k=x.getAttribute("data-lf"),v=x.value.trim().toLowerCase();if(!v)return true;if(k==="q")return v.split(/\\s+/).every(function(w){return c.getAttribute("data-q").indexOf(w)>-1});if(k==="access")return (" "+c.getAttribute("data-access")+" ").indexOf(" "+v+" ")>-1;if(k==="rel")return c.getAttribute("data-rel")===v;if(k==="cat")return c.getAttribute("data-cat")===v;return true});c.hidden=!ok;if(ok)n++});out.textContent=n+(n===1?" programme":" programmes")+" shown.";none.hidden=n>0}
ctl.forEach(function(x){x.addEventListener(x.tagName==="INPUT"?"input":"change",run)});run();
function open(){var id=decodeURIComponent(location.hash.slice(1));var el=id&&document.getElementById(id);if(!el||el.tagName!=="DETAILS")return;el.open=true;var n=document.getElementById("fo-land-reveal");if(n)n.remove();
if(el.hidden){n=document.createElement("p");n.id="fo-land-reveal";n.className="cs-note cs-note--watch";n.innerHTML='<span class="cs-note__label">Hidden by your filters</span>The programme this link points to does not match the filters set. <button type="button" class="fo-btn">Clear filters and show it</button>';el.parentNode.insertBefore(n,el);n.querySelector("button").addEventListener("click",function(){ctl.forEach(function(x){x.value=""});run();n.remove();el.scrollIntoView();el.querySelector("summary").focus({preventScroll:true})});n.scrollIntoView();return;}
el.scrollIntoView();}open();window.addEventListener("hashchange",open);}());
</script>`;

// ---- the two pages ----
function pages({ page, shell, write }) {
  const m = M.load(), C = m.C, now = today();
  const opps = m.OPP.slice().sort((a, b) => C.compare(a, b, now)), cars = m.CAR.slice().sort((a, b) => C.compare(a, b, now));
  const PO = opps.map(r => prep(r, "opportunities")), PC = cars.map(r => prep(r, "careers"));
  const vopen = opps.filter(o => C.isVerifiedOpen(o, now, "opportunity")).length, vcar = cars.filter(c => C.isVerifiedOpen(c, now, "career")).length;
  // The open calls and careers lists live in Heat Opportunities (/opportunities/), so no listing appears twice; the old
  // addresses hand over to its views, and an old #record anchor goes to that record's own page (tools/moved.js).
  const H = require("../opportunities/hub-core.js");
  MOVED.write("heat-economy/money/opportunities", opps.map(r => r.id));
  MOVED.write("heat-economy/money/careers", cars.filter(r => H.ROLE_CAT[r.role]).map(r => r.id));
  // downloads
  const dir = path.join(ROOT, "heat-economy", "data"); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "funding-opportunities.csv"), C.csv(C.CSV_HEAD.opportunities, PO.map(r => C.csvRow(r, "opportunities", now))));
  fs.writeFileSync(path.join(dir, "careers.csv"), C.csv(C.CSV_HEAD.careers, PC.map(r => C.csvRow(r, "careers", now))));
  fs.writeFileSync(path.join(dir, "funding-programmes.csv"), C.csv(["Programme", "Run by", "Kind", "Heat relevance", "Why (Common Shade's reading)", "Access routes", "Who can receive money", "Kind of money", "What it funds", "Source checked", "Official page"],
    m.PROG.map(p => [p.name, (m.byId[p.org] || {}).name, CATEGORY[p.category] || p.category, C.RELEVANCE[(p.relevance || {}).label] || "", (p.relevance || {}).why, (p.access || []).map(a => C.ACCESS_LABEL[a]).join("; "), factText(p.recipients), (p.instruments || []).map(i => C.INSTRUMENT[i] || i).join("; "), factText(p.remit), p.check.checked, p.url])));
  return { programmes: m.PROG.length, opportunities: opps.length, vopen, careers: cars.length, vcar, held: m.held.map(r => `${r.id} (${r.check.missing.join("; ") || (r.check.not_run.length ? "not checked yet" : "")})`) };
}
let _v; const V = () => _v || (_v = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1]);

// ---- llms-full.txt ----
function llms() {
  const m = M.load(), C = m.C, now = today();
  const lines = [`## Funding, open calls and careers`, "", T.LAND.lede, "", `Open calls and tenders: ${SITE}/opportunities/?view=funding · Careers: ${SITE}/opportunities/?view=jobs · Programmes: ${SITE}/heat-economy/money/#landscape`, "",
    "Status rules: application status (upcoming, open, deadline day, rolling, closed, withdrawn, unknown) and verification (verified, review due, source unavailable, conflicting information) are separate; 'verified open' needs both. A future deadline does not prove a call is open; no deadline does not mean rolling.", ""];
  lines.push("### Open calls and tenders (as of the build; check each official page)");
  m.OPP.slice().sort((a, b) => C.compare(a, b, now)).forEach(o => { const p = prep(o, "opportunities"), d = C.entryDeadline(o);
    lines.push(`- ${o.title} (${p.org_name}; ${C.TYPE[o.type] || o.type}; ${p.instrument_text}). ${p.purpose_text} Status: ${C.applicationStatus(o, now).label}; ${C.verificationStatus(o, now, "opportunity").label}. Deadline: ${C.deadlineText(d)}. Funding: ${p.amount_text}. Who can apply: ${p.eligibility_text}. ${o.official_url}`); });
  lines.push("", "### Programmes");
  m.PROG.forEach(p => lines.push(`- ${p.name} (${(m.byId[p.org] || {}).name || ""}): ${C.RELEVANCE[(p.relevance || {}).label] || ""}. Access: ${(p.access || []).map(a => C.ACCESS_LABEL[a]).join("; ")}. ${p.url}`));
  lines.push("", "### Careers");
  m.CAR.forEach(c => { const p = prep(c, "careers"); lines.push(`- ${c.title}, ${p.employer_name} (${C.ROLE[c.role] || c.role}; ${C.PAY[c.pay] || c.pay}). ${C.applicationStatus(c, now).label}. ${c.official_url}`); });
  lines.push("", T.TRUST);
  return lines.join("\n");
}
// ---- contextual lines on other pages: at most three records for a topic ----
function forTopic(topic, esc2 = esc) {
  const m = M.load(), C = m.C, now = today();
  const opps = m.OPP.filter(o => (o.topics || []).includes(topic) && ["open", "rolling", "closing", "upcoming"].includes(C.applicationStatus(o, now).status)).slice(0, 2);
  const progs = m.PROG.filter(p => (p.topics || []).includes(topic) && (p.relevance || {}).label !== "potential").slice(0, 3 - opps.length);
  if (!opps.length && !progs.length) return "";
  return `<p class="meta fo-ctx"><span class="fo-ctx__k">Funding and opportunities</span> ${[...opps.map(o => `<a href="/opportunities/${esc2(o.id)}/">${esc2(o.title)}</a> (${esc2(C.applicationStatus(o, now).label.toLowerCase())})`), ...progs.map(p => `<a href="/heat-economy/money/#fund-${esc2(p.id)}">${esc2(p.name)}</a>`)].join("; ")} · <a href="/opportunities/?view=funding&amp;theme=${esc2(topic)}">More</a></p>`;
}
// the pages that carry a "Funding and opportunities" block, and the heat problems each is about; a rebuild replaces the
// block between its markers. Called at the end of tools/build-static.js, after those pages are written.
const CONTEXT = [["factory-heat/index.html", ["work", "value-chain"]], ["cotton-and-heat/index.html", ["value-chain", "work"]], ["social-protection/index.html", ["inclusion"]],
  ["paying-when-heat-strikes/index.html", ["warning"]], ["cities/index.html", ["municipal", "nature"]], ["cooling-options/index.html", ["cooling", "homes"]], ["who-is-at-risk/index.html", ["inclusion", "health"]]];
function contextBlock(topics) {
  const m = M.load(), C = m.C, now = today(), seen = new Set();
  const opps = m.OPP.filter(o => topics.some(t => (o.topics || []).includes(t)) && ["open", "rolling", "closing", "upcoming"].includes(C.applicationStatus(o, now).status));
  const progs = m.PROG.filter(p => topics.some(t => (p.topics || []).includes(t)) && (p.relevance || {}).label !== "potential");
  const items = [...opps.map(o => [o.id, `<a href="/opportunities/${esc(o.id)}/">${esc(o.title)}</a> <span class="sg-ctx__m">${esc(C.applicationStatus(o, now).label)} · ${esc(C.TYPE[o.type] || o.type)}</span>`]),
    ...progs.map(p => [p.id, `<a href="/heat-economy/money/#fund-${esc(p.id)}">${esc(p.name)}</a> <span class="sg-ctx__m">${esc(C.RELEVANCE[(p.relevance || {}).label] || "")} · ${esc((p.access || []).map(a => C.ACCESS_LABEL[a]).slice(0, 1).join(""))}</span>`])]
    .filter(([id]) => !seen.has(id) && seen.add(id)).slice(0, 3);
  if (!items.length) return "";
  return `\n  <!--fo-ctx--><section class="container hub sg-ctx" aria-labelledby="fo-ctx-h"><h2 class="hub-h" id="fo-ctx-h">Funding and opportunities</h2><p class="hub-p">Programmes and calls in the funding dataset whose published remit touches this topic. A programme is not an open call; each record says how it can be reached.</p><ul class="sg-ctx__l">${items.map(([, h]) => `<li>${h}</li>`).join("")}</ul><p class="hub-p sg-ctx__more"><a href="/opportunities/?view=funding&amp;theme=${esc(topics[0])}">Open calls on this topic</a> · <a href="/heat-economy/money/#landscape">The funding landscape</a> · <a href="/opportunities/?view=jobs">Jobs and consultancies</a></p></section><!--/fo-ctx-->`;
}
function inject() {
  let n = 0;
  for (const [file, topics] of CONTEXT) {
    const f = path.join(ROOT, file); if (!fs.existsSync(f)) continue;
    let s = fs.readFileSync(f, "utf8").replace(/\n?\s*<!--fo-ctx-->[\s\S]*?<!--\/fo-ctx-->/, "");
    const blk = contextBlock(topics), at = s.lastIndexOf("</main>"); if (at < 0) continue;
    fs.writeFileSync(f, blk ? s.slice(0, at).replace(/\s*$/, "") + blk + "\n  " + s.slice(at) : s); if (blk) n++;
  }
  console.log(`funding: "Funding and opportunities" on ${n} topic pages`);
  return n;
}
module.exports = { landscape, LAND_JS, pages, llms, forTopic, prep, CATEGORY, inject, CONTEXT };
