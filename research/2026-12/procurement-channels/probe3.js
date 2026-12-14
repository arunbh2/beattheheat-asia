#!/usr/bin/env node
// Common Shade: the third look. Bangladesh e-GP's RSS subscription page and its keyword search (GET), and the script
// calls behind its public tender list; AIIB's static procurement data files. Prints excerpts; writes nothing.
"use strict";
const UA = { "User-Agent": "Mozilla/5.0 (compatible; Common Shade funding; +https://beattheheat.asia/heat-economy/money/)", "Accept": "text/html,application/json,application/rss+xml,*/*;q=0.5" };
const wait = ms => new Promise(r => setTimeout(r, ms));
const get = async url => { try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) }); return { http: r.status, type: r.headers.get("content-type") || "", text: await r.text() }; } catch (e) { return { http: (e.cause && e.cause.code) || e.name, text: "" }; } };
const strip = t => t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const B = "https://www.eprocure.gov.bd";
(async () => {
  let r = await get(B + "/SubscribeToRSS.jsp"); await wait(2500);
  console.log("EGP_RSSPAGE " + JSON.stringify({ http: r.http, links: [...new Set((r.text.match(/href=["'][^"']*(rss|feed|xml)[^"']*["']/gi) || []))].slice(0, 30), text: strip(r.text).slice(1400, 3200) }));
  for (const f of (r.text.match(/href=["']([^"']*(?:rss|Rss|RSS)[^"']*\.(?:xml|jsp)[^"']*)["']/g) || []).slice(0, 4)) {
    const u = new URL(f.replace(/^href=["']|["']$/g, ""), B).href; const x = await get(u); await wait(2500);
    console.log("EGP_FEED " + JSON.stringify({ url: u, http: x.http, type: x.type, items: (x.text.match(/<item\b/gi) || []).length, head: x.text.slice(0, 900) }));
  }
  for (const kw of ["heat", "cooling", "shade"]) {
    const x = await get(`${B}/resources/common/StdSearch.jsp?keyword=${kw}`); await wait(2500);
    console.log("EGP_KW " + JSON.stringify({ kw, http: x.http, rows: (x.text.match(/<tr\b/gi) || []).length, text: strip(x.text).replace(/^[\s\S]*?Refresh the page\./, "").slice(0, 1600) }));
  }
  r = await get(B + "/resources/common/AllTenders.jsp?h=t"); await wait(2500);
  console.log("EGP_ALLJS " + JSON.stringify({ calls: [...new Set((r.text.match(/(?:\$j?\.(?:post|ajax|get)|url\s*:)\s*\(?\s*["'][^"']+["'][^)]{0,200}/gi) || []))].slice(0, 15) }));
  for (const f of ["ppo-data-all.js", "ppo-2026.js"]) {
    const x = await get(`https://www.aiib.org/en/opportunities/business/project-procurement/_common/${f}`); await wait(2000);
    console.log("AIIB_DATA " + JSON.stringify({ f, http: x.http, type: x.type, bytes: x.text.length, head: x.text.slice(0, 1500), india: (x.text.match(/India/g) || []).length, bangladesh: (x.text.match(/Bangladesh/g) || []).length }));
  }
})();
