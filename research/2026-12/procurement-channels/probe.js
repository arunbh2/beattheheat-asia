#!/usr/bin/env node
// Common Shade: tests each candidate procurement channel in channels.json from where it runs (GitHub's runners):
// robots.txt for the path, an answer without an account, CAPTCHA or key, and whether the page lists notices a script
// could read. Prints one JSON line per channel and a summary; writes nothing. One request at a time, a pause between.
//   node research/2026-12/procurement-channels/probe.js
"use strict";
const C = require("./channels.json").channels;
const UA = { "User-Agent": "Mozilla/5.0 (compatible; Common Shade funding; +https://beattheheat.asia/heat-economy/money/)", "Accept": "text/html,application/xhtml+xml,application/json,application/rss+xml,*/*;q=0.5" };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  try { const r = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(30000) });
    return { http: r.status, final: r.url, type: r.headers.get("content-type") || "", text: await r.text() };
  } catch (e) { return { http: e.cause && e.cause.code || e.name, final: url, type: "", text: "" }; }
}
// the simplest reading of robots.txt: the longest matching Allow or Disallow line in the group for "*"
function robotsAllows(txt, path) {
  let on = false, best = { len: -1, allow: true };
  for (const raw of String(txt).split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim(); const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "user-agent") { on = v === "*"; continue; }
    if (!on || (k !== "allow" && k !== "disallow") || (k === "disallow" && !v)) continue;
    const rx = new RegExp("^" + v.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (rx.test(path) && v.length > best.len) best = { len: v.length, allow: k === "allow" };
  }
  return best.allow;
}
const count = (t, rx) => (t.match(rx) || []).length;
(async () => {
  const out = [];
  for (const c of C) {
    const u = new URL(c.url), rob = await get(`${u.origin}/robots.txt`); await wait(1500);
    const robots = rob.http === 200 && !/<html/i.test(rob.text.slice(0, 500)) ? (robotsAllows(rob.text, u.pathname + u.search) ? "allows" : "disallows") : `no robots.txt (${rob.http})`;
    const r = await get(c.url); await wait(2500);
    const t = r.text, low = t.toLowerCase();
    const res = { id: c.id, http: r.http, final: r.final !== c.url ? r.final : "", type: r.type.split(";")[0], bytes: t.length, robots,
      captcha: /captcha/i.test(t), login: /(type=["']password["']|log ?in to continue|please log ?in|sign in to)/i.test(t),
      script_only: t.length > 0 && count(low, /<(td|li|article|item|entry)\b/g) < 5 && /<script/i.test(t),
      rows: count(low, /<tr\b/g), items: count(low, /<item\b|<entry\b/g),
      notice_words: count(low, /\b(tender|bid|e-?tender|rfp|rfq|eoi|expression of interest|procurement notice|closing date|submission date)\b/g),
      heat_words: count(low, /\b(heat ?wave|heat stress|heat action|cooling|cool roof|shade|thermal comfort|drinking water kiosk)\b/g),
      feed_links: (t.match(/<link[^>]+(rss|atom)\+xml[^>]*>/gi) || []).map(x => (x.match(/href=["']([^"']+)/i) || [])[1]).filter(Boolean).slice(0, 5),
      json_hint: /application\/json/.test(r.type) };
    res.verdict = typeof r.http !== "number" || r.http >= 400 ? `unreachable (${r.http})` : robots === "disallows" ? "robots.txt disallows"
      : res.captcha ? "CAPTCHA" : res.login ? "login" : res.items ? "feed" : res.rows >= 10 && res.notice_words >= 5 ? "readable list" : res.script_only ? "needs a browser (script-built page)" : "page, no list found";
    console.log(JSON.stringify(res)); out.push(res);
  }
  const by = {}; out.forEach(r => (by[r.verdict] = by[r.verdict] || []).push(r.id));
  console.log("SUMMARY " + JSON.stringify(by));
})();
