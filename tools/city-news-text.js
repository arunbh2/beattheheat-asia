// "Heat and El Niño in the news" on every city page (the owner's request, 6 December 2026). One module holds the words
// for the page snapshot, the page script's states (window.CN_WORDS) and llms-full.txt. Headlines come from
// feeds/cities/<id>.json (tools/fetch-city-news.js, every six hours); the page shows the copy saved at build time and,
// when a reader nears the section, refreshes it from raw.githubusercontent.com (the owner's choice), falling back to the
// copy on the site. Titles are shown as published, in English or the city's own language, never translated.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const RAW = "https://raw.githubusercontent.com/arunbh2/beattheheat-asia/main/feeds/cities/";
const SHOW = 6;
const W = {
  h: n => `Heat and El Niño in the news: ${n}`,
  lede: n => `Headlines that name ${n} and speak of heat or El Niño, in English or the city's own language, as each outlet published them.`,
  note: "Not reviewed by Common Shade and not translated: listed to help you follow the conversation, not as endorsements.",
  empty: n => `Not found yet: no headline in the last two weeks names ${n} and speaks of heat or El Niño in the sources read. This describes the news sources, not the city.`,
  saved: d => `List last changed ${d}.`,
  updated: d => `List last changed ${d}.`,
  failed: d => `Could not refresh just now: showing the list as it was on ${d}.`,
  every: "Checked every six hours.",
  how: "How headlines are found",
  method: "From Common Shade's heat news feed and the GDELT Project, matched by the city's name, older names and its name in its own script, with headlines framed around politics or conflict left out.",
  all: "All heat news",
};
const day = iso => { const t = Date.parse(iso); return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : "unknown"; };
function load(id) { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "feeds", "cities", `${id}.json`), "utf8")); } catch (e) { return null; } }
function html(c, esc) {
  const f = load(c.id), items = (f && f.items || []).slice(0, SHOW);
  const li = x => `<li><a href="${esc(x.url)}" rel="noopener"${x.lang && x.lang !== "English" ? ` lang="${esc(LANG[x.lang] || "")}"` : ""}>${esc(x.title)}</a> <span class="src">${esc([x.domain, day(x.date), x.lang && x.lang !== "English" ? x.lang : ""].filter(Boolean).join(" · "))}</span></li>`;
  return `<section class="cs-card city-news" id="news" aria-labelledby="news-h" data-city-news="${esc(c.id)}"><h2 id="news-h">${esc(W.h(c.name))}</h2><p>${esc(W.lede(c.name))} <span class="meta">${esc(W.note)}</span></p>
<div data-cn-list aria-live="polite">${items.length ? `<ul class="sol-ul">${items.map(li).join("")}</ul>` : `<p>${esc(W.empty(c.name))}</p>`}</div>
<p class="meta" data-cn-status>${esc(W.saved(f ? day(f.updated) : "unknown"))} ${esc(W.every)} <a href="/news/">${esc(W.all)}</a>.</p>
<details><summary>${esc(W.how)}</summary><p class="meta">${esc(W.method)}</p></details></section>`;
}
function md(c) {
  const f = load(c.id), items = (f && f.items || []).slice(0, SHOW);
  return [`${W.h(c.name)} (list last changed ${f ? day(f.updated) : "unknown"}; ${W.note}):`, ...(items.length ? items.map(x => `- ${x.title} (${x.domain}, ${day(x.date)}${x.lang && x.lang !== "English" ? ", " + x.lang : ""}) ${x.url}`) : [W.empty(c.name)])];
}
// GDELT language names to BCP 47 tags, so a screen reader reads each title in its own language
const LANG = { Hindi: "hi", Marathi: "mr", Bengali: "bn", Tamil: "ta", Telugu: "te", Kannada: "kn", Gujarati: "gu", Oriya: "or", Odia: "or", Nepali: "ne", Sinhala: "si", Thai: "th", Vietnamese: "vi", Indonesian: "id", Tagalog: "tl", Filipino: "fil", Khmer: "km", Malay: "ms", Urdu: "ur" };
const words = () => ({ RAW, SHOW, LANG, empty: W.empty("{city}"), updated: W.updated("{date}"), failed: W.failed("{date}"), every: W.every, all: W.all });
module.exports = { RAW, SHOW, W, LANG, load, html, md, words };
