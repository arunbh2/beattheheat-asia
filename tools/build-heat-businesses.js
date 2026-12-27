// Common Shade: /heat-economy/businesses/ (the list, its filters and "What the market has not built yet"), one page
// per business (/heat-economy/businesses/<id>/), and the downloads businesses.csv and businesses.json. Called by
// tools/build-economy.js with its page helpers, so the section keeps the heat economy's shell, classes and words.
// Records: tools/heat-businesses.js (wave records show only when their staged source passed). Words: heat-businesses-text.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const HB = require("./heat-businesses.js"), X = require("./heat-businesses-text.js");
const ROOT = path.join(__dirname, "..");
const COUNTRY_PAGE = Object.fromEntries(fs.readdirSync(path.join(ROOT, "countries"), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).map(s => [{ bangladesh: "BD", india: "IN", indonesia: "ID", nepal: "NP", philippines: "PH", "sri-lanka": "LK", thailand: "TH" }[s], s]).filter(([c]) => c));
module.exports = function build(H) {
  const { esc, ext, f, p, segName, plainSeg, loopLinks, shell, write, csv, PL, INC, SUITS, search, sel, FILTER, qtext } = H;
  const L = HB.load(), BIZ = L.public, T = X.T, cname = X.cname;
  // the site's own voice on these pages: the October researchers' notes keep their wording in the downloads
  const tidy = t => H.tidy(t).replace(/\b(\w+(?:, \w+)* and \w+) must be\b/g, "$1 need to be").replace(/\bmust be\b/g, "needs to be").replace(/\bmust\b/g, "needs to").replace(/\bshould\b/g, "could");
  const nAsia = BIZ.filter(HB.inAsia).length;
  const segs = PL.shelves.flatMap(x => x[1]).filter(id => L.bySeg[id] && L.bySeg[id].length);
  const ctys = Object.keys(L.byCountry).sort((a, b) => cname(a).localeCompare(cname(b)));
  const price = b => { const x = b.price || {}; return x.local != null && x.currency ? `${x.local} ${x.currency}${x.year ? ` (${x.year})` : ""}` : T.noPrice; };
  // reach shows only as published, with a source and a date; the October researchers' notes on where a business works are not reach
  const reachShown = b => { const r = b.reach || {}; return !!(r.text && r.source && r.date && !/^Not found|^The reviewed source identifies/.test(r.text)); };
  const reach = b => reachShown(b) ? `${tidy(b.reach.text)} (${b.reach.date})` : T.notFound;
  const priceShown = b => (b.price || {}).local != null && b.price.currency;
  const evid = b => (b.evidence || []).some(e => e.kind && e.kind !== "claimed") ? "Includes a source beyond the company's own description." : T.claimed;
  const srcs = b => [...new Map((b.evidence || []).filter(e => e.source && e.source.url).map(e => [e.source.url, e.source])).values()].slice(0, 3);
  const attrs = b => `data-segment="${esc(b.segment)}" data-kind="${esc(b.kind || "")}" data-asia="${HB.inAsia(b) ? "1" : ""}" data-country="${esc(HB.countries(b).join(" ").toLowerCase())}" data-payer="${esc(b.payer || "")}" data-stage="${esc(b.stage || "")}" data-low="${HB.reachesLow(b) ? "1" : ""}"`;
  const card = b => { const c = HB.countries(b), src = srcs(b)[0], beyond = (b.evidence || []).some(e => e.kind && e.kind !== "claimed");
    return `<details class="sol he-card" id="${esc(b.id)}" ${attrs(b)} data-q="${qtext(b.name, b.product, segName(b.segment), c.map(cname))}">
      <summary><span class="sol-h">${esc(b.name)}</span><span class="sol-tags"><span class="sol-clim">${esc(T.kind[b.kind] || "")}</span>${c.length ? `<span class="sol-clim">${esc(c.map(cname).slice(0, 4).join(", "))}${c.length > 4 ? " and more" : ""}</span>` : ""}</span><span class="sol-sum">${esc(tidy(b.product))}</span></summary>
      <div class="sol-body">
        ${f("Who buys it", p(tidy(b.customer)))}${f("Who uses it", p(tidy(b.user)))}${b.payer ? f("Who pays", p(T.payer[b.payer])) : ""}${priceShown(b) ? f("Price", p(price(b))) : ""}${reachShown(b) ? f("Reach", p(reach(b))) : ""}${beyond ? f("Evidence", p(evid(b))) : ""}
        ${src ? `<p class="sol-src">${ext(src.url, src.label)}</p>` : ""}
        <p class="sol-go"><a href="/heat-economy/businesses/${esc(b.id)}/">Full record: price, reach, evidence, risks</a> · <a href="#q-${esc(b.segment)}">Questions to ask</a></p>
      </div>
    </details>`; };
  const G = X.gaps(segName);
  const gapView = `<section class="cty-s" id="not-built" aria-labelledby="not-built-h"><h2 id="not-built-h">${esc(T.gap.h)}</h2>
          <p class="he-intro">${esc(T.gap.lede)}</p>
          <div class="he-segs">
            <article class="he-seg"><h3>${esc(T.gap.segH)}</h3><ul class="he-checklist">${G.segs.map(s => `<li><b>${esc(s.name)}</b>: ${s.n ? `${s.n} listed` : esc(T.gap.none)}.${s.searched ? ` <span class="he-small">${esc(s.searched)}</span>` : ""}</li>`).join("")}</ul></article>
            <article class="he-seg"><h3>${esc(T.gap.ctyH)}</h3><ul class="he-checklist">${G.ctys.map(c => `<li><b>${esc(c.name)}</b>: ${c.n ? `${c.n} listed` : esc(T.gap.none)}.${c.searched ? ` <span class="he-small">${esc(c.searched)}</span>` : ""}</li>`).join("")}</ul></article>
          </div>
          <p class="he-go"><a href="/heat-economy/opportunities/">${esc(T.gap.ideas)}</a> · <a href="/join/">${esc(T.gap.tell)}</a> · <a href="/heat-economy/money/">Funding and support</a></p></section>`;
  const opts = (key, label, list) => sel(key, label, [label === "Country" ? "Any country" : label === "Who pays" ? "Any payer" : "Any stage", ...list]);
  const page = shell("businesses", "The heat economy · Businesses", `${BIZ.length} businesses offering <br>protection from heat.`, esc(T.lede(nAsia)),
    `<p class="he-intro">${esc(T.frame)} <a href="#not-built">${esc(T.gap.h)}</a>.</p>
        <div class="sol-bar" role="search">
          ${search("For example: fan, cold room, roof, insurance, India")}
          ${sel("segment", "Kind of protection", ["Any kind", ...segs.map(id => [id, `${segName(id)} (${L.bySeg[id].length})`])])}
          ${opts("country", "Country", ctys.map(c => [c.toLowerCase(), `${cname(c)} (${L.byCountry[c].length})`]))}
          ${sel("kind", "Type of business", ["Any type", ...Object.entries(T.kind).filter(([k]) => BIZ.some(b => b.kind === k))])}
          ${opts("payer", "Who pays", Object.entries(T.payer).filter(([k]) => BIZ.some(b => b.payer === k)))}
          ${opts("stage", "Stage", Object.entries(T.stage).filter(([k]) => BIZ.some(b => b.stage === k)))}
          <label class="he-check"><input type="checkbox" data-filter="asia" value="1"> <span>Works in South or Southeast Asia</span></label>
          <label class="he-check"><input type="checkbox" data-filter="low" value="1"> <span>${esc(T.low)} (${BIZ.filter(HB.reachesLow).length})</span></label>
          <p class="sol-count" id="he-count" role="status" aria-live="polite"></p>
        </div>
        ${segs.map(id => { const pl = plainSeg(id); return `<section class="sol-group he-group" aria-labelledby="g-${id}"><h2 class="sol-gh" id="g-${id}">${esc(segName(id))} <span>${L.bySeg[id].length}</span></h2>
          <p class="sol-gp">${esc(pl.what || "")}</p>
          ${(pl.check || []).length ? `<div class="he-askbox" id="q-${id}"><b>Ask before buying:</b><ul>${pl.check.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${INC.T.seg[id] ? `<p><b>${esc(INC.T.leftOut)}:</b> ${esc(INC.T.seg[id])}</p>` : ""}</div>` : ""}
          ${L.bySeg[id].slice().sort((a, b) => a.name.localeCompare(b.name)).map(card).join("\n")}</section>`; }).join("\n")}
        <p class="sol-none" id="he-none" hidden>${esc(T.empty)} <a href="/heat-economy/opportunities/">${esc(T.gap.ideas)}</a> · <a href="/join/">${esc(T.gap.tell)}</a></p>
        ${gapView}
        <p class="tool-alt">Know a business we have missed? <a href="/join/">Tell us</a>. Download every record: <a href="/heat-economy/data/businesses.csv" download>spreadsheet (CSV)</a> · <a href="/heat-economy/data/businesses.json" download>data (JSON)</a>.</p>`);
  write("heat-economy/businesses", T.title, `${BIZ.length} businesses offering protection from extreme heat, ${nAsia} working in South or Southeast Asia, with who pays, who could be left out and what to ask before buying.`, page, FILTER("he-count", "businesses"));

  // ---- one page per business ----
  const orgs = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "ORGANISATIONS.json"), "utf8")); } catch (e) { return []; } })();
  const orgList = Array.isArray(orgs) ? orgs : (orgs.items || orgs.data || []);
  const nm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const orgFor = b => orgList.find(o => o && o.name && nm(o.name).length > 3 && (nm(o.name) === nm(b.name) || nm(o.name) === nm(b.name.split(" - ")[0])));
  for (const b of BIZ) {
    const c = HB.countries(b), pl = plainSeg(b.segment), org = orgFor(b);
    const trade = Object.entries(b.tradeoffs || {}).filter(([, v]) => v).map(([k, v]) => `<li><b>${esc(X.TRADE[k] || k)}:</b> ${esc(tidy(v))}</li>`).join("");
    const conn = [
      ...c.filter(x => COUNTRY_PAGE[x]).map(x => `<a href="/countries/${COUNTRY_PAGE[x]}/">${esc(cname(x))}: country snapshot</a>`),
      `<a href="/heat-economy/businesses/#g-${esc(b.segment)}">Other businesses: ${esc(segName(b.segment))}</a>`,
      ...(org ? [`<a href="/heat-network/#${esc(org.id)}">${esc(org.name)} in the heat network</a>`] : []),
      `<a href="/heat-economy/opportunities/">Ideas for businesses and services</a>`, `<a href="/heat-economy/money/">Funding and support</a>`];
    const body = shell("businesses", `The heat economy · ${segName(b.segment)}`, esc(b.name), esc(tidy(b.product)),
      `<p class="he-intro">${esc(T.frame)}</p>
        <section class="cty-s"><h2>At a glance</h2><div class="sol-body">
          ${f("Type of business", p(T.kind[b.kind] || ""))}${f("Kind of protection", p(segName(b.segment)))}${f("Where", p(c.map(cname).join(", ")))}${b.hq_country ? f("Based in", p(cname(b.hq_country))) : ""}
          ${f("Who buys it", p(tidy(b.customer)))}${f("Who uses it", p(tidy(b.user)))}${b.payer ? f("Who pays", p(T.payer[b.payer])) : ""}
          ${f("How it is sold", p(tidy(b.business_model)))}${f("Price", p(price(b)))}${f("Reach", p(reach(b)))}${SUITS[b.suits] ? f("Climate", p(SUITS[b.suits])) : ""}
          ${(b.loops || []).length ? f("Can help break", `<p>${loopLinks(b.loops)}</p>`) : ""}
          ${live(b.url) ? f("Website", `<p>${ext(b.url, b.url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</p>`) : ""}
        </div></section>
        <section class="cty-s"><h2>${esc(T.page.evidence)}</h2><ul class="he-checklist">${(b.evidence || []).map(e => `<li>${esc(tidy(e.text))}${e.source && e.source.url ? ` <span class="he-small">${ext(e.source.url, e.source.label || "Source")}</span>` : ""}</li>`).join("")}</ul>
          <p class="he-small">${esc(T.claimed)} Checked ${esc(b.last_checked || "")}.</p></section>
        <section class="cty-s"><h2>${esc(T.page.help)}</h2>${p(tidy(b.link_it_cuts))}<h3>${esc(T.page.limits)}</h3>${p(tidy(b.risks))}${trade ? `<h3>${esc(T.page.trade)}</h3><ul class="he-checklist">${trade}</ul>` : ""}</section>
        <section class="cty-s"><h2>${esc(T.ask)}</h2>${(pl.check || []).length ? `<ul class="he-checklist">${pl.check.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          ${INC.T.seg[b.segment] ? `<p class="he-k"><b>${esc(T.page.leftOut)}:</b> ${esc(INC.T.seg[b.segment])}</p>` : ""}<p class="he-small">${esc(INC.T.editorial)}</p></section>
        <section class="cty-s"><h2>${esc(T.page.connections)}</h2><p class="he-go">${conn.join(" · ")}</p></section>
        <p class="tool-alt"><a href="/heat-economy/businesses/#${esc(b.id)}">← ${esc(T.page.back)}</a></p>`);
    write(`heat-economy/businesses/${b.id}`, `${b.name}: ${segName(b.segment).toLowerCase()}`, `${tidy(b.product)}`.slice(0, 300), body);
  }
  // remove pages of records no longer public (a held record never keeps an old page)
  const keep = new Set(BIZ.map(b => b.id)), dir = path.join(ROOT, "heat-economy", "businesses");
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) if (d.isDirectory() && !keep.has(d.name)) fs.rmSync(path.join(dir, d.name), { recursive: true, force: true });

  // ---- downloads ----
  const loopNames = H.loopNames;
  csv("businesses", ["Business", "Id", "Kind of protection", "Type of business", "Headquarters", "Countries", "Works in South or Southeast Asia", "What it offers", "Business model", "Who buys it", "Who uses it", "Who pays", "Price (local)", "Currency", "Price year", "Reach", "Reach date", "Groups served, as the source shows", "Climate", "Reach to lowest-income households (researchers' note)", "Cycles it can help break", "How it could help (researchers' note)", "Risks and limits (researchers' note)", "Website", "Source", "Checked", "Research wave", "Page"],
    BIZ.map(b => [b.name, b.id, segName(b.segment), T.kind[b.kind] || b.kind, cname(b.hq_country), HB.countries(b).map(cname), HB.inAsia(b) ? "yes" : "no", b.product, b.business_model, b.customer, b.user, T.payer[b.payer] || "", (b.price || {}).local, (b.price || {}).currency, (b.price || {}).year, (b.reach || {}).text, (b.reach || {}).date || "", (b.serves || []).map(s => s.group), SUITS[b.suits] || "", b.reaches_poorest_why, loopNames(b.loops), b.link_it_cuts, b.risks, b.url, ((b.evidence || [])[0] || {}).source ? b.evidence[0].source.url : "", b.last_checked || (b.reach || {}).date || "", b.wave || "2026-10", `${ORIGIN.SITE}/heat-economy/businesses/${b.id}/`]));
  const latest = BIZ.map(b => b.last_checked || "").sort().pop();
  fs.writeFileSync(path.join(ROOT, "heat-economy", "data", "businesses.json"), JSON.stringify({
    title: T.title, version: `2.${BIZ.length}`, records_checked_up_to: latest, licence: "CC BY 4.0, with a link to Common Shade",
    note: "Companies describe their own products; nothing is tested by Common Shade. Being listed is not a recommendation. A missing value means not found in the sources read.",
    count: BIZ.length, records: BIZ.map(b => { const o = Object.assign({}, b); delete o.sources; o.page = `${ORIGIN.SITE}/heat-economy/businesses/${b.id}/`; return o; })
  }, null, 1) + "\n");
  console.log(`businesses: ${BIZ.length} listed (${L.waves.length - L.held.length} from the December waves), ${L.held.length} held back${L.held.length ? ": " + L.held.slice(0, 12).map(h => h.id).join(", ") + (L.held.length > 12 ? " and more" : "") : ""}`);
  return { n: BIZ.length, nAsia };
  function live(u) { return H.live(u); }
};
// "Businesses offering protection here" on country and city pages (between <!--hb-ctx--> markers, safe to rerun).
// A city page shows its country's records: no record names a city, and the block says so.
const CITY_COUNTRY = { ahmedabad: "IN", bangkok: "TH", bengaluru: "IN", bhubaneswar: "IN", chattogram: "BD", chennai: "IN", chiangmai: "TH", colombo: "LK", delhi: "IN", dhaka: "BD", hanoi: "VN", hochiminh: "VN", hyderabad: "IN", jakarta: "ID", kathmandu: "NP", kolkata: "IN", manila: "PH", mumbai: "IN", phnompenh: "KH", quezoncity: "PH", singapore: "SG", surabaya: "ID" };
module.exports.context = function context() {
  const L = HB.load(), T = X.T, esc = x => String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pages = [...Object.entries(COUNTRY_PAGE).map(([c, slug]) => [`countries/${slug}`, c, false]), ...Object.entries(CITY_COUNTRY).map(([slug, c]) => [`cities/${slug}`, c, true])];
  for (const [slug, c, city] of pages) {
    const file = path.join(ROOT, slug, "index.html"); if (!fs.existsSync(file)) continue;
    let h = fs.readFileSync(file, "utf8").replace(/\n?\s*<!--hb-ctx-->[\s\S]*?<!--\/hb-ctx-->/, ""); const at = h.lastIndexOf("</main>"); if (at < 0) continue;
    const list = (L.byCountry[c] || []).slice().sort((a, b) => a.name.localeCompare(b.name)), cn = X.cname(c);
    const inner = list.length ? `<details><summary>${list.length} ${list.length === 1 ? "business works" : "businesses work"} in ${esc(cn)}</summary><ul class="hx-links">${list.map(b => `<li><a href="/heat-economy/businesses/${esc(b.id)}/">${esc(b.name)}</a> <span class="he-small">${esc(T.kind[b.kind] || "")}</span></li>`).join("")}</ul></details>`
      : `<span>${esc(T.gap.none)} for ${esc(cn)}.${T.searched[c] ? " " + esc(T.searched[c]) : ""}</span>`;
    const note = `${city ? `No record names this city; these are listed for ${esc(cn)} as a whole. ` : ""}Companies describe their own products; being listed is not a recommendation. A short list describes the records gathered so far, not the market.`;
    const block = `\n  <!--hb-ctx--><section class="container hub" aria-label="${esc(T.here)}"><p class="hub-p"><b>${esc(T.here)}.</b> ${esc(T.hereLede)}</p>${inner}<p class="sol-caveat">${note} <a href="/heat-economy/businesses/?country=${c.toLowerCase()}">See them with filters</a> · <a href="/heat-economy/businesses/#not-built">What the market has not built yet</a></p></section><!--/hb-ctx-->`;
    fs.writeFileSync(file, h.slice(0, at).replace(/\s*$/, "") + block + "\n  " + h.slice(at));
  }
};
