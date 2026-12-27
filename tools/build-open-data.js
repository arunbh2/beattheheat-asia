// Common Shade: /sources/open-data/ ("Open data feeds"): the keyless open-data feeds in data/live/ (fetched by
// tools/open-data/run.js on .github/workflows/open-data.yml), each with its source, licence, date fetched, what it misses
// and a plain table; "Background figures from open data" on each country snapshot (between <!--od-ctx--> markers, safe to
// rerun); and md() for llms-full.txt. Countries are listed alphabetically and never ranked. A feed whose last fetch failed
// keeps its last good copy and says so. The heat warnings section is refreshed in the browser from the same-origin
// /data/live/wmo-warnings.json by sources/open-data/warnings.js; without JavaScript the copy from the build shows.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), LIVE = path.join(ROOT, "data", "live"), SITE = require("./site-origin.js").SITE;
const { FEEDS, REGIONS } = require("./open-data/feeds.js");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = iso => { if (!iso) return "not yet fetched"; const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const load = () => Object.fromEntries(Object.keys(FEEDS).map(k => { const f = path.join(LIVE, `${k}.json`); return [k, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null]; }));
const C = REGIONS.countries.slice().sort((a, b) => a.name.localeCompare(b.name));
const fmt = (v, unit) => v == null ? "not found" : `${Number(v).toLocaleString("en-GB", { maximumFractionDigits: 1 })}${unit === "%" || /^% /.test(unit) ? "%" : ""}`;

const T = {
  title: "Open data feeds",
  lede: "Health, work, electricity and sunshine figures for the countries and cities Common Shade covers, and official heat warnings, read on a schedule from open public sources. Each shows where it comes from, when it was fetched and what it misses.",
  rules: [
    "Each feed is read from its publisher's free public interface on a schedule; no account or key is used.",
    "When a fetch fails, the last good copy stays and is marked with the date it was fetched.",
    "Countries appear in alphabetical order. The figures are national or modelled context, not a measure of heat risk, and they are never ranked.",
    "Each figure keeps its own year; years differ between countries and are never mixed into one total."
  ],
  here: "Background figures from open data",
  hereLede: "National context from open public sources, each with its year. They describe the country, not heat risk, and not any city or group within it."
};

function tableFor(key, D) {
  const ind = D.indicators || [], rows = D.data || [];
  if (key === "ilostat-informal") {
    const cell = (c, s) => { const r = rows.find(x => x.iso3 === c.iso3 && x.series === s); return r ? `${fmt(r.value, "%")} <span class="hx-src">(${r.year})</span>` : "not found"; };
    return { head: ["Country", "All workers", "Women", "Men"], body: C.map(c => [c.name, cell(c, "SEX_T"), cell(c, "SEX_F"), cell(c, "SEX_M")]) };
  }
  if (key === "nasa-power") return { head: ["City", "Country", `${ind[0].label} (${ind[0].unit}), yearly average`, "Sunniest month (average)"],
    body: rows.slice().sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name)).map(r => [r.name, r.country, String(r.annual), `${MONTHS[r.peak_month - 1]} (${r.peak})`]) };
  return { head: ["Country", ...ind.map(i => `${i.label} (${i.unit})`)], body: C.map(c => [c.name, ...ind.map(i => { const r = rows.find(x => x.iso3 === c.iso3 && x.series === i.code);
    return r ? `${fmt(r.value, i.unit)}${r.low != null ? ` <span class="hx-src">(range ${fmt(r.low, i.unit)} to ${fmt(r.high, i.unit)})</span>` : ""} <span class="hx-src">(${r.year})</span>` : "not found"; })]) };
}
// OpenStreetMap counts are read on each city's own page, never side by side: this lists the cities alphabetically
function osmList(D, esc) {
  const cities = require("../data/core/LIVE_CITIES.json").slice().sort((a, b) => a.name.localeCompare(b.name));
  const has = new Set(((D && D.data) || []).map(r => r.city));
  return `<p>Each city's counts are shown on its own page, with what they miss and how to add what is missing; they are not set side by side, because tagging differs from place to place.</p><ul class="he-list fo-cities">${cities.map(c => `<li><a href="/cities/${esc(c.id)}/#open-map">${esc(c.name)}</a>${has.has(c.id) ? "" : " (not read yet)"}</li>`).join("")}</ul>`;
}
function warningsHTML(D, esc) {
  if (!D) return `<p>Not yet fetched.</p>`;
  const list = D.data.length ? `<ul class="he-list">${D.data.map(w => `<li><b>${esc(w.country)}</b>: ${esc(w.headline || w.event)}${w.area ? ` (${esc(w.area)})` : ""}; until ${esc(w.expires || "not stated")}</li>`).join("")}</ul>`
    : `<p>No heat warning from a service in the region was in force in the register at the last check.</p>`;
  return `${list}<p class="hx-src">Services in the region with any warning in the register at the last check: ${D.services.length ? D.services.map(s => `${esc(s.country)} (${esc(s.service)})`).join(", ") : "none"}. Content last changed ${esc(day(D._meta.fetched_at))}.</p>`;
}

module.exports = function buildOpenData({ page, write, esc, hero, V }) {
  const L = load();
  const metaLine = (k, D) => `<p class="hx-src">Source: <a href="${esc(FEEDS[k].url)}" rel="noopener" target="_blank">${esc(FEEDS[k].source)}<span class="visually-hidden"> (opens in a new tab)</span></a>. Licence: ${esc(FEEDS[k].licence)}. Read ${esc(FEEDS[k].cadence)}; content last changed ${esc(day(D && D._meta.fetched_at))}.${D && D._meta.stale ? ` <b>The last fetch failed; this is the copy fetched ${esc(day(D._meta.fetched_at))}.</b>` : ""} <a href="/data/live/${esc(k)}.json">JSON</a></p>`;
  const table = (k, D) => { const t = tableFor(k, D); return `<div class="fo-tablewrap" role="region" aria-label="${esc(FEEDS[k].title)}" tabindex="0"><table class="fo-table"><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.body.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((v, i) => `<td data-label="${esc(t.head[i + 1])}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; };
  const sec = k => { const D = L[k], F = FEEDS[k];
    return `<section class="cty-s" id="${esc(k)}"><h2>${esc(F.title)}</h2><div class="cs-note cs-note--limit"><p class="cs-note__label">What it misses</p><p>${esc(F.coverage)}</p></div>
      ${k === "wmo-warnings" ? `<div data-od-warnings aria-live="polite">${warningsHTML(D, esc)}</div>` : k === "osm-places" ? osmList(D, esc) : D ? table(k, D) : "<p>Not yet fetched.</p>"}${metaLine(k, D)}</section>`; };
  const body = `${hero("Sources", esc(T.title), esc(T.lede))}
  <div class="container hx-ins"><section class="cty-s"><ul class="he-list">${T.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
    <p><a href="#wmo-warnings">Heat warnings</a> · <a href="#who-gho">Health</a> · <a href="#ilostat-informal">Informal work</a> · <a href="#worldbank">Electricity, older people and cities</a> · <a href="#nasa-power">Sunshine by city</a> · <a href="#osm-places">Open maps by city</a> · <a href="/sources/">All sources</a></p></section>
  ${["wmo-warnings", "who-gho", "ilostat-informal", "worldbank", "nasa-power", "osm-places"].map(sec).join("")}</div>`;
  write("sources/open-data", page("sources/open-data", `${T.title}: Sources`, T.lede, body, `<script src="/sources/open-data/warnings.js?v=${V}" defer></script>`));
  console.log(`open data: ${Object.values(L).filter(Boolean).length} feeds (${Object.entries(L).filter(([, d]) => d && d._meta.stale).map(([k]) => k).join(", ") || "none"} stale)`);
};

// the country block: one row per figure, each with its year and a link to the feed
module.exports.context = function context(esc) {
  const L = load(); let n = 0;
  for (const c of REGIONS.countries) {
    const file = path.join(ROOT, "countries", c.slug, "index.html"); if (!fs.existsSync(file)) continue;
    let h = fs.readFileSync(file, "utf8").replace(/\n?\s*<!--od-ctx-->[\s\S]*?<!--\/od-ctx-->/, ""); const at = h.lastIndexOf("</main>"); if (at < 0) continue;
    const items = [];
    for (const k of ["who-gho", "worldbank"]) { const D = L[k]; if (!D) continue; for (const i of D.indicators) { const r = D.data.find(x => x.iso3 === c.iso3 && x.series === i.code); if (r) items.push(`<li>${esc(i.label)}: ${fmt(r.value, i.unit)}${/%/.test(i.unit) ? "" : ` ${esc(i.unit)}`} (${r.year}) <span class="hx-src">${esc(FEEDS[k].source.split(",")[0])}</span></li>`); } }
    const I = L["ilostat-informal"]; if (I) { const t = I.data.find(x => x.iso3 === c.iso3 && x.series === "SEX_T"), f = I.data.find(x => x.iso3 === c.iso3 && x.series === "SEX_F"), m = I.data.find(x => x.iso3 === c.iso3 && x.series === "SEX_M");
      if (t) items.push(`<li>Informal employment as a share of all employment: ${fmt(t.value, "%")}${f && m ? `; women ${fmt(f.value, "%")}, men ${fmt(m.value, "%")}` : ""} (${t.year}) <span class="hx-src">ILOSTAT</span></li>`); }
    const block = `\n  <!--od-ctx--><section class="container hub" aria-label="${esc(T.here)}"><p class="hub-p"><b>${esc(T.here)}.</b> ${esc(T.hereLede)}</p>${items.length ? `<ul class="he-list">${items.join("")}</ul>` : "<p>Not yet fetched.</p>"}<p class="sol-caveat"><a href="/sources/open-data/">Open data feeds: sources, dates and what they miss</a></p></section><!--/od-ctx-->`;
    fs.writeFileSync(file, h.slice(0, at) + block + "\n" + h.slice(at)); n++;
  }
  return n;
};

module.exports.md = function md() {
  const L = load(), out = [`### ${T.title}`, "", `${SITE}/sources/open-data/`, "", T.lede, "", ...T.rules.map(r => `- ${r}`), ""];
  for (const [k, F] of Object.entries(FEEDS)) { const D = L[k]; out.push(`#### ${F.title}`, "", `Source: ${F.source} (${F.url}). Licence: ${F.licence}. Read ${F.cadence}; content last changed ${day(D && D._meta.fetched_at)}${D && D._meta.stale ? " (the last fetch failed; this is the earlier copy)" : ""}. What it misses: ${F.coverage} Data: ${SITE}/data/live/${k}.json`, "");
    if (!D) continue;
    if (k === "wmo-warnings") { out.push(D.data.length ? D.data.map(w => `- ${w.country}: ${w.headline || w.event} (until ${w.expires})`).join("\n") : "No heat warning from a service in the region was in force in the register at the last check.", ""); continue; }
    const t = tableFor(k, D); out.push(...t.body.map(r => `- ${r[0]}: ${r.slice(1).map((v, i) => `${t.head[i + 1]} ${v.replace(/<[^>]+>/g, "")}`).join("; ")}`), ""); }
  return out.join("\n");
};
module.exports.T = T; module.exports.load = load; module.exports.tableFor = tableFor;
