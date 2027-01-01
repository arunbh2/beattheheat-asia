#!/usr/bin/env node
/* Common Shade: builds the solutions library (/solutions/) and the country snapshots (/countries/…) from the research
   in research/2026-10/ (passive, active and policy-and-finance libraries, the synthesis, and four country snapshots).
   Every outside link is checked first on GitHub (tools/check-links.js); research/2026-10/link-status.json records the
   result, and anything whose only source failed is left out. Evidence keeps the site's six labels.
   Run by tools/build-static.js, or alone: node tools/build-solutions.js */
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), R = path.join(ROOT, "research", "2026-10"), SITE = require("./site-origin.js").SITE;
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + ";Object.assign(this,{EVIDENCE_STATUS,INSTITUTIONS,LEVERS,ACTION_SETTINGS,LOOPS,LOOP_SOLUTIONS})", ctx);
const D = ctx, J = f => JSON.parse(fs.readFileSync(path.join(R, f), "utf8"));
const STATUS = fs.existsSync(path.join(R, "link-status.json")) ? J("link-status.json") : {};
const live = u => !!u && STATUS[u] !== "FAIL" && !new RegExp(String.raw`^https?:\/\/(www\.)?${ORIGIN.OWN_RE}`).test(u); // never cite the site to itself
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const T = x => x == null ? "" : typeof x === "string" ? x : x.text || x.result || x.risk || x.logic || x.specific || x.proposed || "";
const ext = (u, l) => live(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l || u)}<span class="visually-hidden"> (opens in a new tab)</span>&nbsp;<span aria-hidden="true">↗</span></a>` : "";
const EQ = require("./equity-taxonomy.js");
const SL = require("./system-lenses-text.js");
const CHL = require("./city-heat-levels-text.js");
const RANK = ["evaluated", "measured", "guidance", "reported", "test", "concept"];
const tag = s => D.EVIDENCE_STATUS[s] ? `<span class="ev-tag ev-tag--${s}" title="${esc(D.EVIDENCE_STATUS[s].text)}">${esc(D.EVIDENCE_STATUS[s].name)}</span>` : "";
const inst = id => (D.INSTITUTIONS.find(i => i.id === id) || {}).name || id;
const setting = id => (D.ACTION_SETTINGS.find(s => s.id === id) || {}).name || id;
const lever = id => { const l = D.LEVERS.find(x => x.id === id); return l ? (l.name || l.title || id) : id; };
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2316202B'/%3E%3Cpath d='M5 14 Q16 4 27 14' fill='none' stroke='%23F26430' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M9 13 V27 M23 13 V27' stroke='%23F6E7D7' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E";
const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const FOOT_CLOSE = (fs.readFileSync(path.join(ROOT, "practical", "index.html"), "utf8").match(/  <aside class="foot-close"[\s\S]*?<\/aside>\n/) || [""])[0];
const NAV = `<nav aria-label="Elsewhere on the site"><a href="/story/#explore">The map</a><a href="/practical/">Practical actions</a><a href="/solutions/">Solutions</a><a href="/plan/">Plan a response</a><a href="/news/">Heat in the news</a><a href="/join/">Help build Common Shade</a></nav>`;
// research text sometimes runs a word into a year ("June2025"); space it, in visible text only, never inside links
const spaceYears = html => html.replace(/>([^<]+)</g, (m, t) => ">" + t.replace(/(^|[\s(“"–-])([A-Za-z]*[a-z])((?:19|20)\d{2})(?=[\s,.;:)”"–-]|$)/g, "$1$2 $3") + "<");
const page = ({ slug, title, desc, body, script = "" }) => spaceYears(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · Common Shade</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#16202B">
  <link rel="canonical" href="${SITE}/${slug}/">
  <link rel="license" href="https://creativecommons.org/licenses/by/4.0/">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Common Shade">
  <meta property="og:url" content="${SITE}/${slug}/"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/images/social-share-cs.jpg"><meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${ICON}">
  <link rel="stylesheet" href="/fonts/fonts.css?v=1">
  <link rel="stylesheet" href="/styles.css?v=${V}">${/^solutions(\/|$)/.test(slug) ? `\n  <link rel="stylesheet" href="/solutions/library.css?v=${V}">` : ""}
</head>
<body data-page="${slug.replace(/\//g, "-")}">
  <a class="skip-link" href="#main">Skip to the content</a>
  <header class="wkp-top"><div class="container wkp-top__in">
    <a class="wkp-home" href="/"><span class="wordmark__mark" aria-hidden="true"></span>COMMON SHADE<span class="visually-hidden">: back to the map</span></a>
    ${slug === "solutions" ? NAV.replace('<a href="/solutions/">', '<a href="/solutions/" aria-current="page">') : NAV}
  </div></header>
  <main id="main" tabindex="-1">${body}</main>
${FOOT_CLOSE}  <footer class="wkp-foot"><div class="container">
    <p>From a structured rapid evidence map compiled in October 2026, not an exhaustive systematic review. Listing a solution, programme or organisation does not imply endorsement, partnership or ranking. Every source links to its publisher; links that failed our check are left out. Text: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0<span class="visually-hidden"> (opens in a new tab)</span></a>. <a href="/sources/">All sources</a> · <a href="/">Back to the map</a></p>
  </div></footer>
${script}</body>
</html>
`);

const SNAPS = [["bangladesh", "Bangladesh"], ["india", "India"], ["indonesia", "Indonesia"], ["nepal", "Nepal"], ["philippines", "Philippines"], ["sri_lanka", "Sri Lanka"], ["thailand", "Thailand"]].map(([file, name]) => ({ slug: file.replace(/_/g, "-"), name, d: J(`${file}_snapshot.json`) }));
/* ---------------- the solutions library ---------------- */
const LIBS = [
  { type: "passive", label: "Passive cooling", file: "passive_solutions.json", key: "passive_solutions", h: "Passive cooling", p: "Ways to keep heat out or let it escape with little or no energy: roofs, shade, walls, air flow, trees, water and design." },
  { type: "active", label: "Active cooling", file: "active_solutions.json", key: "active_solutions", h: "Active and system cooling", p: "Fans, coolers, air conditioning, cooling at scale, power during heat, and the rules that shape them. Each notes its energy, refrigerant and what happens in a power cut." },
  { type: "policy", label: "Plans, work and money", file: "policy_and_finance_solutions.json", key: "policy_and_finance_solutions", h: "Plans, work, money, health and communities", p: "The non-physical measures that make protection happen and last: plans and warnings, work rules, money that arrives in time, health services, schools and community action." }
];
const famName = f => String(f || "").replace(/_/g, " ").replace(/\b(\w)/, c => c.toUpperCase());
const climates = s => { const c = (s && s.climates) || (typeof s === "string" ? (/both/i.test(s) ? ["hot-dry", "hot-humid"] : /humid/i.test(s) ? ["hot-humid"] : /dry/i.test(s) ? ["hot-dry"] : []) : []); return c; };
const climLabel = c => c.length === 2 ? "Dry and humid heat" : c[0] === "hot-humid" ? "Humid heat" : c[0] === "hot-dry" ? "Dry heat" : "";
const srcMap = rec => { const m = {}; (Array.isArray(rec.sources) ? rec.sources : []).forEach(s => { if (s && s.url) { m[s.url] = s.label || s.url; if (s.id) m["#" + s.id] = s; } }); return m; };
const srcList = (rec, urls) => { const m = srcMap(rec); return (urls || []).map(u => typeof u === "string" ? ext(u, m[u] || u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) : u && u.url ? ext(u.url, u.label || m[u.url]) : "").filter(Boolean).join(" · "); };
const num = n => typeof n === "number" ? n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : String(n);
const money = (o, unit) => {
  if (o == null) return "";
  if (typeof o !== "object") return typeof o === "number" ? num(o) : String(o);
  const lo = o.min != null ? o.min : o.value, hi = o.max;
  if (lo == null) return "";
  return (hi == null || hi === lo ? num(lo) : `${num(lo)}–${num(hi)}`) + (o.unit || unit ? ` ${o.unit || unit}` : "");
};
// the rate and date a converted figure used, shown beside it (the owner's decision, 29 November 2026)
const fxAt = c => { const x = c.fx || {}, r = x.local_currency_per_usd; if (!r || r === 1) return ""; const when = x.date ? String(x.date).slice(0, 10) : x.year;
  return `; converted at ${Math.round(r * 100) / 100} ${x.currency || c.currency || "local currency"} per US dollar${when ? `, ${when}` : ""}`; };
function costHTML(c) {
  if (!c) return "";
  const parts = ["upfront", "running", "upkeep"].filter(k => c[k] && money(c[k])).map(k => {
    const uu = c.usd && c.usd.unit ? String(c.usd.unit).split(";")[0].replace(/^USD\s*/, "").trim() : "";
    const local = typeof c[k] === "object" ? String(c[k].unit || "") : "";
    const usd = c.usd && c.usd[k] != null && money(c.usd[k]) && !/^USD\b/.test(local) ? ` (about US$${money(c.usd[k])}${uu ? (uu.startsWith("/") ? uu : `, ${uu}`) : ""}${fxAt(c)})` : "";
    return `<li><b>${k[0].toUpperCase() + k.slice(1)}:</b> ${esc(money(c[k]))}${usd ? `<span class="sol-usd">${esc(usd)}</span>` : ""}${c[k].basis ? `. <span class="sol-note">${esc(c[k].basis)}</span>` : ""}</li>`;
  });
  const note = c.note || "";
  if (!parts.length) return note ? `<p class="sol-note">${esc(note)}</p>` : "";
  const src = c.source && c.source.url ? ext(c.source.url, c.source.label) : "";
  return `<ul class="sol-cost">${parts.join("")}</ul><p class="sol-note">${c.year ? `Prices from ${esc(c.year)}. ` : ""}${esc(note)} ${src}</p>`;
}
// each field carries data-f, a slug of its label: the comparison on this page (solutions/library.js) reads the card's own words by it
const fslug = label => String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const field = (label, html) => html && String(html).trim() ? `<div class="sol-f" data-f="${fslug(label)}"><h4>${esc(label)}</h4>${html}</div>` : "";
// a core field the sources read do not cover says so, rather than disappearing (tools/gap-words.js)
const GAP = require("./gap-words.js").gap();
const core = (label, html) => field(label, html && String(html).trim() ? html : GAP);
// paragraphs carry no links of their own; each card lists its sources once, at the end
const para = (rec, x) => { const t = T(x); return t ? `<p>${esc(t)}</p>` : ""; };
// policy records hold who pays and fairness as structure: what the sources published place by place, and a proposal
const payHTML = x => !x || typeof x === "string" || x.text ? para(null, x) : [(x.published || []).length ? `<ul class="sol-ul">${x.published.map(o => `<li><b>${esc(o.place)}:</b> ${esc(o.source || o.basis || "")}</li>`).join("")}</ul>` : "",
  x.proposed ? `<p class="sol-note">Proposed in the research, not a commitment: ${esc(x.proposed)}</p>` : ""].join("");
const fairHTML = x => !x || typeof x === "string" || x.text ? para(null, x) : [x.specific ? `<p>${esc(x.specific)}</p>` : "",
  (x.cross_cutting_review || []).length ? `<p class="sol-note">Questions to review: ${esc(x.cross_cutting_review.join("; "))}.${x.basis ? ` ${esc(x.basis)}` : ""}</p>` : ""].join("");
function cardSources(rec, shown) {
  const seen = new Map(), already = new Set((shown.match(/href="([^"]+)"/g) || []).map(x => x.slice(6, -1).replace(/&amp;/g, "&")));
  (Array.isArray(rec.sources) ? rec.sources : []).forEach(x => { if (x && x.url && live(x.url) && !seen.has(x.url) && !already.has(x.url)) seen.set(x.url, x.label || x.url); });
  return [...seen].map(([u, l]) => `<li>${ext(u, l)}</li>`).join("");
}
function effects(rec) {
  return (rec.effect || []).filter(e => e && T(e) && (!e.source || live(e.source.url))).slice(0, 3).map(e =>
    `<li><span class="sol-basis">${esc(String(e.basis || "").replace(/_/g, " "))}</span> ${esc(T(e))}${e.place ? ` <span class="sol-note">${esc(e.place)}${e.date ? `, ${esc(e.date)}` : ""}${e.sample ? `. ${esc(e.sample)}` : ""}.</span>` : ""}${e.limitations ? ` <span class="sol-note">Limits: ${esc(e.limitations)}</span>` : ""} ${e.source ? `<span class="sol-src">${ext(e.source.url, e.source.label)}</span>` : ""}</li>`).join("");
}
function evidence(rec) {
  return (rec.evidence || []).filter(e => e && e.source && live(e.source.url)).map(e => `<li>${tag(e.status)} ${esc(e.text)} <span class="sol-src">${ext(e.source.url, e.source.label)}</span></li>`).join("");
}
function examples(rec) {
  const m = srcMap(rec);
  return (rec.examples || []).map(x => { const s = x.source || (x.source_id && m["#" + x.source_id]); if (!s || !live(s.url)) return "";
    return `<li>${tag(x.status)} <b>${esc(x.place || "")}${x.date ? `, ${esc(x.date)}` : ""}.</b> ${esc(x.description || T(x))}${x.scale && !/^See source/i.test(x.scale) ? ` <span class="sol-note">${esc(x.scale)}</span>` : ""} <span class="sol-src">${ext(s.url, s.label)}</span></li>`; }).filter(Boolean).slice(0, 3).join("");
}
const listOrText = (rec, x) => Array.isArray(x) ? `<ul>${x.map(i => `<li>${esc(T(i) || i.place && `${i.place}: ${i.basis || i.source || i.owner || ""}` || "")}</li>`).join("")}</ul>` : para(rec, x);
function policyBits(rec) {
  const own = rec.institutional_owner && rec.institutional_owner.example_owners ? `<ul>${rec.institutional_owner.example_owners.map(o => `<li><b>${esc(o.place)}:</b> ${esc(o.owner)}</li>`).join("")}</ul>` : listOrText(rec, rec.institutional_owner);
  const reach = rec.reach ? `<p>${esc(rec.reach.intended_or_documented || T(rec.reach))}</p>${(rec.reach.who_may_be_missed || []).length ? `<p class="sol-note">Who may be missed: ${esc(rec.reach.who_may_be_missed.join("; "))}.</p>` : ""}` : "";
  return field("Who owns it", own) + field("Legal basis", listOrText(rec, rec.legal_basis)) + field("Where the money comes from", listOrText(rec, rec.money_source)) +
    field("What sets it off", rec.trigger ? `<p>${esc(T(rec.trigger))}</p>` : "") + field("Who it reaches", reach);
}
function activeBits(rec) {
  return field("Energy", para(rec, rec.energy)) + field("Refrigerant and emissions", para(rec, rec.emissions_and_refrigerant)) +
    field("In a power cut", para(rec, rec.grid_dependence)) + field("The cooling-trap risk", rec.cooling_trap ? `<p>${esc(rec.cooling_trap.risk || T(rec.cooling_trap))}${rec.cooling_trap.mitigation ? ` <span class="sol-note">What helps: ${esc(rec.cooling_trap.mitigation)}</span>` : ""}</p>` : "") +
    field("For the poorest", para(rec, rec.affordability_for_poorest));
}
// the vicious cycles each solution is matched to on the map (LOOP_SOLUTIONS in data.js), for a link back from its card
const BREAKS = {};
Object.entries(ctx.LOOP_SOLUTIONS).forEach(([lid, x]) => x.items.forEach(i => (BREAKS[i.id] = BREAKS[i.id] || []).push(lid)));
const loopName = id => (ctx.LOOPS.find(l => l.id === id) || {}).name || id;
// a city's options (tools/city-solutions.js, the manifest written before this runs): each card names the city cycles
// that link to it as "city:loop" tokens, so ?city= and ?loop= filter in the same loop as the other filters, with no fetch
const CSM = require("./city-solutions.js").get().manifest, CL = {};
Object.entries(CSM.cities).forEach(([cid, c]) => c.loops.forEach(l => l.options.forEach(o => { (CL[o] = CL[o] || []).push(cid + ":" + l.id); })));
const CITY_JSON = JSON.stringify({ v: CSM.version, cities: Object.fromEntries(Object.entries(CSM.cities).filter(([, c]) => c.options.length).map(([cid, c]) => [cid, { n: c.name, c: c.country, l: Object.fromEntries(c.loops.filter(l => l.options.length).map(l => [l.id, l.name])) }])) }).replace(/</g, "\\u003c");
function card(rec, lib) {
  const ev = evidence(rec), ex = examples(rec), ef = effects(rec);
  const statuses = [...(rec.evidence || []).filter(e => e.source && live(e.source.url)).map(e => e.status), ...(rec.examples || []).map(e => e.status)];
  if (!ev && !ex && !ef) return null;                         // nothing verifiable left: leave it out
  const best = RANK.find(s => statuses.includes(s)) || "";
  const cl = climates(rec.suits), mech = T(rec.mechanism);
  const settings = (rec.settings || []).filter(s => D.ACTION_SETTINGS.some(x => x.id === s));
  const q = [rec.name, famName(rec.family), mech, ...settings.map(setting), ...(rec.levers || []).map(lever)].join(" ").toLowerCase();
  const u = rec.uncertainty || {};
  const em = EQ.matchSolution(rec), eqIds = st => EQ.T.provisions.filter(v => em[v.id].status === st).map(v => v.id).join(" ");
  const first = x => { const s = String(T(x) || "").split(/(?<=[.;])\s+/)[0] || ""; return s.length > 150 ? s.slice(0, 147).replace(/\s+\S*$/, "") + "…" : s; };
  const brief = (x, where) => first(x) ? `<p>${esc(first(x))} <span class="sol-note">More under “${where}”.</span></p>` : "";
  const NA = `<span class="sol-na">Not assessed</span>`;
  const passOf = re => { for (const f of ["equity_and_risks", "lifespan_and_upkeep", "works_if", "stops_it", "who_pays"]) { const t = T(rec[f]) || (typeof rec[f] === "object" ? JSON.stringify(rec[f]) : ""); const s = String(t).split(/(?<=[.;])\s+/).find(x => re.test(x)); if (s) return s; } return ""; };
  const extra = passOf(/unpaid|volunteer|maintenance|maintain|upkeep|cleaning|refill|repair/i);
  const unc = rec.uncertainty || {};
  const useRows = [
    ["Access requirements", brief(rec.works_if, "What makes it work") || NA],
    ["Costs in time, money or lost earnings", (costHTML(rec.cost) ? `<p class="sol-note">See “Rough cost”.</p>` : "") + (T(rec.affordability_for_poorest) ? `<p>${esc(first(rec.affordability_for_poorest))}</p>` : "") + (em["v-earnings"].status !== "notassessed" ? `<p>On earnings: “${esc(em["v-earnings"].passage)}”</p>` : "") || `<span class="sol-na">Local costing needed</span>`],
    ["Who does the additional work", extra ? `<p>“${esc(extra)}” <span class="sol-note">Whether that work is paid is not recorded here.</span></p>` : NA],
    ["Who may be left out", brief(rec.equity_and_risks, "Fairness and risks") || `<span class="sol-na">Evidence on equitable access is limited</span>`],
    ["Who decides", (rec.who_acts || []).length ? `<p class="sol-note">See “Who acts” (suggested, not commitments).</p>` : NA],
    ["Who pays and maintains it", [brief(rec.who_pays, "Who pays"), brief(rec.lifespan_and_upkeep, "Upkeep")].filter(Boolean).join("") || NA],
    ["Evidence and uncertainties", unc.uncertain || unc.known ? `<p class="sol-note">See “Known, inferred, uncertain”.</p>` : NA]
  ];
  const na = EQ.T.provisions.filter(v => em[v.id].status === "notassessed");
  const eqList = EQ.T.provisions.filter(v => em[v.id].status !== "notassessed").map(v => { const x = em[v.id]; return `<li data-v="${v.id}"><b>${esc(v.label)}:</b> ${x.status === "includes" ? "Includes it" : "Names it as needed"}. “${esc(x.passage)}” <span class="sol-note">${esc(x.field)}</span></li>`; }).join("") + (na.length ? `<li><b>Not assessed</b> <span class="sol-note">(not mentioned in this record)</span>: ${esc(na.map(v => v.label.toLowerCase()).join(", "))}</li>` : "");
  const usePanel = `<details class="sol-use" id="${esc(rec.id)}-use"><summary>Can people actually use this?</summary><dl class="sol-usedl">${useRows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <h5>Equity and access, from this record’s own wording</h5><ul class="sol-eq">${eqList}</ul><p class="sol-note">Read from the record’s published wording. “Includes it” means the solution’s own description names the provision; “names it as needed” means its fairness notes, conditions or barriers do; “not assessed” is not a finding that the provision is missing in practice.</p></details>`;
  return { id: rec.id, best, html: `<details class="sol" id="${esc(rec.id)}"${CL[rec.id] ? ` data-cl="${esc(CL[rec.id].join(" "))}"` : ""} data-type="${lib.type}" data-eqi="${eqIds("includes")}" data-eqr="${eqIds("requires")}" data-settings="${esc(settings.join(" "))}" data-clim="${esc(cl.join(" "))}" data-best="${best}" data-q="${esc(q)}">
      <summary><span class="sol-h">${esc(rec.name)}</span><span class="sol-tags"><span class="sol-type sol-type--${lib.type}">${esc(lib.label)}</span>${climLabel(cl) ? `<span class="sol-clim">${esc(climLabel(cl))}</span>` : ""}${tag(best)}${(t => t ? `<span class="sol-clim" data-tier="${t.id}">${esc(t.label)}</span>` : "")(SL.tierOfSolution(rec))}</span><span class="sol-sum">${esc(mech.split(/(?<=\.)\s/)[0])}</span></summary>
      <div class="sol-body">
        ${field("How it works", para(rec, rec.mechanism))}
        ${field("Dry or humid heat", rec.suits ? `<p><b>${esc(climLabel(cl) || "")}</b>${climLabel(cl) ? ". " : ""}${esc(rec.suits.reason || (typeof rec.suits === "string" ? rec.suits : ""))}</p>` : "")}
        ${core("What it has done", ef ? `<ul class="sol-ul">${ef}</ul>` : "")}
        ${lib.type === "active" ? activeBits(rec) : ""}${lib.type === "policy" ? policyBits(rec) : ""}
        ${core("What makes it work", para(rec, rec.works_if))}
        ${core("What could stop it", para(rec, rec.stops_it))}
        ${core("Rough cost", costHTML(rec.cost))}
        ${core("Upkeep", para(rec, rec.lifespan_and_upkeep))}
        ${field("Who acts", (rec.who_acts || []).length ? `<p>${esc(rec.who_acts.map(inst).join(", "))}. <span class="sol-note">Suggested, not commitments.</span></p>` : "")}
        ${core("Who pays", payHTML(rec.who_pays))}
        ${core("Fairness and risks", fairHTML(rec.equity_and_risks))}
        ${(t => t ? `<p class="sol-go"><b>Cooling tier: ${esc(t.label)}.</b> ${esc(SL.TIER_NOTE)} <a href="/understand/cooling-trap/#tiers">The three tiers of cooling</a></p>` : "")(SL.tierOfSolution(rec))}
        ${usePanel}
        ${core("Where it has been tried", ex ? `<ul class="sol-ul">${ex}</ul>` : "")}
        ${core("Evidence", ev ? `<ul class="sol-ul">${ev}</ul>` : "")}
        ${core("Moving it elsewhere", para(rec, rec.transferability))}
        ${(src => src ? `<div class="sol-f"><h4>Other sources</h4><ul class="sol-srcs">${src}</ul></div>` : "")(cardSources(rec, ev + ex + ef))}
        ${u.known || u.uncertain ? `<div class="sol-f sol-kiu"><h4>Known, inferred, uncertain</h4><p><b>Known:</b> ${esc(u.known || "")}</p>${u.inferred ? `<p><b>Inferred:</b> ${esc(u.inferred)}</p>` : ""}<p><b>Uncertain:</b> ${esc(u.uncertain || "")}</p></div>` : ""}
        ${BREAKS[rec.id] ? `<p class="sol-go">On the map, it can help break: ${BREAKS[rec.id].map(l => `<a href="/story/#loop-${l}">${esc(loopName(l))}</a>`).join(" · ")}</p>` : ""}
        ${settings.length ? `<p class="sol-go">Related practical actions: ${settings.map(s => `<a href="/practical/#practical-${s}">${esc(setting(s))}</a>`).join(" · ")}</p>` : ""}
      </div>
    </details>` };
}
/* ---- solutions added by the sx500 programme (data/solutions/sx500.json). tools/solution-records.js decides which
   are published and which claims show (each only when the source check found its terms). A card here has the same
   anatomy as the others (details.sol, data-* for the filters, .sol-f[data-f] fields for the comparison), and shows
   only claims that passed; a field the sources read do not cover says so (GAP). */
const SR = require("./solution-records.js");
const KIND = { does: "What it does, as the sources describe it", implemented: "Where it has been done", outcome: "What changed", guidance: "Guidance", contrary: "Conflicting or null findings", water: "Water and power it uses" };
const SXSRC = Object.fromEntries((SR.sxData().sources || []).map(s => [s.id, s]));
const sxLib = { type: "practice", label: SR.SX_MODES.practice };
function sxCard(x) {
  const rec = x.rec, lib = { type: rec.mode, label: SR.SX_MODES[rec.mode] };
  const settings = (rec.setting || []).filter(s => D.ACTION_SETTINGS.some(a => a.id === s));
  const cl = (rec.climates || []).filter(c => /^hot-(dry|humid)$/.test(c));
  const by = k => x.shown.filter(c => c.k === k);
  const srcNote = c => { const s = SXSRC[c.s] || {}; return [c.design || s.design, c.place || s.place].filter(Boolean).join("; "); };
  const li = c => `<li>${esc(c.t)}${srcNote(c) ? ` <span class="sol-note">(${esc(srcNote(c))})</span>` : ""}</li>`;
  const list = k => by(k).length ? `<ul class="sol-ul">${by(k).map(li).join("")}</ul>` : "";
  const best = by("outcome").concat(by("implemented")).some(c => c.basis === "evaluated") ? "evaluated" : by("outcome").concat(by("implemented")).some(c => c.basis === "measured") ? "measured" : by("guidance").length ? "guidance" : "reported";
  const used = [...new Set(x.shown.map(c => c.s))].map(id => SXSRC[id]).filter(Boolean);
  const srcs = used.map(s => `<li>${ext(s.url, s.title)} <span class="sol-note">${esc([s.publisher, s.year, s.lang && s.lang !== "en" ? "in " + ({ id: "Bahasa Indonesia", hi: "Hindi", bn: "Bengali", th: "Thai", vi: "Vietnamese", es: "Spanish", fr: "French", pt: "Portuguese", zh: "Chinese" }[s.lang] || s.lang) : ""].filter(Boolean).join(", "))}</span></li>`).join("");
  const near = (rec.nearest || []).map(id => { const n = nameAny(id); return n ? `<a href="/solutions/${esc(id)}/">${esc(n)}</a>` : ""; }).filter(Boolean).join(" · ");
  const shim = { name: rec.name, mechanism: rec.mechanism, equity_and_risks: rec.limits, stops_it: rec.limits, works_if: rec.action };
  const em = EQ.matchSolution(shim), eqIds = st => EQ.T.provisions.filter(v => em[v.id].status === st).map(v => v.id).join(" ");
  const eqList = EQ.T.provisions.filter(v => em[v.id].status !== "notassessed").map(v => { const m = em[v.id]; return `<li data-v="${v.id}"><b>${esc(v.label)}:</b> ${m.status === "includes" ? "Includes it" : "Names it as needed"}. “${esc(m.passage)}” <span class="sol-note">${esc(m.field)}</span></li>`; }).join("");
  const need = k => ({ yes: "Yes", no: "No" }[(rec.needs || {})[k]] || "Not documented in the sources read");
  const q = [rec.name, rec.action, rec.mechanism, rec.harm, (DOMAINS[rec.domain] || ""), ...(rec.setting || []), ...(rec.people || []), ...settings.map(setting)].join(" ").toLowerCase();
  const html = `<details class="sol" id="${esc(rec.id)}" data-type="${lib.type}" data-eqi="${eqIds("includes")}" data-eqr="${eqIds("requires")}" data-settings="${esc(settings.join(" "))}" data-clim="${esc(cl.join(" "))}" data-best="${best}" data-q="${esc(q)}" data-sx="1">
      <summary><span class="sol-h">${esc(rec.name)}</span><span class="sol-tags"><span class="sol-type sol-type--${lib.type}">${esc(lib.label)}</span>${climLabel(cl) ? `<span class="sol-clim">${esc(climLabel(cl))}</span>` : ""}${tag(best)}</span><span class="sol-sum">${esc(rec.action)}</span></summary>
      <div class="sol-body">
        ${field("What it protects against", `<p>${esc(rec.harm)}</p>`)}
        ${field("How it works", `<p>${esc(rec.mechanism)}</p>`)}
        ${field("What someone does", `<p>${esc(rec.action)}</p>`)}
        ${field("Dry or humid heat", climLabel(cl) ? `<p><b>${esc(climLabel(cl))}</b>, the conditions the sources studied.</p>` : "")}
        ${core("What it has done", list("does") + list("implemented"))}
        ${core("What changed", list("outcome"))}
        ${field("Guidance", list("guidance"))}
        ${field("Conflicting or null findings", list("contrary"))}
        ${field("Needs water or power", `<p>Water: ${need("water")}. Power: ${need("power")}.</p>${list("water")}`)}
        ${core("What could stop it", `<p>${esc(rec.limits)}</p>`)}
        ${core("Rough cost", rec.cost ? `<p>${esc(rec.cost)}</p>` : "")}
        ${field("Who acts", (rec.actor || []).length ? `<p>${esc(rec.actor.map(inst).join(", "))}. <span class="sol-note">Suggested, not commitments.</span></p>` : "")}
        ${field("Who it is for", (rec.people || []).length ? `<p>${esc(rec.people.join(", "))}.</p>` : "")}
        ${core("Fairness and risks", `<p>${esc(rec.limits)}</p>`)}
        ${field("Nearest alternatives", near ? `<p>${near}</p><p>${esc(rec.distinct)}</p>` : "")}
        ${rec.single_source_reason ? `<p class="sol-note">One source so far: ${esc(rec.single_source_reason)}</p>` : ""}
        ${eqList ? `<details class="sol-use" id="${esc(rec.id)}-use"><summary>Can people actually use this?</summary><h5>Equity and access, from this record’s own wording</h5><ul class="sol-eq">${eqList}</ul><p class="sol-note">Read from the record’s published wording. “Not assessed” is not a finding that a provision is missing in practice.</p></details>` : ""}
        ${core("Evidence", srcs ? `<ul class="sol-srcs">${srcs}</ul>` : "")}
        <p class="sol-note">Each line above rests on words the source check found in the source. Area of work: ${esc(DOMAINS[rec.domain] || rec.domain)}.</p>
      </div>
    </details>`;
  return { id: rec.id, best, html, lib };
}
const DOMAINS = require("../research/2026-12/solutions-500/domains.js");
const LEGACY_NAMES = Object.fromEntries(LIBS.flatMap(l => J(l.file)[l.key].map(r => [r.id, r.name])));
const SX_NAMES = Object.fromEntries(SR.sxPublished().map(x => [x.id, x.name]));
const nameAny = id => LEGACY_NAMES[id] && SR.all().find(r => r.id === id && r.published) ? LEGACY_NAMES[id] : SX_NAMES[id] || "";
const E = J("common_shade_module_e.json");
const libs = LIBS.map(l => ({ ...l, recs: J(l.file)[l.key].map(r => card(r, l)).filter(Boolean) }));
libs.push({ ...sxLib, h: "Practices and operations", p: "Routines, protocols and ways of working that protect people, animals, crops and food in heat, often with little equipment.", recs: [] });
SR.sxPublished().forEach(x => { const c = sxCard(x); libs.find(l => l.type === c.lib.type).recs.push(c); });
{ // every solution named on the map must have a card here
  const have = new Set(libs.flatMap(l => l.recs.filter(r => !/^sx_/.test(r.id)).map(r => r.id)));
  const lost = Object.keys(BREAKS).filter(id => !have.has(id));
  if (lost.length) throw new Error("LOOP_SOLUTIONS names solutions with no card: " + lost.join(", "));
  // the city options manifest (tools/city-solutions.js) uses the same gate, tools/solution-records.js; the two must agree
  const gate = new Set(require("./solution-records.js").published().map(r => r.id));
  const odd = [...have].filter(id => !gate.has(id)).concat([...gate].filter(id => !have.has(id)));
  if (odd.length) throw new Error("tools/solution-records.js and the cards disagree on what is published: " + odd.join(", "));
}
const counts = Object.fromEntries(libs.map(l => [l.type, l.recs.length])), total = libs.reduce((t, l) => t + l.recs.length, 0);
/* ---- the library at scale (Phase 5.25): one page per record, a compact index loaded on demand, a crawlable directory
   of PER summaries a page, and an A to Z list on the landing page whose items carry the old card ids, so every
   /solutions/#id link still lands on something real (the page script then moves the reader to the record's page). */
const LC = require("../solutions/library-core.js");
const attr = (h, a) => { const m = h.match(new RegExp(` data-${a}="([^"]*)"`)); return m ? m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") : ""; };
const unesc = t => t.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const ENTRIES = libs.flatMap(l => l.recs.map(r => {
  const head = r.html.slice(0, r.html.indexOf("</summary>"));
  const sum = unesc((head.match(/<span class="sol-sum">([^<]*)<\/span>/) || [, ""])[1]);
  const words = [...new Set(LC.words(attr(r.html, "q")))].join(" ");
  return { id: r.id, n: unesc((head.match(/<span class="sol-h">([^<]*)<\/span>/) || [, r.id])[1]), t: l.type, l: l.label, s: sum.length > 160 ? sum.slice(0, 157).replace(/\s+\S*$/, "") + "…" : sum,
    set: attr(r.html, "settings"), clim: attr(r.html, "clim"), best: attr(r.html, "best"), tier: (head.match(/data-tier="(\w+)"/) || [, ""])[1], cl: attr(r.html, "cl"), eqi: attr(r.html, "eqi"), eqr: attr(r.html, "eqr"), q: words, html: r.html };
}));
const climTag = c => climLabel(c ? c.split(" ") : []);
const summary = e => `<li class="sol-s" data-id="${esc(e.id)}"><h3 class="sol-s__h"><a href="/solutions/${esc(e.id)}/">${esc(e.n)}</a></h3><p class="sol-tags"><span class="sol-type sol-type--${e.t}">${esc(e.l)}</span>${climTag(e.clim) ? `<span class="sol-clim">${esc(climTag(e.clim))}</span>` : ""}${tag(e.best)}</p><p class="sol-s__p">${esc(e.s)}</p></li>`;
const DIR_PAGES = LC.pages(ENTRIES.length);
const dirUrl = n => n === 1 ? "/solutions/all/" : `/solutions/all/${n}/`;
const pager = (n, base) => `<nav class="sol-pager" aria-label="Pages of solutions"><p>Page ${n} of ${DIR_PAGES}</p><ul>${n > 1 ? `<li><a href="${base(n - 1)}" rel="prev">Previous page</a></li>` : ""}${Array.from({ length: DIR_PAGES }, (_, i) => i + 1).map(i => `<li>${i === n ? `<span aria-current="page">${i}</span>` : `<a href="${base(i)}">${i}</a>`}</li>`).join("")}${n < DIR_PAGES ? `<li><a href="${base(n + 1)}" rel="next">Next page</a></li>` : ""}</ul></nav>`;
const AZ = [...ENTRIES].sort((a, b) => a.n.localeCompare(b.n, "en"));
// each row keeps the record's old card anchor (#id) and, where the card has one, its use-panel anchor (#id-use), so
// an old /solutions/#id link lands on the right row without a script and on the record's page with one
const HASUSE = new Set(ENTRIES.filter(e => e.html.includes(`id="${e.id}-use"`)).map(e => e.id));
const azList = `<ol class="sol-az">${AZ.map(e => `<li id="${esc(e.id)}">${HASUSE.has(e.id) ? `<span id="${esc(e.id)}-use"></span>` : ""}<a href="/solutions/${esc(e.id)}/">${esc(e.n)}</a></li>`).join("")}</ol>`;
const nameById = Object.fromEntries(LIBS.flatMap(l => J(l.file)[l.key].map(r => [r.id, r.name])));
const pkgs = (E.packages || []).map(p => `<article class="sol-pkg" id="${esc(p.id)}"><p class="sol-tags">${tag(p.package_status)}${(p.settings || []).map(s => `<span class="sol-clim">${esc(setting(s))}</span>`).join("")}</p>
      <h3>${esc(p.name)}</h3>
      <ol>${(p.sequence || []).map(s => `<li>${esc(s.action)}</li>`).join("")}</ol>
      <p class="sol-note">Made of: ${(p.module_component_ids || []).filter(id => nameById[id]).map(id => `<a href="/solutions/${esc(id)}/">${esc(nameById[id])}</a>`).join(" · ")}</p>
      <p class="sol-note">${esc(p.package_status_explanation || "")}</p></article>`).join("");
const spots = (E.blind_spots || []).map(b => `<li><b>${esc(b.name)}.</b> ${esc(b.what_to_measure || b.inferred || "")} ${(b.evidence || []).filter(e => live(e.source && e.source.url)).map(e => `<span class="sol-src">${tag(e.status)} ${ext(e.source.url, e.source.label)}</span>`).join(" ")}</li>`).join("");
const inno = (E.innovations || []).map(i => `<li>${tag(i.status)} <b>${esc(i.name)}</b>${i.date ? ` (${esc(i.date)})` : ""}. ${esc(i.stage_verified || "")} <span class="sol-note">Watch for: ${esc(i.watch_for || "")}</span> ${(i.evidence || []).filter(e => live(e.source && e.source.url)).map(e => `<span class="sol-src">${ext(e.source.url, e.source.label)}</span>`).join(" ")}</li>`).join("");
const SHORT = [["worker", "People at work"], ["older", "Older persons"], ["school", "Children at school"], ["home", "Homes"], ["livestock", "Animals"], ["crop", "Crops"], ["food", "Food after harvest"], ["clinic", "Health care"]];
// "Start with a short answer": a few measures per setting, with finding, price and limit (tools/solution-starters.js)
const ST = require("./solution-starters.js");
// the full set of short answers lives on /solutions/together/; the landing carries the two for people at work and links the rest, to keep its weight down
const startIn = (s, lib = "") => `<div class="sst__in"><ul class="sst__ms">${s.measures.map(m => `<li class="sst__m"><h3><a href="${m.url}">${esc(m.short)}</a></h3><p class="sst__k">${esc(m.kind)} ${tag(m.status)}</p><dl><dt>${esc(ST.W.found)}</dt><dd>${esc(m.found)} <span class="sol-src">${ext(m.src.url, `Source, ${m.year}`)}</span></dd><dt>${esc(ST.W.fit)}</dt><dd>${esc(m.fit)}</dd><dt>${esc(ST.W.cost)}</dt><dd>${esc(m.cost)}${m.quote && /^Not documented/.test(m.cost) ? ` ${esc(ST.W.quote)}: ${esc(m.quote)}.` : ""}</dd><dt>${esc(ST.W.limit)}</dt><dd>${esc(m.limit)}</dd></dl></li>`).join("")}</ul><p class="sst__f">${esc(ST.W.rule)} <a href="${lib}#${s.pkg}">${esc(ST.W.next)}</a></p></div>`, START_HERE = ["vendors", "workers"];
const startHtml = `<div class="sst" id="start" role="region" aria-labelledby="start-h">
          <h2 id="start-h" class="sol-gh">${esc(ST.W.heading)}</h2>
          <p class="sst__p">${esc(ST.W.intro)}</p>
          ${ST.sets().map(s => START_HERE.includes(s.id) ? `<details class="sst__set" data-set="${s.setting}" id="start-${s.id}"><summary>${esc(s.label)}</summary>${startIn(s)}</details>` : `<p class="sst__set sst__go" data-set="${s.setting}" id="start-${s.id}"><a href="/solutions/together/#start-${s.id}">${esc(s.label)}</a></p>`).join("\n          ")}
        </div>`;
const settingOpts = D.ACTION_SETTINGS.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
const body = `
    <section class="sol-page">
      <div class="container has-spot">
        <svg class="spot spot--practical" viewBox="0 0 260 160" aria-hidden="true" focusable="false"><g fill="none" stroke="#16202B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 150 H250" opacity=".4"/><path d="M40 150 V40 M220 150 V40"/><path d="M40 44 L220 64 L120 90 Z" fill="#F26430" stroke="#F26430" opacity=".9"/><circle cx="80" cy="82" r="8"/><path d="M80 90 V120 L71 150 M80 120 L89 150 M80 98 L58 74 M80 98 L93 114"/><circle cx="170" cy="82" r="8"/><path d="M170 90 V120 L161 150 M170 120 L179 150 M170 98 L183 112 M170 98 L160 116"/></g></svg>
        <p class="eyebrow eyebrow--break">Solutions library</p>
        <h1 class="h2 tool-h1">${total} ways to protect people <br>from heat, and what each needs.</h1>
        <p class="tool-lede">Passive cooling, active cooling, and the plans, rules and money that make protection last, gathered from around the world, many with evidence from South and Southeast Asia. Each one says how it works, whether it suits dry or humid heat, what it has done, what it costs, who acts and what could stop it.</p>
        <div class="sol-bar" role="search">
          <label class="sol-search"><span>What are you trying to protect?</span><input id="sol-q" type="search" autocomplete="off" placeholder="For example: children at school, dairy cattle, outdoor workers"></label>
          <p class="sol-short" aria-label="Common answers">${SHORT.map(([q, l]) => `<a href="/solutions/?q=${encodeURIComponent(q)}" data-q="${esc(q)}">${esc(l)}</a>`).join("")}</p>
          <div class="sol-types" role="group" aria-label="Kind of solution"><button type="button" data-type="" aria-pressed="true">All <span>${total}</span></button>${libs.filter(l => l.recs.length).map(l => `<button type="button" data-type="${l.type}" aria-pressed="false">${esc(l.label)} <span>${counts[l.type]}</span></button>`).join("")}</div>
          ${require("./more-filters.js").more(`<label><span>Setting</span><select id="sol-set"><option value="">Any setting</option>${settingOpts}</select></label>
          <label><span>Heat</span><select id="sol-clim"><option value="">Dry or humid</option><option value="hot-dry">Suits dry heat</option><option value="hot-humid">Suits humid heat</option></select></label>
          <label><span>Evidence</span><select id="sol-ev"><option value="">Any evidence</option><option value="strong">Measured or independently evaluated</option></select></label>
          <fieldset class="sol-eqf"><legend>Equity and access</legend>
            <label><span>Provision</span><select id="sol-eq"><option value="">Any</option>${EQ.T.provisions.map(v => `<option value="${v.id}">${esc(v.label)}</option>`).join("")}</select></label>
            <label><span>Shown as</span><select id="sol-eqs"><option value="inc">Includes it</option><option value="any">Includes it, or names it as needed</option><option value="na">Not yet assessed for it</option></select></label>
            <p class="sol-note">One provision at a time. Read from each record’s own wording. “Not yet assessed” lists records that do not mention the provision: silence is not a finding that it is missing. <a href="/heat-health-and-equity/#taxonomy">Shared provisions for equitable protection: what each means</a></p>
          </fieldset>`)}
          <button type="button" class="sol-reset" id="sol-reset">Clear all filters</button>
          <p class="sol-count" id="sol-count" role="status" aria-live="polite">${total} solutions</p>
        </div>
        ${startHtml}
        <p class="sol-caveat"><b>How to read this.</b> It is a rapid evidence map, not a ranking. The label on each solution is the strongest kind of evidence we found for it, not a score. A label describes the evidence, not how good the solution is. Most solutions have not been independently evaluated for health or income effects; each one says what is known, what is inferred and what is uncertain.</p>
        <p class="sol-caveat"><b>At work.</b> What employers are required to do in heat, country by country: <a href="/act/workplace-heat-law/">Workplace heat law in Asia</a>.</p>
        <!--cs-film--><!--explainer-slot-->
        <section class="sol-results" id="results" aria-labelledby="results-h">
          <h2 id="results-h" class="sol-gh">Solutions <span id="sol-range">1 to ${Math.min(LC.PER, total)} of ${total}</span></h2>
          <ol class="sol-sl" id="sol-list">${ENTRIES.slice(0, LC.PER).map(summary).join("")}</ol>
          ${pager(1, dirUrl).replace('class="sol-pager"', 'class="sol-pager" id="sol-pager"')}
        </section>
        <p class="sol-none" id="sol-none" hidden>No solution matches. Try fewer filters.</p>
        <section class="sol-group" id="packages" aria-labelledby="packages-h">
          <h2 id="packages-h" class="sol-gh">Combinations that work together</h2>
          <p class="sol-gp">No single measure protects people on its own. These are proposed combinations, by setting, in the order they are usually put in place. They are designs to test, not proven packages.</p>
          <div class="sol-pkgs">${pkgs}</div>
        </section>
        <section class="sol-group" id="blind-spots" aria-labelledby="blind-h">
          <h2 id="blind-h" class="sol-gh">Blind spots</h2>
          <p class="sol-gp">Harms that are rarely counted, and what to measure so they are not missed.</p>
          <ul class="sol-list">${spots}</ul>
        </section>
        <section class="sol-group" id="watch" aria-labelledby="watch-h">
          <h2 id="watch-h" class="sol-gh">Worth watching</h2>
          <p class="sol-gp">New ideas, labelled honestly by how far they have got.</p>
          <ul class="sol-list">${inno}</ul>
        </section>
        <section class="sol-group" id="a-z" aria-labelledby="az-h">
          <h2 id="az-h" class="sol-gh">Every solution, A to Z <span>${total}</span></h2>
          <p class="sol-gp">Each name opens the solution’s own page. <a href="/solutions/all/">Browse them page by page</a>, with a short description of each. To see how measures can sit side by side in one setting, <a href="/solutions/together/">explore measures that work together</a>, starting with schools.</p>
          ${azList}
        </section>
        <p class="tool-alt">Country snapshots: ${COUNTRIES_LINKS()} · <a href="/heat-economy/">The heat economy</a> · <a href="/sources/">All sources</a> · <a href="/practical/">Practical actions</a></p>
      </div>
    </section>`;
function COUNTRIES_LINKS() { return SNAPS.map(s => `<a href="/countries/${s.slug}/">${esc(s.name)}</a>`).join(" · "); }
const script = `  <script type="application/json" id="sol-cities">${CITY_JSON}</script>
  <script src="/solutions/library-core.js?v=${V}"></script>
  <script src="/solutions/library.js?v=${V}"></script>
`;

/* ---------------- country snapshots ---------------- */
// The snapshots come from separate research runs and name their sections differently, so they are drawn by a general
// renderer: every section is shown with a readable heading, sources are resolved to their titles, and empty or
// technical fields (ids, codes, dates of checking, taxonomy tags) are left out.
const SKIP = /^(id|iso2|iso3|iso|iso_code|listing_notice|evidence_definitions|country|aliases|research_date|last_checked|systems|levers|loops|settings|mapping_status|mapping_note|city_selection|national_exposure_rank|publisher_actor_id|actor_ids|programme_ids|institution_types|cooling_option_places|url_kind|contribution_is|commitment_status|result_basis)$/;
// records use "null" for a blank field; say that in plain words on the page
const plainNull = t => t.replace(/([a-z])((?:19|20)\d{2})\b/g, "$1 $2").replace(/\bnull (does not mean|is not)\b/gi, "a blank $1").replace(/\bnull\b/g, "blank");
const LABEL = { reason_for_null: "Why this is left blank", collaboration_entry_points: "Ways to help (proposed)", occupational_heat: "Rules for heat at work", responsibility_map: "Who is responsible", official_plans_and_authority: "Official plans and authority", cost_reporting: "What costs we could verify", equity_and_delivery_checks: "Fairness and delivery checks", selection_method: "How the cities were chosen", research_limits: "Limits of this research", heat_context: "Heat context", plans_and_law: "Plans and law", plans_and_legal_basis: "Plans and legal basis", plans: "Plans", official_heat_plans: "Official heat plans", official_heat_plan: "Official heat plan", heat_plan_status: "Heat plan",
  legal_basis: "Legal basis", legal_status: "Legal status", legal_character: "Legal standing", responsibilities: "Who is responsible", agencies_responsible: "Agencies responsible", agencies_documented: "Agencies documented", agencies_to_engage_proposed: "Agencies to engage (proposed)",
  warnings: "Warnings", warning_systems: "Warnings", occupational_rules: "Rules for heat at work", occupational_heat_rules: "Rules for heat at work", cooling: "Cooling and buildings", cooling_building_policy: "Cooling and buildings", cooling_and_building_policy: "Cooling and buildings",
  cooling_design_proposals: "Cooling design ideas (proposed)", finance_mechanisms: "Money for protection", finance: "Money for protection", local_finance_status: "Local finance", cost: "Costs", costs: "Costs", costing_next_step: "Costing: next step",
  equity_and_maladaptation: "Fairness and maladaptation risks", gaps: "Gaps in what we found", key_gaps: "Gaps in what we found", gaps_in_evidence_collected: "Gaps in what we found",
  entry_points: "Ways to help (proposed)", collaboration_entry_points_proposed: "Ways to help (proposed)", entry_point: "A place to start (proposed)", entry_point_proposed: "A place to start (proposed)",
  uncertainty: "Known, inferred, uncertain", known: "Known", inferred: "Inferred", uncertain: "Uncertain", scope: "Scope", evidence: "Evidence", sources: "Sources", basis: "Basis", note: "Note", design_tradeoffs_to_assess_proposed: "Trade-offs to assess (proposed)" };
const ORDER = ["heat_context", "plans_and_law", "plans_and_legal_basis", "plans", "official_plans_and_authority", "official_heat_plans", "official_heat_plan", "heat_plan_status", "legal_basis", "responsibilities", "agencies_responsible", "agencies_documented", "warnings", "warning_systems", "warning_system", "responsibility_map", "occupational_heat",
  "occupational_rules", "occupational_heat_rules", "cooling", "cooling_building_policy", "cooling_and_building_policy", "cooling_design_proposals", "cooling_design_options", "finance_mechanisms", "finance", "local_finance_status", "cost", "costs", "cost_reporting", "costing_next_step",
  "equity_and_maladaptation", "gaps", "key_gaps", "gaps_in_evidence_collected", "entry_points", "collaboration_entry_points_proposed", "entry_point", "entry_point_proposed", "collaboration_entry_points", "equity_and_delivery_checks", "selection_method", "research_limits", "uncertainty", "known", "inferred", "uncertain"];
const pretty = k => LABEL[k] || (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, " ").replace(/\bbdt\b/i, "BDT").replace(/\busd\b/i, "USD").replace(/\bwbgt\b/i, "WBGT");
const orderKeys = o => Object.keys(o).filter(k => !SKIP.test(k)).sort((x, y) => (ORDER.indexOf(x) + 1 || 999) - (ORDER.indexOf(y) + 1 || 999));
function countryPage(s) {
  const d = s.d, c = d.country, srcIdx = {}; (d.sources || []).forEach(x => { srcIdx[x.id] = x; });
  const isRef = o => o && typeof o === "object" && !Array.isArray(o) && (o.url || (o.id && srcIdx[o.id])) && Object.keys(o).length <= 6 && !o.text && !o.name && !o.proposal;
  const refLink = o => { const x = srcIdx[o.id] || o, t = x.title || x.label || o.label; return live(x.url) ? ext(x.url, plainNull(t || o.id || "source")) : t && x.url ? `${esc(plainNull(t))} (no longer online)` : ""; };
  const refsOf = arr => arr.map(x => typeof x === "string" ? (srcIdx[x] ? refLink({ id: x }) : /^https?:/.test(x) ? ext(x, x.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) : "") : isRef(x) ? refLink(x) : "").filter(Boolean);
  const empty = v => v == null || v === "" || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);
  function val(v, depth) {
    if (empty(v)) return "";
    if (typeof v === "boolean" || typeof v === "number") return depth ? `<span>${esc(v)}</span>` : "";
    if (typeof v === "string") return `<span>${esc(plainNull(v))}</span>`;
    if (Array.isArray(v)) {
      if (v.every(x => typeof x === "string" && !srcIdx[x] && !/^https?:/.test(x))) return `<ul>${v.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
      const refs = refsOf(v); if (refs.length && refs.length === v.length) return `<span class="sol-src">${refs.join(" · ")}</span>`;
      const items = v.map(x => isRef(x) ? (refLink(x) ? `<li class="sol-src">${refLink(x)}</li>` : "") : typeof x === "object" ? `<li>${obj(x, depth + 1)}</li>` : `<li>${esc(x)}</li>`).filter(Boolean);
      return items.length ? `<ul class="sol-list">${items.join("")}</ul>` : "";
    }
    if (isRef(v)) return `<span class="sol-src">${refLink(v)}</span>`;
    return obj(v, depth + 1);
  }
  function obj(o, depth) {
    const head = o.name || o.instrument || o.proposal || o.title || "";
    const st = o.status && D.EVIDENCE_STATUS[o.status] ? tag(o.status) + " " : "";
    const parts = orderKeys(o).filter(k => !["name", "instrument", "proposal", "title", "status", "url"].includes(k)).map(k => {
      const h = val(o[k], depth); if (!h) return "";
      if (/^(sources|evidence|basis)$/.test(k) && /sol-src/.test(h) && !/<ul/.test(h)) return h;
      if (k === "text") return `<span>${h}</span>`;
      if (/source_ids$/.test(k)) return /sol-src">[^<]/.test(h) ? `<span class="cty-kv"><b>Sources:</b> ${h}</span>` : "";
      return `<span class="cty-kv"><b>${esc(pretty(k))}:</b> ${h}</span>`;
    }).filter(Boolean);
    const url = o.url && live(o.url) && head ? ext(o.url, head) : "";
    return `${st}${head ? `<b>${url || esc(head)}</b>${parts.length ? " " : ""}` : ""}${parts.join(" ")}`;
  }
  const section = (k, v) => { const h = val(v, 0); return h ? `<section class="cty-s" id="${k}"><h2>${esc(pretty(k))}</h2><div class="cty-v">${h}</div></section>` : ""; };
  const blocks = orderKeys(c).filter(k => !/^(name|known|inferred|uncertain|scope)$/.test(k)).map(k => { const h = section(k, c[k]);
    // India's 2026 record and IMD's January outlook sit beside the measures they belong with (words shared with /el-nino/)
    return h && k === "heat_context" && s.slug === "india" ? h.replace(/<\/section>$/, () => `${require("./india-heat-record-text.js").html(esc, ext)}</section>`) : h; }).filter(Boolean);
  const kiu = (c.known || c.uncertain) ? `<section class="cty-s"><h2>Overall</h2><p><b>Known:</b> ${esc(c.known || "")}</p>${c.inferred ? `<p><b>Inferred:</b> ${esc(c.inferred)}</p>` : ""}<p><b>Uncertain:</b> ${esc(c.uncertain || "")}</p></section>` : "";
  const cityKeys = ci => orderKeys(ci).filter(k => k !== "name");
  const cities = (d.cities || []).length ? `<section class="cty-s" id="cities"><h2>Cities</h2><div class="cty-cities">${d.cities.map(ci => `<article class="cty-city"><h3>${esc(ci.name)}</h3>${cityKeys(ci).map(k => { const h = val(ci[k], 1); return h ? `<p><b>${esc(pretty(k))}:</b> ${h}</p>` : ""; }).join("")}</article>`).join("")}</div></section>` : "";
  const progs = (d.programmes || []).map(p => `<li>${obj(p, 1)}</li>`).filter(x => x !== "<li></li>").join("");
  const actors = (d.actors || []).filter(a => live(a.url)).map(a => `<li><b>${ext(a.url, a.name)}</b> <span>${esc(a.does || "")}</span></li>`).join("");
  const RFC = (() => { try { return require("./riskfin-data.js").layersByCountry[s.name] || []; } catch (e) { return []; } })();
  const RFL = { social: "Social protection", retain: "Budgets and reserves", anticipatory: "Anticipatory action", contingent: "Contingent finance", transfer: "Insurance, pools and bonds" };
  const rfSec = RFC.length ? `<section class="cty-s" id="paying-when-heat-strikes"><h2>Paying when heat strikes</h2><p>The layers of money we found for heat in ${esc(s.name)}, from the systems that reach people to risk shared with insurers: ${[...new Set(RFC.map(x => RFL[x.layer] || x.layer))].map(esc).join(", ")}. Each is shown with how it is released, how it reaches people, and what we could not find.</p><p><a href="/paying-when-heat-strikes/#country-${s.name.toLowerCase().replace(/[^a-z]+/g, "-")}">See ${esc(s.name)}, layer by layer <span aria-hidden="true">→</span></a></p></section>` : "";
  const all = [...blocks, rfSec, cities, (CHL.html[s.slug] || (() => ""))(), progs ? `<section class="cty-s" id="programmes"><h2>Programmes</h2><ul class="sol-list">${progs}</ul></section>` : "",
    actors ? `<section class="cty-s" id="actors"><h2>Who is working on it</h2><p class="sol-note">Listing does not imply partnership, endorsement or ranking.</p><ul class="cty-actors">${actors}</ul></section>` : "", kiu].filter(Boolean);
  const jump = all.map(b => { const m = b.match(/id="([^"]+)"><h2>(.*?)<\/h2>/); return m ? `<a href="#${m[1]}">${m[2]}</a>` : ""; }).filter(Boolean).join(" · ");
  const body = `
    <section class="sol-page cty">
      <div class="container">
        <p class="eyebrow eyebrow--break">Country snapshot</p>
        <h1 class="h2 tool-h1">${esc(s.name)}</h1>
        <p class="tool-lede">Heat, the plans and rules that shape protection, the organisations at work, and where a shared effort could help. Researched in October 2026.</p>
        <p class="sol-caveat"><b>How to read this.</b> Facts link to their sources; anything marked proposed or inferred is the researchers’ suggestion, not a commitment by anyone named. Gaps are gaps in what we found, not faults.</p>
        ${require("./el-nino-explainer-text.js").countryPromo(esc, s.slug)}
        <nav class="sol-jump" aria-label="On this page">${jump}</nav>
        ${all.join("\n        ")}
        <p class="tool-alt">Other snapshots: ${SNAPS.filter(x => x !== s).map(x => `<a href="/countries/${x.slug}/">${esc(x.name)}</a>`).join(" · ")} · <a href="/solutions/">Solutions library</a></p>
      </div>
    </section>`;
  return page({ slug: `countries/${s.slug}`, title: `${s.name}: heat country snapshot`, desc: `Extreme heat in ${s.name}: plans, warnings, rules at work, cooling, money for protection, cities, programmes and who is working on it.`, body });
}

fs.mkdirSync(path.join(ROOT, "solutions"), { recursive: true });
// one page per record; the card sits between markers so the checks and the API read exactly what the page shows
const UHT = require("./urban-heat-text.js");
// the record behind a page, for the short box above its card (tools/solution-glance.js); records added by the sx500 programme are read from their checked claims
const GL = require("./solution-glance.js"), RAW = require("./solution-starters.js").recs();
const SXBOX = Object.fromEntries(SR.sxPublished().map(x => [x.id, x]));
const glance = e => { const r = RAW[e.id], sx = SXBOX[e.id]; if (sx) return GL.html({ cost: { note: sx.rec.cost || "" } }, { esc, ext, tag, live, STATUS: D.EVIDENCE_STATUS, best: e.best, priced: false, claims: GL.restClaims(sx.shown, SXSRC, sx.rec.limits) }); return r ? GL.html(r, { esc, ext, tag, live, STATUS: D.EVIDENCE_STATUS, best: e.best, priced: !!(r.cost && (r.cost.upfront || r.cost.running || r.cost.upkeep)) }) : ""; };
const recPage = e => page({ slug: `solutions/${e.id}`, title: e.n, desc: e.s, body: `
    <section class="sol-page sol-rec"><div class="container">
      <p class="eyebrow eyebrow--break"><a href="/solutions/">Solutions library</a> · ${esc(e.l)}</p>
      <h1 class="h2 tool-h1">${esc(e.n)}</h1>
      <p class="tool-lede">${esc(e.s)}</p>
      ${glance(e)}
      <!--card-->${e.html.replace(/^<details class="sol"/, '<details class="sol" open')}<!--/card-->${UHT.recordNote(e.id)}
      <p class="sol-caveat"><b>How to read this.</b> A rapid evidence map, not a ranking. The label is the strongest kind of evidence found for this solution, not a score. Not medical, legal or engineering advice.</p>
      <p class="tool-alt"><a href="/solutions/">Back to the solutions library</a> · <a href="/solutions/all/">Every solution, page by page</a> · <a href="/solutions/#compare">Your shortlist</a></p>
    </div></section>`, script: `  <script type="application/json" id="sol-cities">${CITY_JSON}</script>
  <script src="/solutions/library-core.js?v=${V}"></script>
  <script src="/solutions/library.js?v=${V}"></script>
` });
const keep = new Set(ENTRIES.map(e => e.id));
for (const d of fs.readdirSync(path.join(ROOT, "solutions"), { withFileTypes: true })) { const f = path.join(ROOT, "solutions", d.name, "index.html"); if (d.isDirectory() && d.name !== "all" && !keep.has(d.name) && fs.existsSync(f) && fs.readFileSync(f, "utf8").includes("<!--card-->")) fs.rmSync(path.join(ROOT, "solutions", d.name), { recursive: true }); }
ENTRIES.forEach(e => { fs.mkdirSync(path.join(ROOT, "solutions", e.id), { recursive: true }); fs.writeFileSync(path.join(ROOT, "solutions", e.id, "index.html"), recPage(e)); });
// the directory: PER summaries a page, every page reachable without JavaScript
fs.rmSync(path.join(ROOT, "solutions", "all"), { recursive: true, force: true });
for (let n = 1; n <= DIR_PAGES; n++) {
  const dir = n === 1 ? path.join(ROOT, "solutions", "all") : path.join(ROOT, "solutions", "all", String(n));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page({ slug: n === 1 ? "solutions/all" : `solutions/all/${n}`, title: `Every solution, page ${n} of ${DIR_PAGES}`, desc: `Solutions library directory, page ${n} of ${DIR_PAGES}: each solution with its kind, the heat it suits, its evidence label and a one-line description.`, body: `
    <section class="sol-page"><div class="container">
      <p class="eyebrow eyebrow--break"><a href="/solutions/">Solutions library</a></p>
      <h1 class="h2 tool-h1">Every solution, page ${n} of ${DIR_PAGES}</h1>
      <p class="tool-lede">In the library’s order: passive cooling, active cooling, plans, work and money, then practices and operations. To search and filter, use the <a href="/solutions/">solutions library</a>.</p>
      <ol class="sol-sl" start="${(n - 1) * LC.PER + 1}">${ENTRIES.slice((n - 1) * LC.PER, n * LC.PER).map(summary).join("")}</ol>
      ${pager(n, dirUrl)}
    </div></section>` }));
}
// measures that work together: editorial pathways over published records, never counted (tools/solution-pathways.js)
{
  const PW = require("./solution-pathways.js"), byId = new Map(ENTRIES.map(e => [e.id, e]));
  const miss = PW.pathways.flatMap(p => p.layers.flatMap(l => l.ids)).filter(id => !byId.has(id));
  if (miss.length) throw new Error("solution-pathways.js names records the library does not publish: " + miss.join(", "));
  const dir = path.join(ROOT, "solutions", "together");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page({ slug: "solutions/together", title: "Measures that work together", desc: "Solutions from the library grouped by what each does in one setting, starting with schools: an editorial reading, not new solutions.", body: `
    <section class="sol-page"><div class="container">
      <p class="eyebrow eyebrow--break"><a href="/solutions/">Solutions library</a></p>
      <h1 class="h2 tool-h1">Measures that work together</h1>
      <p class="tool-lede">${esc(PW.intro)}</p>
      <aside class="cs-note cs-note--limit"><p class="cs-note__label">What this is not</p><p>${esc(PW.untested)}</p></aside>
      <section class="sol-group sst" id="start" aria-labelledby="start-h"><h2 id="start-h" class="sol-gh">${esc(ST.W.heading)}</h2><p class="sst__p">${esc(ST.W.intro)}</p>
        ${ST.sets().map(s => `<details class="sst__set" id="start-${s.id}"><summary>${esc(s.label)}</summary>${startIn(s, "/solutions/")}</details>`).join("\n        ")}
      </section><script>(function(){function o(){var d=location.hash.indexOf("#start-")===0&&document.getElementById(location.hash.slice(1));if(d){d.open=true;d.scrollIntoView()}}o();addEventListener("hashchange",o)})()</script>
      ${PW.pathways.map(p => `<section class="sol-group" id="${esc(p.id)}" aria-labelledby="pw-${esc(p.id)}">
        <h2 id="pw-${esc(p.id)}" class="sol-gh">${esc(p.name)}</h2>
        <p class="sol-gp">${esc(p.lede)}</p>
        ${p.layers.map((l, i) => `<h3 class="sol-pw-h">${i + 1}. ${esc(l.h)}</h3><p class="sol-gp">${esc(l.why)}</p>
        <ol class="sol-sl">${l.ids.map(id => summary(byId.get(id))).join("")}</ol>`).join("")}
        ${p.id === "schools" ? UHT.html.schools() : ""}
      </section>`).join("")}
      <p class="tool-alt"><a href="/solutions/">Back to the solutions library</a> · <a href="/solutions/all/">Every solution, page by page</a></p>
    </div></section>` }));
}
// the compact index the page script loads on demand, and the equity passages it loads only when that filter is used
const IDX = { v: 1, per: LC.PER, total, items: ENTRIES.map(({ html, l, ...e }) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== ""))), labels: Object.fromEntries(libs.map(l => [l.type, l.label])) };
fs.writeFileSync(path.join(ROOT, "solutions", "index.json"), JSON.stringify(IDX));
const EQP = {}; ENTRIES.forEach(e => { [...e.html.matchAll(/<li data-v="([^"]+)">([\s\S]*?)<\/li>/g)].forEach(m => { (EQP[e.id] = EQP[e.id] || {})[m[1]] = unesc(m[2].replace(/<[^>]+>/g, "")); }); });
fs.writeFileSync(path.join(ROOT, "solutions", "equity.json"), JSON.stringify(EQP));
fs.writeFileSync(path.join(ROOT, "solutions", "index.html"), page({ slug: "solutions", title: "Solutions library", desc: `${total} ways to protect people from extreme heat: passive cooling, active cooling, and the plans, rules and money that make it last, with evidence, costs and what each depends on.`, body, script }));
// India: point from its official plans to the heat action plan archive (research/india-hap-archive/), counted from the catalogue
function withHapArchive(html) {
  const A = require("./hap-archive.js").load(), C = A.counts;
  const line = `<p class="cty-note"><b>Every plan on file:</b> the <a href="/resources/heat-action-plans/india/">India heat action plan archive</a> lists ${C.total} verified documents (${C.type.HAP || 0} standalone heat action plans, ${C.type.EMBEDDED_HEAT_HEALTH_PLAN || 0} heat-health plans inside wider climate-and-health plans, ${C.type.NATIONAL_PLAN || 0} national plan and ${C.type.GUIDANCE || 0} guidance documents), with a link to each PDF.</p>`;
  return html.replace(/(<h2[^>]*>Official plans and authority<\/h2>)/, `$1${line}`);
}
SNAPS.forEach(s => { fs.mkdirSync(path.join(ROOT, "countries", s.slug), { recursive: true }); fs.writeFileSync(path.join(ROOT, "countries", s.slug, "index.html"), s.slug === "india" ? withHapArchive(countryPage(s)) : countryPage(s)); });
fs.mkdirSync(path.join(ROOT, "countries"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "countries", "index.html"), page({ slug: "countries", title: "Country snapshots", desc: "Heat country snapshots for Bangladesh, India, Indonesia, Nepal, the Philippines, Sri Lanka and Thailand.", body: `
    <section class="sol-page"><div class="container"><p class="eyebrow eyebrow--break">Country snapshots</p><h1 class="h2 tool-h1">Heat, country by country.</h1>
      <p class="tool-lede">Plans and law, warnings, rules at work, cooling, money, cities, programmes and who is working on it. Researched in October 2026.</p>
      <ul class="cty-index">${SNAPS.map(s => `<li><a href="/countries/${s.slug}/"><b>${esc(s.name)}</b><span>${(s.d.cities || []).map(c => c.name).join(", ")}</span></a></li>`).join("")}</ul>
      <p class="tool-alt"><a href="/solutions/">Solutions library</a> · <a href="/sources/">All sources</a></p></div></section>` }));
require("./site-counts.js")({ solutions: total, countries: SNAPS.length });
console.log(`solutions: ${total} (${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ")}), ${SNAPS.length} country snapshots${Object.keys(STATUS).length ? "" : " (no link-status.json yet: all links kept)"}`);
