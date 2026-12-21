#!/usr/bin/env node
// Common Shade: one harvester for an institution's public documents (used by the C40 and IFRC phases, December 2026).
//   node tools/ingest-study/harvest.js <manifest.json> seed | fetch | files | extract | screen | status  [--limit N] [--only id,id] [--retry] [--refresh]
// A manifest names the phase, where the list of documents comes from (sitemaps, a list of addresses, or JSON pages),
// what to read on a rendered page, and the word families used to screen. Everything read stays private, outside the
// checkout: $HARVEST_STATE or ../<repo>.phase61-62-state/<phase>/ (queue.json, pages/, files/, extract/, log.jsonl,
// NEXT.md). The queue is written after every item, so a stopped run carries on; a page read before is skipped unless
// --refresh, which re-reads it and marks it changed only when its text changed. A page that is only a loading shell, a
// failed request or an empty text is an error with a reason, never an empty result. Robots rules in the manifest
// (`disallow`) are applied before any request.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
const [mf, step] = process.argv.slice(2), args = process.argv.slice(4), flag = f => { const i = args.indexOf(f); return i < 0 ? null : args[i + 1]; }, has = f => args.includes(f);
if (!mf || !step) { console.error("usage: node tools/ingest-study/harvest.js <manifest.json> seed|fetch|files|extract|screen|status"); process.exit(2); }
const M = JSON.parse(fs.readFileSync(mf, "utf8")), ROOT = path.join(__dirname, "..", "..");
const DIR = path.join(process.env.HARVEST_STATE || ROOT + ".phase61-62-state", M.phase);
for (const d of ["pages", "files", "extract"]) fs.mkdirSync(path.join(DIR, d), { recursive: true });
const QF = path.join(DIR, "queue.json"), Q = fs.existsSync(QF) ? JSON.parse(fs.readFileSync(QF, "utf8")) : { phase: M.phase, items: {} };
const save = () => { fs.writeFileSync(QF + ".tmp", JSON.stringify(Q, null, 1)); fs.renameSync(QF + ".tmp", QF); };
const now = () => new Date().toISOString(), sha = s => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);
const log = o => fs.appendFileSync(path.join(DIR, "log.jsonl"), JSON.stringify(Object.assign({ at: now() }, o)) + "\n");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36 CommonShadeStudyImport/1.0 (+https://beattheheat.asia/for-ai/)";
const id = u => M.phase + "-" + sha(u.replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase()).slice(0, 10);
const allowed = u => !(M.disallow || []).some(d => new RegExp(d).test(u));
const pick = f => { const only = (flag("--only") || "").split(",").filter(Boolean), lim = Number(flag("--limit") || 1e9); return Object.values(Q.items).filter(i => (!only.length || only.includes(i.id)) && f(i)).slice(0, lim); };
const next = () => { const c = {}; for (const i of Object.values(Q.items)) { const k = i.state + (i.verdict ? "/" + i.verdict : ""); c[k] = (c[k] || 0) + 1; } fs.writeFileSync(path.join(DIR, "NEXT.md"), `# ${M.phase}\nLast step: ${step} (${now()})\nQueue: ${JSON.stringify(c)}\nResume: node tools/ingest-study/harvest.js ${path.relative(ROOT, path.resolve(mf))} ${step}\n`); return c; };

async function seed() {
  let n = 0; const add = (u, o) => { if (!allowed(u)) { log({ step, url: u, skipped: "robots rule" }); return; } const k = id(u); if (Q.items[k]) { Object.assign(Q.items[k], { routes: [...new Set([...(Q.items[k].routes || []), o.route])] }, o.lastmod ? { lastmod: o.lastmod } : {}); return; } Q.items[k] = Object.assign({ id: k, url: u, state: "discovered", attempts: 0, routes: [o.route] }, o.title ? { title: o.title } : {}, o.lastmod ? { lastmod: o.lastmod } : {}, o.kind ? { kind: o.kind } : {}); n++; };
  for (const s of M.sitemaps || []) { const r = await fetch(s, { headers: { "User-Agent": UA } }), t = await r.text(), L = [...t.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+))?/g)]; log({ step, route: s, status: r.status, listed: L.length }); console.log(`${s}: ${r.status}, ${L.length} listed`); for (const m of L) add(m[1].replace(/&amp;/g, "&"), { route: "sitemap", lastmod: m[2] }); }
  for (const l of M.list || []) add(l.url || l, { route: l.route || "lead", title: l.title, kind: l.kind });
  save(); console.log(`${n} new, ${Object.keys(Q.items).length} in the queue`);
}

const READ = sel => {   // runs in the page
  const root = sel && document.querySelector(sel) || document.querySelector("article, main, .siteforceContentArea") || document.body;
  document.querySelectorAll("header, footer, nav, script, style, noscript").forEach(e => { if (!root.contains(e) || true) e.remove(); });
  const T = e => e.innerText || "";
  const sups = [...root.querySelectorAll("sup")].map(s => { const p = s.closest("p, li, td, h2, h3, div"); return { marker: s.innerText.trim(), href: (s.querySelector("a") || s.closest("a") || {}).href || "", context: (p ? p.innerText : "").replace(/\s+/g, " ").slice(0, 600) }; });
  const links = [...root.querySelectorAll("a[href]")].filter(a => /^https?:/.test(a.href)).map(a => { const p = a.closest("p, li, td, h2, h3"); return { text: a.innerText.trim().slice(0, 200), href: a.href, context: (p ? p.innerText : "").replace(/\s+/g, " ").slice(0, 400) }; });
  return { title: document.title, text: T(root), sups, links, lang: document.documentElement.lang || "" };
};
async function fetchStep() {
  const { chromium } = require("playwright");
  const todo = pick(i => (has("--refresh") ? /^(fetched|excluded|included)$/.test(i.state) || i.state === "discovered" : i.state === "discovered" || (has("--retry") && i.state === "error")) && !/\.(pdf|xlsx?|docx?|pptx?|zip)(\?|$)/i.test(i.url));
  const b = await chromium.launch(); let done = 0; const stop = Date.now() + 1000 * Number(flag("--seconds") || 100000);
  await Promise.all(Array.from({ length: M.concurrency || 4 }, async () => { const ctx = await b.newContext({ userAgent: UA }); await ctx.route("**/*", r => /^(image|media|font)$/.test(r.request().resourceType()) ? r.abort() : r.continue());
    while (todo.length && Date.now() < stop) { const i = todo.shift(); i.attempts++; const p = await ctx.newPage();
      try { const r = await p.goto(i.url, { waitUntil: "domcontentloaded", timeout: 45000 }), st = r ? r.status() : 0; if (st >= 400) throw new Error("http " + st);
        await p.waitForFunction(n => document.body && document.body.innerText.length > n && !/^\s*(Loading|CSS Error)/.test(document.body.innerText), M.min_text || 1200, { timeout: 30000 }).catch(() => { throw new Error("shell only: the page never held its text"); });
        let len = 0; for (let k = 0; k < 12; k++) { const l = await p.evaluate(() => document.body.innerText.length); if (l === len) break; len = l; await p.waitForTimeout(500); }
        const o = await p.evaluate(READ, M.selector || ""); if (!o.text || o.text.length < (M.min_main || 300)) throw new Error("no readable text");
        o.url = p.url(); const h = sha(o.text); const was = i.checksum; fs.writeFileSync(path.join(DIR, "pages", i.id + ".json"), JSON.stringify(o)); Object.assign(i, { state: was && was === h ? i.state : "fetched", title: o.title, chars: o.text.length, checksum: h, fetched: now(), landed: o.url }, was && was !== h ? { changed: now() } : {}); delete i.error;
      } catch (e) { Object.assign(i, { state: i.checksum ? i.state : "error", error: String(e.message).split("\n")[0].slice(0, 160) }); }
      await p.close().catch(() => {}); log({ step, id: i.id, state: i.state, error: i.error }); save(); if (++done % 50 === 0) console.log(`${done} read, ${todo.length} left`); } await ctx.close(); }));
  await b.close(); console.log(`${done} read this run`, next());
}

// files: attachments named on included pages (documents only), saved once by checksum
async function filesStep() {
  const F = Q.files = Q.files || {}, want = [];
  for (const i of pick(i => i.verdict === "include")) { const f = path.join(DIR, "pages", i.id + ".json"); if (!fs.existsSync(f)) continue; for (const l of JSON.parse(fs.readFileSync(f, "utf8")).links) if (new RegExp(M.attachments || "\\.(pdf|xlsx?|docx?|pptx?)([?#]|$)", "i").test(l.href)) want.push([l.href, i.id, l.text]); }
  for (const l of (M.list || []).filter(l => l.kind === "file")) want.push([l.url, "lead", l.title || ""]);
  const todo = []; for (const [u, from, text] of want) { const k = "f" + sha(u).slice(0, 10); if (!F[k]) F[k] = { id: k, url: u, from: [], text, state: "queued", attempts: 0 }; if (!F[k].from.includes(from)) F[k].from.push(from); if (!todo.includes(F[k]) && (F[k].state === "queued" || (has("--retry") && F[k].state === "error"))) todo.push(F[k]); }
  const lim = Number(flag("--limit") || 1e9), T = todo.slice(0, lim); let n = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (T.length) { const f = T.shift(); f.attempts++;
    try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 90000), r = await fetch(f.url, { signal: ctl.signal, headers: { "User-Agent": UA } }); clearTimeout(t); if (!r.ok) throw new Error("http " + r.status); const B = Buffer.from(await r.arrayBuffer()), ct = r.headers.get("content-type") || ""; const pdf = B.subarray(0, 5).toString() === "%PDF-";
      if (/html/.test(ct) && !pdf) throw new Error("a web page, not a file"); const h = crypto.createHash("sha256").update(B).digest("hex").slice(0, 16); const ext = pdf ? "pdf" : (f.url.match(/\.(xlsx?|docx?|pptx?)/i) || [, "bin"])[1].toLowerCase(); const same = Object.values(F).find(x => x.checksum === h && x.id !== f.id);
      Object.assign(f, { state: "saved", checksum: h, bytes: B.length, ext, landed: r.url, disposition: r.headers.get("content-disposition") || "" }, same ? { duplicate_of: same.id } : {}); if (!same) { fs.writeFileSync(path.join(DIR, "files", `${f.id}.${ext}`), B); if (pdf) { const x = cp.spawnSync("pdftotext", ["-layout", path.join(DIR, "files", `${f.id}.pdf`), path.join(DIR, "files", `${f.id}.txt`)]); const tx = path.join(DIR, "files", `${f.id}.txt`), len = fs.existsSync(tx) ? fs.readFileSync(tx, "utf8").trim().length : 0; f.pages = Number((cp.spawnSync("pdfinfo", [path.join(DIR, "files", `${f.id}.pdf`)], { encoding: "utf8" }).stdout.match(/Pages:\s+(\d+)/) || [])[1] || 0); f.chars = len; f.scan = len < 200 * Math.max(1, f.pages) * 0.3; if (x.status) f.note = "text layer unreadable"; } }
      delete f.error;
    } catch (e) { Object.assign(f, { state: "error", error: String(e.message).slice(0, 120) }); } n++; save(); } }));
  const c = {}; Object.values(F).forEach(f => { const k = f.state + (f.duplicate_of ? "/duplicate" : "") + (f.scan ? "/scan" : ""); c[k] = (c[k] || 0) + 1; }); console.log(`${n} tried`, c);
}

// screen: counts of each word family in the page's own text; a verdict needs a person or a rule in the manifest
function screenStep() {
  const fam = Object.entries(M.families).map(([k, v]) => [k, new RegExp(v, "gi")]), core = M.core || Object.keys(M.families), c = {};
  for (const i of pick(i => fs.existsSync(path.join(DIR, "pages", i.id + ".json")))) { const o = JSON.parse(fs.readFileSync(path.join(DIR, "pages", i.id + ".json"), "utf8")); let t = o.text; for (const cut of M.cut || []) { const k = t.search(new RegExp(cut)); if (k > 400) t = t.slice(0, k); }
    i.hits = Object.fromEntries(fam.map(([k, r]) => [k, (t.match(r) || []).length]).filter(x => x[1])); i.words = t.split(/\s+/).length; const s = core.reduce((a, k) => a + (i.hits[k] || 0), 0), inTitle = core.some(k => new RegExp(M.families[k], "i").test(i.title || ""));
    const m = (M.verdicts || {})[i.id]; i.score = s; i.verdict = m ? m.v : inTitle || s >= (M.include_at || 8) ? "include" : s >= (M.maybe_at || 2) ? "mention" : "exclude"; i.reason = m ? m.why : i.verdict === "exclude" ? "no heat or cooling pathway in the page's text" : i.verdict === "mention" ? "names heat or cooling in passing" : ""; c[i.verdict] = (c[i.verdict] || 0) + 1; }
  save(); console.log(c, next());
}

// extract: every footnote marker, note entry and outside link of included pages, as an occurrence ledger
function extractStep() {
  const occ = [], audit = [];
  for (const i of pick(i => i.verdict === "include")) { const o = JSON.parse(fs.readFileSync(path.join(DIR, "pages", i.id + ".json"), "utf8")); let n = 0; const push = x => occ.push(Object.assign({ id: `${i.id}#${++n}`, doc: i.id }, x));
    const marks = o.sups.filter(s => /^\[?\d{1,3}([,\s–-]+\d{1,3})*\]?$/.test(s.marker)), nums = marks.flatMap(s => { const e = s.marker.replace(/[\[\]\s]/g, "").split(",").filter(Boolean); return e.flatMap(p => { const [a, b] = p.split(/[–-]/).map(Number); return b && b > a && b - a < 40 ? Array.from({ length: b - a + 1 }, (_, k) => a + k) : [a]; }); });
    marks.forEach(s => push({ kind: "marker", marker: s.marker, context: s.context })); o.links.filter(l => !new RegExp(M.internal || "$^").test(l.href)).forEach(l => push({ kind: "link", url: l.href, raw: l.text, context: l.context })); (o.links.filter(l => new RegExp(M.internal || "$^").test(l.href) && /\/article\//.test(l.href))).forEach(l => push({ kind: "internal", url: l.href, raw: l.text, context: l.context }));
    const lines = o.text.split("\n").map(x => x.trim()), notes = []; let exp = 1; for (let k = 0; k < lines.length; k++) { const m = lines[k].match(/^\[?(\d{1,3})[\].\s]+(.{12,})/) || (lines[k] === String(exp) && lines[k + 1] && lines[k + 1].length > 12 ? [0, lines[k], lines[k + 1]] : null); if (m && Number(m[1]) === exp && k > lines.length * 0.4) { notes.push({ n: exp, text: m[2] }); exp++; } } notes.forEach(x => push({ kind: "note", marker: String(x.n), raw: x.text }));
    const mx = Math.max(0, ...nums); audit.push({ doc: i.id, title: i.title, markers: marks.length, distinct: new Set(nums).size, highest: mx, notes: notes.length, missing_numbers: Array.from({ length: mx }, (_, k) => k + 1).filter(k => !nums.includes(k)), unmatched: [...new Set(nums)].filter(k => k > notes.length), outside_links: o.links.length }); }
  fs.writeFileSync(path.join(DIR, "extract", "occurrences.json"), JSON.stringify(occ, null, 1)); fs.writeFileSync(path.join(DIR, "extract", "audit.json"), JSON.stringify(audit, null, 1));
  const k = {}; occ.forEach(x => { k[x.kind] = (k[x.kind] || 0) + 1; }); console.log(`${audit.length} documents, ${occ.length} occurrences`, k, `distinct outside addresses ${new Set(occ.filter(x => x.url && x.kind === "link").map(x => x.url.replace(/[#?].*$/, ""))).size}`);
}
const run = { seed, fetch: fetchStep, files: filesStep, screen: async () => screenStep(), extract: async () => extractStep(), status: async () => console.log(next()) }[step];
if (!run) { console.error("unknown step " + step); process.exit(2); }
run().then(() => { save(); next(); }).catch(e => { save(); console.error(e); process.exit(1); });
