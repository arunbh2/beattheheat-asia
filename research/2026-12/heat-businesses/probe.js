#!/usr/bin/env node
// Fetches each lead's own page (homepage) and records: status, final url, title, meta description, and which
// heat-protection words its visible text contains. Writes probe.json (no page text kept in the repository); the page
// text goes to the scratch folder given as the first argument, for writing records and choosing exact terms.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const C = require(process.env.CANDS || "./candidates.js"), OUT = process.argv[2];
const HEAT = /\b(heat|cool(ing|er|s)?|cold (chain|storage|room)|refrigera\w*|temperature|thermal|fans?|air[- ]condition\w*|shade|trees?|forest|water|insurance|parametric|weather|climate|solar)\b/gi;
const text = h => h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const res = [];
const jobs = C.map(([id, name, url, seg, cc]) => ({ id, name, url, seg, cc }));
let i = 0;
function next() {
  if (i >= jobs.length) return;
  const j = jobs[i++];
  cp.execFile("curl", ["-sL", "-m", "30", "-A", "Mozilla/5.0 (compatible; CommonShadeResearch/1.0)", "-w", "\n%{http_code} %{url_effective}", j.url], { maxBuffer: 3e7 }, (e, out) => {
    out = out || ""; const k = out.lastIndexOf("\n"), tail = out.slice(k + 1).split(" "), body = out.slice(0, k);
    const t = text(body), title = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ""])[1].replace(/\s+/g, " ").trim();
    const desc = ((body.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)/i) || body.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i) || [, ""])[1]).trim();
    const words = [...new Set((t.match(HEAT) || []).map(w => w.toLowerCase()))].slice(0, 12);
    const nameFound = t.toLowerCase().includes(j.name.split(/[ (]/)[0].toLowerCase());
    res.push({ id: j.id, name: j.name, url: j.url, seg: j.seg, cc: j.cc, status: +tail[0] || 0, final: tail[1] || "", chars: t.length, title: title.slice(0, 140), desc: desc.slice(0, 300), nameFound, heatWords: words });
    if (OUT) fs.writeFileSync(path.join(OUT, j.id + ".txt"), t.slice(0, 60000));
    next();
  });
}
for (let n = 0; n < 12; n++) next();
process.on("exit", () => { res.sort((a, b) => a.id.localeCompare(b.id)); fs.writeFileSync(path.join(__dirname, process.env.PROBE_OUT || "probe.json"), JSON.stringify(res, null, 1) + "\n");
  const ok = res.filter(r => r.status === 200 && r.chars > 800 && r.nameFound && r.heatWords.length);
  console.log(`${res.length} probed, ${ok.length} with a live page naming the business and a heat-protection word`); });
