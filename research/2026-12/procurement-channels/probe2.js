#!/usr/bin/env node
// Common Shade: a closer look at the channels that answered in probe.js. Bangladesh e-GP: where the CAPTCHA sits
// (the login box or the list) and whether the public list holds notices; UNGM: whether its public search returns
// notices for a keyword, and what its robots.txt says for that path. Prints excerpts; writes nothing.
"use strict";
const UA = { "User-Agent": "Mozilla/5.0 (compatible; Common Shade funding; +https://beattheheat.asia/heat-economy/money/)", "Accept": "text/html,application/json,*/*;q=0.5" };
const wait = ms => new Promise(r => setTimeout(r, ms));
const get = async (url, o = {}) => { try { const r = await fetch(url, Object.assign({ headers: UA, signal: AbortSignal.timeout(30000) }, o)); return { http: r.status, type: r.headers.get("content-type") || "", text: await r.text() }; } catch (e) { return { http: (e.cause && e.cause.code) || e.name, text: "" }; } };
const strip = t => t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const around = (t, rx, n = 220) => { const out = []; let m; const g = new RegExp(rx.source, "gi"); while ((m = g.exec(t)) && out.length < 4) out.push(t.slice(Math.max(0, m.index - n), m.index + n).replace(/\s+/g, " ")); return out; };
(async () => {
  for (const u of ["https://www.eprocure.gov.bd/resources/common/AllTenders.jsp", "https://www.eprocure.gov.bd/resources/common/StdTenderSearch.jsp?h=t"]) {
    const r = await get(u); await wait(2500);
    console.log("EGP " + JSON.stringify({ url: u, http: r.http, captcha_context: around(r.text, /captcha/).map(s => s.replace(/<[^>]+>/g, " ").slice(0, 300)),
      forms: (r.text.match(/<form[^>]*>/gi) || []).slice(0, 6), text: strip(r.text).slice(0, 1800),
      ajax: [...new Set((r.text.match(/["'](\/?[\w\/.-]*(?:Servlet|\.jsp|\.do|\.htm)[^"']*)["']/gi) || []).map(x => x.slice(1, -1)))].slice(0, 30) }));
  }
  const rob = await get("https://www.ungm.org/robots.txt"); console.log("UNGM_ROBOTS " + JSON.stringify(rob.text.slice(0, 1200))); await wait(2000);
  for (const kw of ["heat", "cooling"]) {
    const body = { PageIndex: 0, PageSize: 15, Title: kw, Description: "", Reference: "", PublishedFrom: "", PublishedTo: "", DeadlineFrom: "", DeadlineTo: "", Countries: [], Agencies: [], UNSPSCs: [], NoticeTypes: [], SortField: "DatePublished", SortAscending: false, isPicker: false, IsSustainable: false, NoticeDisplayType: null, NoticeSearchTotalLabelId: "noticeSearchTotal", TypeOfCompetitions: [] };
    const r = await get("https://www.ungm.org/Public/Notice/Search", { method: "POST", headers: Object.assign({}, UA, { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" }), body: JSON.stringify(body) }); await wait(2500);
    console.log("UNGM " + JSON.stringify({ kw, http: r.http, type: r.type, bytes: r.text.length, rows: (r.text.match(/data-noticeid|class="tableRow/gi) || []).length, text: strip(r.text).slice(0, 1500) }));
  }
  const a = await get("https://www.aiib.org/en/opportunities/business/project-procurement/list.html"); await wait(1500);
  console.log("AIIB " + JSON.stringify({ http: a.http, data: [...new Set((a.text.match(/["']([^"']*(?:\.json|\.js|data|list)[^"']*)["']/gi) || []).map(x => x.slice(1, -1)).filter(x => /procure|json|list/i.test(x)))].slice(0, 25) }));
  const d = await get("https://data.gov.bd/api/3/action/package_show?id=national-e-government-procurement-e-gp-related-data");
  console.log("BDOD " + JSON.stringify({ http: d.http, text: d.text.slice(0, 1500) }));
})();
