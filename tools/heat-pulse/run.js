#!/usr/bin/env node
// Common Shade: the public heat pulse. A weekly, keyless reading of public attention to heat, written to
// data/live/heat-pulse.json. Two sources, with no account, key or package:
//   - the site's own heat news feed (feeds/news.json and feeds/archive.json, gathered every six hours by
//     tools/fetch-news.js from regional outlets' RSS feeds): headlines per covered city (by name, with older names) and
//     per country, last 7 days against the 7 before, and how many touch four themes (power and cooling, health, work and
//     school, water and the built place). Counts only: no headline, link or outlet is copied into the file.
//   - Wikimedia pageviews: views of the heat articles (heat wave, heat stroke, wet-bulb temperature, oral rehydration)
//     in each language edition, found through the English articles' interlanguage links, so no title is typed. A language
//     edition is read worldwide; it is never presented as a city's figure.
// Cities come from data/core/LIVE_CITIES.json and are listed alphabetically; nothing is ranked or scored.
// GDELT's API was tried directly and refuses GitHub's shared runners (December 2026), so it is read only through the feed.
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
// other names a headline may use for a covered city
const ALIASES = { bengaluru: ["Bangalore"], chattogram: ["Chittagong"], hochiminh: ["Saigon", "HCMC"], kolkata: ["Calcutta"], mumbai: ["Bombay"], delhi: ["New Delhi"] };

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
const ymd = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
// headlines from the site's own feed: the live two weeks and the archive of everything that has appeared, once each
function feedItems() {
  const read = f => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch { return null; } };
  const live = read("feeds/news.json") || {}, arc = read("feeds/archive.json") || {}, seen = new Set(), out = [];
  const key = u => String(u || "").replace(/^http:/, "https:").replace(/[#?].*$/, "").replace(/\/$/, "");
  for (const x of [...(live.items || []), ...(arc.news || [])]) { const k = key(x.url) || x.title; if (!x.date || seen.has(k)) continue; seen.add(k); out.push(x); }
  return { items: out, outlets: ((live.sources || []).find(s => /regional/.test(s.name)) || {}).found ?? null };
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const names = c => [c.name, ...(ALIASES[c.id] || [])];
const mentions = (title, words) => words.some(w => new RegExp(`\\b${esc(w)}\\b`, "i").test(title));
function countIn(items, end, pick) {
  const hit = items.filter(pick), cut = day(new Date(new Date(end + "T00:00:00Z") - 6 * 864e5));
  const titles = hit.filter(x => x.date.slice(0, 10) >= cut && x.date.slice(0, 10) <= end).map(x => x.title || "");
  return Object.assign(split7(hit.map(x => ({ date: x.date.slice(0, 10), value: 1 })), end), { headlines_by_theme: themes(titles) });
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
    if (j && j.items && j.items.length) { found.push(t); for (const it of j.items) pts.push({ date: ymd(it.timestamp), value: it.views || 0 }); }
    await sleep(300);
  }
  return Object.assign({ language: lang, project: `${lang}.wikipedia.org`, articles: found }, split7(pts, end));
}

async function collect() {
  const end = day(new Date(Date.now() - 864e5)); // the last complete day (UTC)
  const cities = JSON.parse(fs.readFileSync(path.join(ROOT, "data/core/LIVE_CITIES.json"), "utf8")).slice().sort((a, b) => a.name.localeCompare(b.name));
  const news = [], errs = [], langs = [];
  // Wikipedia first, then the feed, which is read from disk
  let T = null;
  try { T = await wikiTitles(); } catch (e) { errs.push(`wikipedia links: ${e.message}`); }
  for (const l of LANGS) {
    if (!T) { langs.push({ language: l, project: `${l}.wikipedia.org`, articles: [], status: "not read", reason: "interlanguage links could not be read" }); continue; }
    if (!T[l].length) { langs.push({ language: l, project: `${l}.wikipedia.org`, articles: [], status: "no linked heat article in this edition" }); continue; }
    try { langs.push(await wiki(l, T[l], end)); } catch (e) { errs.push(`${l}: ${e.message}`); langs.push({ language: l, project: `${l}.wikipedia.org`, articles: [], status: "not read", reason: String(e.message).slice(0, 120) }); }
  }
  console.log(`wikipedia: ${langs.filter(l => !l.status).length} of ${langs.length} language editions read`);
  const F = feedItems();
  for (const c of cities) news.push(Object.assign({ id: c.id, name: c.name, country: c.country, names_matched: names(c) }, countIn(F.items, end, x => mentions(x.title || "", names(c)))));
  const countries = [...new Set(cities.map(c => c.country))].sort().map(country =>
    Object.assign({ country }, countIn(F.items, end, x => x.place === country || mentions(x.title || "", [country]))));
  const all = countIn(F.items, end, () => true);
  console.log(`news: ${all.last_7_days + all.previous_7_days} headlines in the feed over 14 days`);
  if (!F.items.length && !langs.some(l => !l.status)) throw new Error(`nothing could be read (${errs[0] || "no detail"})`);
  return {
    period: { last_7_days: `${day(new Date(new Date(end) - 6 * 864e5))} to ${end}`, previous_7_days: `${day(new Date(new Date(end) - 13 * 864e5))} to ${day(new Date(new Date(end) - 7 * 864e5))}` },
    news_feed: { headlines_last_7_days: all.last_7_days, headlines_previous_7_days: all.previous_7_days, regional_items_seen_last_fetch: F.outlets,
      note: "Everything the site's heat news feed gathered in each week. A city or country with none is not in the feed's headlines; it does not mean there was no heat or no news." },
    news_by_city: news, news_by_country: countries, wikipedia_by_language: langs, partial: errs.length ? errs : undefined
  };
}

const META = {
  feed: "heat-pulse", title: "Public attention to heat (news and Wikipedia)",
  source: "Common Shade's heat news feed (regional outlets' RSS feeds, /news/); Wikimedia Analytics pageviews API (Wikipedia)",
  url: "https://beattheheat.asia/news/",
  licence: "Counts from Common Shade's news feed, CC BY 4.0. Wikimedia pageview data: CC0. Compiled by Common Shade, CC BY 4.0.",
  cadence: "weekly",
  coverage_note: "Counts of news headlines and of Wikipedia reading, not of heat or of harm. News counts follow the outlets the site's feed reads, mostly English-language and national, which keeps two weeks and at most 60 headlines at a time (older ones are kept in its archive); a headline names a city only sometimes, and a name shared with another place is counted too. Wikipedia figures are per language edition, read worldwide, never a city's. Both lean towards connected, literate and urban readers; they miss private messaging, radio, television, most social media and the people most exposed to heat who are offline. A rise is a change in attention, not a measure of heat.",
  privacy: "Counts only. No headline, link, outlet, username or post is copied into this file.",
  not_built: ["GDELT's API read directly: it refuses GitHub's shared runners, so GDELT reaches this only through the news feed", "Reddit: its Data API needs registered OAuth access", "YouTube: the Data API needs a key"],
  method: "Last 7 complete days (UTC) against the 7 before; no percentage change is given when the earlier week has fewer than 20 views or articles. Cities are matched by name and older names (Bangalore, Chittagong, Saigon, Calcutta, Bombay); countries by the feed's place tag or the name. Themes are counted from English headlines with fixed word lists in tools/heat-pulse/run.js; a headline can touch several themes, and non-English headlines rarely match."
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
module.exports = { split7, themes, merge, collect, countIn, mentions, ALIASES, THEMES, LANGS, SEEDS, META };
