#!/usr/bin/env node
// Common Shade: the public heat pulse. A weekly, keyless reading of public attention to heat, written to
// data/live/heat-pulse.json. Two open sources, read with plain fetch (no account, key or package):
//   - GDELT 2.0 DOC API: news articles per covered city that mention heat, last 7 days against the 7 before, and how many
//     of their headlines touch four themes (power and cooling, health, work and school, water and the built place).
//     Counts only: no headline, link, outlet or name is kept.
//   - Wikimedia pageviews: views of the heat articles (heat wave, heat stroke, wet-bulb temperature, oral rehydration)
//     in each language edition, found through the English articles' interlanguage links, so no title is typed. A language
//     edition is read worldwide; it is never presented as a city's figure.
// Cities come from data/core/LIVE_CITIES.json and are listed alphabetically; nothing is ranked or scored.
// Not built (each needs an account or key): Reddit (its Data API needs registered OAuth access) and YouTube (needs an API key).
// Like tools/open-data/run.js, a failed run keeps the last good file marked stale, and a run with nothing new writes nothing.
//   node tools/heat-pulse/run.js            collect and write
//   node tools/heat-pulse/run.js --dry-run  collect and print, write nothing
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), OUT = path.join(ROOT, "data", "live", "heat-pulse.json");
const UA = "CommonShade-heat-pulse/1.0 (+https://beattheheat.asia/sources/open-data/)";

const SEEDS = ["Heat_wave", "Heat_stroke", "Wet-bulb_temperature", "Oral_rehydration_therapy"];
// language editions for the covered countries' main languages (Wikipedia codes); English is read too
const LANGS = ["en", "bn", "gu", "hi", "id", "km", "kn", "mr", "ne", "or", "si", "ta", "te", "th", "tl", "vi"];
const THEMES = {
  power_and_cooling: /\b(power cuts?|outages?|blackouts?|electricity|load.?shedding|air.?condition\w*|cooler|fans?|grid|transformers?)\b/i,
  health: /\b(heat.?stroke|sunstroke|dehydrat\w*|hospital\w*|clinics?|deaths?|died|illness|doctors?|elderly|pregnan\w*)\b/i,
  work_and_school: /\b(schools?|classes|closures?|closed|workers?|labou?r\w*|construction|farmers?|shifts?|wages?|working hours)\b/i,
  water_and_place: /\b(water (shortage|crisis|supply)|tankers?|drought|trees?|shade|roofs?|slums?|settlements?)\b/i
};
const GDELT_TERMS = '(heatwave OR "heat wave" OR "extreme heat" OR "heat stress")';

const MIN_FOR_PERCENT = 20;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const day = d => d.toISOString().slice(0, 10);
const DEADLINE = Date.now() + 20 * 60000; // stop asking well inside the workflow's time limit
async function get(url, tries = 2) {
  let last;
  for (let i = 0; i < tries; i++) {
    if (Date.now() > DEADLINE) throw new Error("time budget for this run used up");
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(45000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status} from ${new URL(url).host}`);
      const t = await r.text();
      try { return JSON.parse(t); } catch { throw new Error(`not JSON from ${new URL(url).host}: ${t.slice(0, 80)}`); }
    } catch (e) { if (e.cause) e.message += ` (${e.cause.code || e.cause.message || e.cause})`; last = e; if (i < tries - 1) await sleep((/429|limit/i.test(e.message) ? 10000 : 3000) * (i + 1)); }
  }
  throw last;
}

// ---- pure helpers, tested on fixtures by tools/check-heat-pulse.js ----
// split dated values into the last 7 days and the 7 before, by date (a missing day counts as nothing, never shifts the split)
function split7(points, end) {
  const e = new Date(end + "T00:00:00Z"), cut = day(new Date(e - 6 * 864e5)), start = day(new Date(e - 13 * 864e5));
  let recent = 0, prior = 0;
  for (const p of points) { if (p.date > end || p.date < start) continue; if (p.date >= cut) recent += p.value; else prior += p.value; }
  // a percentage from a handful of views or articles is noise, so none is given below MIN_FOR_PERCENT in the earlier week
  return { last_7_days: Math.round(recent), previous_7_days: Math.round(prior), change_percent: prior >= MIN_FOR_PERCENT ? Math.round((recent - prior) / prior * 1000) / 10 : null };
}
function themes(titles) {
  const out = Object.fromEntries(Object.keys(THEMES).map(k => [k, 0]));
  for (const t of titles) for (const [k, re] of Object.entries(THEMES)) if (re.test(t)) out[k]++;
  return out;
}
const strip = o => JSON.stringify(Object.assign({}, o, { _meta: Object.assign({}, o._meta, { fetched_at: null, checked_at: null }) }));
// keep-last-good: returns the object to write, or null when nothing is to be written
function merge(prev, next, err, now) {
  if (err) {
    if (!prev) return null;
    return Object.assign({}, prev, { _meta: Object.assign({}, prev._meta, { status: "fetch failed", stale: true, last_error: String(err.message || err).slice(0, 200), checked_at: now }) });
  }
  if (prev && strip(prev) === strip(next)) {
    if (!prev._meta.stale) return null;
    const m = Object.assign({}, prev._meta, { status: "ok", stale: false, checked_at: now }); delete m.last_error; return Object.assign({}, prev, { _meta: m });
  }
  return next;
}

// ---- the sources ----
const gdeltDate = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
// one request per city (GDELT throttles shared addresses): the article list for 15 days gives both the daily counts and
// the headlines of the last 7. At GDELT's cap of 250 articles the counts are a floor, so no percentage is given then.
const GDELT_CAP = 250;
async function gdelt(city, end) {
  const q = encodeURIComponent(`"${city.name}" ${GDELT_TERMS}`);
  const al = await get(`https://api.gdeltproject.org/api/v2/doc/doc?query=${q}&format=json&timespan=15d&mode=ArtList&maxrecords=${GDELT_CAP}&sort=DateDesc`);
  const arts = (al && al.articles) || [], capped = arts.length >= GDELT_CAP;
  const pts = arts.map(a => ({ date: gdeltDate(String(a.seendate || "")), value: 1 }));
  const s = split7(pts, end), cut = s && day(new Date(new Date(end + "T00:00:00Z") - 6 * 864e5));
  const titles = arts.filter(a => gdeltDate(String(a.seendate || "")) >= cut).map(a => a.title || "");
  return Object.assign(s, capped ? { change_percent: null, capped: `GDELT returns at most ${GDELT_CAP} articles, so these counts are a floor` } : {},
    { headlines_read: titles.length, headlines_by_theme: themes(titles) });
}
async function wikiTitles() {
  const out = Object.fromEntries(LANGS.map(l => [l, l === "en" ? SEEDS.slice() : []]));
  const j = await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=langlinks&lllimit=max&titles=${encodeURIComponent(SEEDS.join("|"))}`);
  for (const p of (j && j.query && j.query.pages) || []) for (const ll of p.langlinks || []) if (out[ll.lang]) out[ll.lang].push(ll.title.replace(/ /g, "_"));
  return out;
}
async function wiki(lang, titles, end) {
  const s = day(new Date(new Date(end + "T00:00:00Z") - 13 * 864e5)).replace(/-/g, ""), e = end.replace(/-/g, "");
  const pts = [], found = [];
  for (const t of titles) {
    const j = await get(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${lang}.wikipedia.org/all-access/user/${encodeURIComponent(t)}/daily/${s}/${e}`);
    if (j && j.items && j.items.length) { found.push(t); for (const it of j.items) pts.push({ date: gdeltDate(it.timestamp), value: it.views || 0 }); }
    await sleep(300);
  }
  return Object.assign({ language: lang, project: `${lang}.wikipedia.org`, articles: found }, split7(pts, end));
}

async function collect() {
  const end = day(new Date(Date.now() - 864e5)); // the last complete day (UTC)
  const cities = JSON.parse(fs.readFileSync(path.join(ROOT, "data/core/LIVE_CITIES.json"), "utf8")).slice().sort((a, b) => a.name.localeCompare(b.name));
  const news = [], errs = [], langs = [];
  // Wikipedia first: quick and reliable, so a run limited by GDELT still records something
  let T = null;
  try { T = await wikiTitles(); } catch (e) { errs.push(`wikipedia links: ${e.message}`); }
  for (const l of LANGS) {
    if (!T) { langs.push({ language: l, project: `${l}.wikipedia.org`, articles: [], status: "not read", reason: "interlanguage links could not be read" }); continue; }
    if (!T[l].length) { langs.push({ language: l, project: `${l}.wikipedia.org`, articles: [], status: "no linked heat article in this edition" }); continue; }
    try { langs.push(await wiki(l, T[l], end)); } catch (e) { errs.push(`${l}: ${e.message}`); langs.push({ language: l, project: `${l}.wikipedia.org`, articles: [], status: "not read", reason: String(e.message).slice(0, 120) }); }
  }
  console.log(`wikipedia: ${langs.filter(l => !l.status).length} of ${langs.length} language editions read`);
  let refusals = 0;
  for (const c of cities) {
    if (refusals) await sleep(60000); // a minute's pause after a refusal before asking again
    else await sleep(12000);          // GDELT asks for no more than one request every 5 seconds; shared addresses need more
    if (refusals >= 5) { news.push({ id: c.id, name: c.name, country: c.country, status: "not read", reason: "GDELT refused repeated requests in this run" }); continue; }
    try { news.push(Object.assign({ id: c.id, name: c.name, country: c.country }, await gdelt(c, end))); refusals = 0; console.log(`news: ${c.name} read`); }
    catch (e) { refusals++; errs.push(`${c.id}: ${e.message}`); news.push({ id: c.id, name: c.name, country: c.country, status: "not read", reason: String(e.message).slice(0, 120) }); console.log(`news: ${c.name} not read (${e.message})`); }
  }
  const read = news.filter(n => !n.status).length + langs.filter(l => !l.status).length;
  if (!read) throw new Error(`nothing could be read (${errs[0] || "no detail"})`);
  return {
    period: { last_7_days: `${day(new Date(new Date(end) - 6 * 864e5))} to ${end}`, previous_7_days: `${day(new Date(new Date(end) - 13 * 864e5))} to ${day(new Date(new Date(end) - 7 * 864e5))}` },
    news_by_city: news, wikipedia_by_language: langs, partial: errs.length ? errs : undefined
  };
}

const META = {
  feed: "heat-pulse", title: "Public attention to heat (news and Wikipedia)",
  source: "GDELT Project 2.0 DOC API (news); Wikimedia Analytics pageviews API (Wikipedia)",
  url: "https://www.gdeltproject.org/",
  licence: "GDELT: free and open with attribution to the GDELT Project. Wikimedia pageview data: CC0. Compiled by Common Shade, CC BY 4.0.",
  cadence: "weekly",
  coverage_note: "Counts of online news and of Wikipedia reading, not of heat or of harm. News counts follow what GDELT monitors, mostly online outlets, and a city name shared with another place is counted too. Wikipedia figures are per language edition, read worldwide, never a city's. Both lean towards connected, literate and urban readers; they miss private messaging, radio, television, most social media and the people most exposed to heat who are offline. A rise is a change in attention, not a measure of heat.",
  privacy: "Counts only. No headline, link, outlet, username or post is kept.",
  not_built: ["Reddit: its Data API needs registered OAuth access", "YouTube: the Data API needs a key"],
  method: "Last 7 complete days (UTC) against the 7 before; no percentage change is given when the earlier week has fewer than 20 views or articles. Themes are counted from English headlines with fixed word lists in tools/heat-pulse/run.js; a headline can touch several themes, and non-English headlines rarely match."
};

async function main() {
  const now = new Date().toISOString().slice(0, 19) + "Z", dry = process.argv.includes("--dry-run");
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
  let next = null, err = null;
  try { const body = await collect(); next = Object.assign({ _meta: Object.assign({}, META, { status: body.partial ? "ok, partly read" : "ok", stale: false, fetched_at: now, checked_at: now }) }, body); }
  catch (e) { err = e; }
  if (dry) { console.log(JSON.stringify(next || { error: String(err) }, null, 1).slice(0, 4000)); return; }
  const out = merge(prev, next, err, now);
  if (!out) { console.log(err ? `failed   heat-pulse: ${err.message} (no earlier copy; nothing written)` : "same     heat-pulse"); return; }
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
  console.log(err ? `stale    heat-pulse: ${err.message}` : `updated  heat-pulse (${next.news_by_city.length} cities, ${next.wikipedia_by_language.length} language editions)`);
}
if (require.main === module) main();
module.exports = { split7, themes, merge, collect, THEMES, LANGS, SEEDS, META };
