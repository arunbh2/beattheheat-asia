#!/usr/bin/env node
// Common Shade: the RSS feeds Bangladesh e-GP offers (its "RSS Feed" link) and robots.txt for AIIB's procurement data
// file. The first try at the RSS page failed on DNS (13 December 2026 run); this asks again. Writes nothing.
"use strict";
const UA = { "User-Agent": "Mozilla/5.0 (compatible; Common Shade funding; +https://beattheheat.asia/heat-economy/money/)", "Accept": "text/html,application/rss+xml,application/xml,*/*;q=0.5" };
const wait = ms => new Promise(r => setTimeout(r, ms));
const get = async url => { for (let i = 0; i < 3; i++) { try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) }); return { http: r.status, type: r.headers.get("content-type") || "", text: await r.text() }; } catch (e) { if (i === 2) return { http: (e.cause && e.cause.code) || e.name, text: "" }; await wait(5000); } } };
const strip = t => t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
(async () => {
  for (const u of ["https://www.eprocure.gov.bd/SubscribeToRSS.jsp", "https://eprocure.gov.bd/SubscribeToRSS.jsp"]) {
    const r = await get(u); await wait(2500);
    const links = [...new Set((r.text.match(/(?:href|src)=["'][^"']*(?:rss|feed|\.xml)[^"']*["']/gi) || []))];
    console.log("RSSPAGE " + JSON.stringify({ u, http: r.http, links: links.slice(0, 30), text: strip(r.text).replace(/^[\s\S]*?Refresh the page\./, "").slice(0, 1500) }));
    for (const l of links.slice(0, 6)) {
      const f = new URL(l.replace(/^(?:href|src)=["']|["']$/g, ""), u).href; if (/\.(css|js|png)$/i.test(f)) continue;
      const x = await get(f); await wait(2500);
      console.log("FEED " + JSON.stringify({ f, http: x.http, type: x.type, items: (x.text.match(/<item\b/gi) || []).length, sample: (x.text.match(/<item\b[\s\S]*?<\/item>/i) || [""])[0].slice(0, 700) }));
    }
    if (r.http === 200) break;
  }
  const rb = await get("https://www.aiib.org/robots.txt");
  console.log("AIIB_ROBOTS " + JSON.stringify({ http: rb.http, text: rb.text.slice(0, 800) }));
})();
