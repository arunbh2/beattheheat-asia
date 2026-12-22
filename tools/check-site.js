// Gate 7: the built site works. Serves the repository locally and opens every page at phone and desktop width,
// failing on script errors, sideways scrolling or pages that do not load; a third pass opens each page at 320px with text at
// 200% and fails on sideways scrolling alone (WCAG 1.4.10 reflow). City pages get invented weather in that pass, so the
// table that only appears once live weather loads is measured too (it scrolled sideways until 22 December 2026).
//   node tools/check-site.js            all pages
//   node tools/check-site.js glossary/  pages whose path starts with these prefixes
// Needs Playwright with Chromium (PW=path to the playwright module, if it is not installed locally).
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".vtt": "text/vtt", ".woff2": "font/woff2", ".ttf": "font/ttf", ".xml": "application/xml", ".txt": "text/plain" };
const pages = execFileSync("git", ["ls-files", "*index.html"], { cwd: ROOT }).toString().split("\n").filter(Boolean)
  .filter(f => !f.startsWith("print/") && !f.startsWith("tools/") && !/^\.(agents|claude)\//.test(f) && !require("./moved.js").isMoved(f)).map(f => f.replace(/index\.html$/, ""))
  .filter(p => process.argv.length < 3 || process.argv.slice(2).some(x => p.startsWith(x)));
const server = http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0])); if (f.endsWith("/")) f += "index.html";
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
// invented weather, in the shape city-heat/city-heat.js asks Open-Meteo for: four days, by the hour, from today
function weather() {
  const day = k => new Date(Date.now() + k * 864e5).toISOString().slice(0, 10), days = [0, 1, 2, 3].map(day), time = days.flatMap(d => Array.from({ length: 24 }, (_, h) => `${d}T${String(h).padStart(2, "0")}:00`));
  return JSON.stringify({ utc_offset_seconds: 0, current: { time: new Date().toISOString().slice(0, 16), temperature_2m: 38, apparent_temperature: 44, relative_humidity_2m: 50 },
    hourly: { time, temperature_2m: time.map((_, i) => 30 + (i % 24) / 3), relative_humidity_2m: time.map(() => 55) }, daily: { time: days, temperature_2m_max: days.map(() => 38) } });
}
server.listen(0, async () => {
  const port = server.address().port, { chromium } = require(process.env.PW || "playwright"), b = await chromium.launch(), bad = [];
  // the third pass is reflow (WCAG 1.4.10): a 320px phone with text at 200%, where only sideways scrolling is checked
  for (const [w, big] of [[375, false], [1280, false], [320, true]]) {
    const p = await b.newPage({ viewport: { width: w, height: 800 } }); let errs = [];
    if (big) await p.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { document.documentElement.style.fontSize = "32px"; }));
    p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());   // nothing leaves this machine
    if (big) await p.route(/^https:\/\/api\.open-meteo\.com\/v1\/forecast\?latitude=[\d.-]+&/, r => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: weather() }));
    for (const pg of pages) { errs = [];
      const r = await p.goto(`http://127.0.0.1:${port}/${pg}`, { waitUntil: "load" }).catch(e => ({ status: () => 0 }));
      if (big && /^cities\/[^/]+\/$/.test(pg) && await p.$("script[src*='city-heat.js']") && !await p.waitForSelector(".ch-days", { timeout: 5000 }).catch(() => null)) bad.push(`/${pg}: the daily heat table did not appear with test weather`);
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 0);
      // on a phone, nothing large may capture touch: a swipe that lands on it would stop the page from scrolling
      const trap = w > 500 || big ? "" : await p.evaluate(() => { const A = innerWidth * innerHeight; for (const e of document.querySelectorAll("body *")) { const t = getComputedStyle(e).touchAction;
        if (t === "none" || t === "pinch-zoom" || (t.includes("pan-x") && !t.includes("pan-y"))) { const r = e.getBoundingClientRect(); if (r.width * r.height > 0.3 * A) return `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : ""} (touch-action: ${t})`; } } return ""; }).catch(() => "");
      if (big) { errs = []; }
      if (!r || r.status() !== 200 || ov > 1 || trap || errs.length) bad.push(`${w}px${big ? " with text at 200%" : ""} /${pg}: ${r && r.status() !== 200 ? "status " + r.status() + " " : ""}${ov > 1 ? "scrolls sideways " + ov + "px " : ""}${trap ? "blocks scrolling on touch: " + trap + " " : ""}${errs.join(" | ")}`); }
    await p.close();
  }
  await b.close(); server.close();
  bad.forEach(x => console.log("FAIL", x)); console.log(`site check: ${pages.length} pages at two widths and at 320px with text at 200%, ${bad.length} problems`);
  process.exit(bad.length ? 1 : 0);
});
