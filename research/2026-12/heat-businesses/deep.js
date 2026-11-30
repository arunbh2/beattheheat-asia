#!/usr/bin/env node
// For each live lead, reads its homepage links and fetches up to three pages whose address or link text names the
// kind of protection (fans, coolers, cold storage, cool roofs, heat cover and so on). Saves page text to the scratch
// folder (argv[2]) as <id>__<n>.txt with the url on the first line, so a record can cite the page that states the use.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.argv[2];
const all = [].concat(...["probe.json", "probe-2.json", "probe-3.json"].map(f => require("./" + f)));
const live = all.filter(r => r.status === 200 && r.chars > 300);
const KW = {
  "efficient-fans": /fan|kipas|quat|พัดลม|ceiling|bldc/i, "evaporative-cooling": /cooler|evapor|lam-mat|ไอเย็น/i,
  "efficient-ac": /air-?con|aircon|\bac\b|inverter|dieu-hoa|แอร์|split/i, "cool-roofs": /cool|heat|reflect|roof|chong-nong|thermal|ร้อน/i,
  "cold-chains": /cold|refriger|chill|temperature/i, "heat-insurance": /weather|parametric|heat|climate|crop|index/i,
  "heat-water-services": /water|summer|atm|kiosk/i, "shade-greening": /tree|shade|forest|urban|miyawaki|net/i,
  "passive-buildings": /shad|passive|thermal|insulat|heat|cool|film/i, "heat-sensing": /heat|wbgt|temperature|weather|station/i,
  "workplace-heat-services": /heat|stress|cool/i, "heat-resilient-agriculture": /heat|climate|seed|variet|tolerant|greenhouse|shade/i,
  "cooling-access-finance": /fan|pay|cool|financ|fridge|refriger/i, "heat-ready-healthcare": /vaccine|medical|cold|refriger/i,
  "cooling-power-flexibility": /cool|fan|refriger|hvac|air-?con|summer|load/i, "district-cooling": /district|cool|chill/i,
  "personal-cooling": /cool|vest|heat/i, "heat-data-warnings": /heat|warning|alert|weather|forecast/i, "refrigerant-services": /refriger|recover|gas|reclaim/i
};
const text = h => h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;/g, "'").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const get = (u, cb) => cp.execFile("curl", ["-sL", "-m", "25", "-A", "Mozilla/5.0 (compatible; CommonShadeResearch/1.0)", "-w", "\n%{http_code} %{url_effective}", u], { maxBuffer: 3e7 }, (e, out) => {
  out = out || ""; const k = out.lastIndexOf("\n"), tail = out.slice(k + 1).split(" "); cb(+tail[0] || 0, tail[1] || u, out.slice(0, k)); });
let i = 0, done = 0;
function next() {
  if (i >= live.length) return; const r = live[i++];
  get(r.final || r.url, (st, fin, html) => {
    const base = new URL(fin), kw = KW[r.seg] || /cool|heat/i, seen = new Set([fin.replace(/\/$/, "")]), links = [];
    for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      let u; try { u = new URL(m[1], base); } catch (e) { continue; }
      if (u.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "") || /\.(pdf|jpg|png|zip)$/i.test(u.pathname)) continue;
      const key = u.href.replace(/\/$/, ""); if (seen.has(key)) continue;
      const t = text(m[2]); if (kw.test(u.pathname) || kw.test(t)) { seen.add(key); links.push(u.href); }
    }
    const pick = links.slice(0, 3); let left = pick.length;
    if (!left) { done++; next(); return; }
    pick.forEach((u, n) => get(u, (s2, f2, h2) => { if (s2 === 200) fs.writeFileSync(path.join(OUT, `${r.id}__${n}.txt`), f2 + "\n" + text(h2).slice(0, 60000)); if (!--left) { done++; next(); } }));
  });
}
for (let n = 0; n < 12; n++) next();
process.on("exit", () => console.log(`${live.length} live leads, ${done} read`));
