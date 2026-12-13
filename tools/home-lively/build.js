/* Common Shade: the homepage made tactile (LIVELY in tools/home-text.js; the owner's request, 13 December 2026).
   Called by tools/build-home.js only while LIVELY.on is true. It returns:
     visuals  one small drawing per sector card, each of a figure read here from the data or from the terms the source
              check found (tools/source-gate.js), with its caption; a figure that can no longer be read leaves that card
              with its old ring and is named in the build output
     head     the stylesheet link (/home-lively.css)
     loader   a small script that loads /home-lively.js once the page has loaded
   and writes /home-lively.js (the cities' snapshot words and data, then tools/home-lively/lively.js) and
   /home-lively.json (real records behind each part of the two evidence bars, loaded only when a reader asks for one).
   Nothing here fetches anything: the city snapshot reads the readings the live ticker already keeps in the browser. */
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../source-gate.js");

/* words with a function become a template with {0}, {1}, filled in the browser by F() */
function tpl(o) { const r = {}; for (const k in o) { const v = o[k]; r[k] = typeof v === "function" ? v("{0}", "{1}") : v && typeof v === "object" ? tpl(v) : v; } return r; }
module.exports = function lively({ D, C, L, esc, ROOT, V, S, G: GATE, ORDER }) {
  const held = [], visuals = {};
  const W = 240, H = 64;
  const svg = (inner, cls = "") => `<svg class="lv-svg${cls ? " " + cls : ""}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${inner}</svg>`;
  const txt = (x, y, s, anchor = "middle", cls = "") => `<text x="${x}" y="${y}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ""}>${esc(s)}</text>`;
  const tint = p => `color-mix(in srgb, var(--ink) ${p}%, var(--canvas))`;

  // 1. the cooling trap: the projection the source check found, as two points on a dashed line
  (() => {
    const id = "nx-iecc-ac-paper", term = "AC-driven peak demand could reach 120 GW by 2030 and 180 GW by 2035";
    const m = G.found(id, [term]) && term.match(/(\d+) GW by (\d{4}) and (\d+) GW by (\d{4})/);
    if (!m) return held.push("cooling trap: the projection's terms are not confirmed");
    const [, a, y1, b, y2] = m, x0 = 20, x1 = 150, ya = 40, yb = 14;
    visuals["/understand/cooling-trap/"] = { cap: L.cap.cooling(a, b, y1, y2), svg: svg(
      `<line x1="8" y1="62" x2="232" y2="62" class="lv-base"/><line x1="${x0}" y1="${ya}" x2="${x1}" y2="${yb}" class="lv-proj"/>` +
      `<circle cx="${x0}" cy="${ya}" r="5" class="lv-hot"/><circle cx="${x1}" cy="${yb}" r="5" class="lv-hot"/>` +
      txt(x0 + 8, ya + 15, `${a} GW · ${y1}`, "start", "lv-num") + txt(x1 + 11, yb + 4, `${b} GW · ${y2}`, "start", "lv-num")) };
  })();

  // 2. food, seeds and cold chains: the chain, with the packhouse the source counts marked
  (() => {
    const id = "agri-2025-nccd-cold-chain-transition", term = "which recorded 249 packhouses at that time";
    const line = (fs.readFileSync(path.join(__dirname, "..", "system-lenses-text.js"), "utf8").match(/recorded (\d+) packhouses in (\d{4})/) || []);
    const n = (term.match(/(\d+) packhouses/) || [])[1];
    if (!G.found(id, [term]) || !line[1] || line[1] !== n) return held.push("food: the packhouse count is not confirmed, or the page line and the checked term differ");
    const xs = [14, 84, 156, 226], y = 22, at = ["start", "middle", "middle", "end"], dx = [-6, 0, 0, 6];
    visuals["/understand/food-and-agriculture/"] = { cap: L.cap.food(n, line[2]), svg: svg(
      `<line x1="${xs[0]}" y1="${y}" x2="${xs[3]}" y2="${y}" class="lv-link"/>` +
      xs.map((x, i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 9 : 6}" class="${i === 1 ? "lv-hot" : "lv-node"}"/>` + txt(x + dx[i], 52, L.chain[i], at[i], i === 1 ? "lv-strong" : "")).join("")) };
  })();

  // 3. heat and security: an illustration, labelled so, of a failure travelling along four links; the pulse plays once
  (() => {
    const xs = [14, 84, 156, 226], y = 22, at = ["start", "middle", "middle", "end"], dx = [-6, 0, 0, 6];
    visuals["/heat-and-security/"] = { cap: L.cap.security, svg: svg(
      `<line x1="${xs[0]}" y1="${y}" x2="${xs[3]}" y2="${y}" class="lv-link"/>` +
      xs.map((x, i) => `<circle cx="${x}" cy="${y}" r="6" class="lv-node"/>` + txt(x, 52, L.flow[i])).join("") +
      `<circle cx="${xs[0]}" cy="${y}" r="6" class="lv-pulse"/>`, "lv-svg--flow") };
  })();

  // 4. public finance: the review of plans, one cell per plan, from the record the map already shows
  (() => {
    const st = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "STALLS.json"), "utf8")).find(s => s.id === "money");
    const m = st && st.fact.match(/Of the (\d+) plans, (\d+) discussed funding/), y = st && (st.source.label.match(/(\d{4})/) || [])[1];
    if (!m || !y) return held.push("public finance: the review's figures are no longer in STALLS (money)");
    const n = +m[1], k = +m[2], gap = 2, w = (W - 16 - gap * (n - 1)) / n;
    visuals["/fund/public-finance/"] = { cap: L.cap.finance(k, n, y), svg: svg(
      Array.from({ length: n }, (_, i) => `<rect x="${(8 + i * (w + gap)).toFixed(2)}" y="12" width="${w.toFixed(2)}" height="28" rx="1" class="${i < k ? "lv-on" : "lv-off"}"/>`).join("") +
      txt(8, 58, `${k}`, "start", "lv-num") + txt(W - 8, 58, `${n}`, "end", "lv-num lv-soft")) };
  })();

  // 5. banks, microfinance and regulators: every document the lens reads, one dot each, by who wrote it (never a score)
  (() => {
    const all = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "static", "finance-and-banking-sources.json"), "utf8")).sources
      .filter(s => /\/fund\/banks-regulators\/$/.test(s.page));
    if (!all.length) return held.push("banks: no documents for the lens in finance-and-banking-sources.json");
    const kinds = [...new Set(all.map(s => s.kind))], TONE = [100, 60, 32];
    let x = 10, dots = "";
    const r = 3.4, step = Math.min(8.2, (W - 20 - (kinds.length - 1) * 12) / all.length);
    kinds.forEach((k, ki) => { all.filter(s => s.kind === k).forEach(s => { const ok = s.check === "checked";
      dots += `<circle cx="${x.toFixed(2)}" cy="22" r="${r}" style="${ok ? `fill:${tint(TONE[ki] || 32)}` : `fill:none;stroke:${tint(TONE[ki] || 32)}`}"/>`; x += step; });
      const cnt = all.filter(s => s.kind === k).length;
      dots += txt((x - step - (cnt - 1) * step / 2).toFixed(2), 52, String(cnt), "middle", "lv-num"); x += 12; });
    const parts = kinds.map(k => `${all.filter(s => s.kind === k).length} ${k.toLowerCase()}`).join(", ");
    visuals["/fund/banks-regulators/"] = { cap: L.cap.banks(parts, all.filter(s => s.check === "checked").length), svg: svg(dots) };
  })();

  // 6. private capital and markets: the risk-finance schemes on record, by whether a payout was traced
  (() => {
    const R = require("../riskfin-data.js"), sc = R.schemes, order = ["paid", "activated", "never", "unknown"];
    if (sc.length !== C.schemes) return held.push(`private capital: riskfin has ${sc.length} schemes, counts.json says ${C.schemes}`);
    const cnt = order.map(o => sc.filter(s => s.paid === o).length);
    if (cnt.reduce((a, b) => a + b, 0) !== sc.length) return held.push("private capital: a scheme has a payout state outside PAYS");
    const fill = ["var(--ink)", tint(52), tint(32), "var(--line)"];
    let x = 8, segs = ""; const span = W - 16;
    cnt.forEach((c, i) => { const w = span * c / sc.length; if (w) segs += `<rect x="${x.toFixed(2)}" y="14" width="${Math.max(0, w - 2).toFixed(2)}" height="22" rx="2" style="fill:${fill[i]}"/>`; x += w; });
    visuals["/fund/private-capital/"] = { cap: L.cap.capital(cnt[0], sc.length), svg: svg(segs + txt(8, 56, String(cnt[0]), "start", "lv-num") + txt(W - 8, 56, String(sc.length), "end", "lv-num lv-soft")) };
  })();

  // the evidence samples: real records only, the same ones the bars count, in a fixed order that changes only with the data
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pick = (arr, key, n = 12) => arr.slice().sort((a, b) => hash(key(a)) - hash(key(b))).slice(0, n);
  const fine = t => typeof t === "string" && t.length >= 12 && t.length <= 220 && !/[<>{}]/.test(t) && !/\b(professor|lecturer|curriculum vitae|profile of)\b/i.test(t);
  const B = {};
  ORDER.forEach(g => { const rows = S.filter(s => s.grade === g && fine(s.title) && /^https?:\/\//.test(s.url || ""));
    B["k:" + g] = { n: S.filter(s => s.grade === g).length, r: pick(rows, s => s.title).map(s => ({ t: s.title, by: s.by, y: s.year, u: s.url, w: s.where, k: s.kind, lim: s.limit })) }; });
  const term = (r, want) => Object.entries(r.terms || {}).filter(([t, v]) => v === want && /[a-z]/i.test(t) && t.split(/\s+/).length >= 2 && t.length <= 140).map(([t]) => t).sort((a, b) => b.length - a.length)[0];
  const okRows = GATE.filter(r => r.ok && fine(r.title) && /^https?:\/\//.test(r.url || "") && term(r, true));
  const noRows = GATE.filter(r => !r.ok && fine(r.title) && /^https?:\/\//.test(r.url || "") && (!r.opened || term(r, false)));
  B["c:ok"] = { n: GATE.filter(r => r.ok).length, r: pick(okRows, r => r.id).map(r => ({ t: r.title, by: r.publisher, y: r.year, u: r.url, st: "found", term: term(r, true) })) };
  B["c:no"] = { n: GATE.filter(r => !r.ok).length, r: pick(noRows, r => r.id).map(r => ({ t: r.title, by: r.publisher, y: r.year, u: r.url, st: r.opened ? "missing" : "closed", term: r.opened ? term(r, false) : undefined })) };
  const clean = o => JSON.parse(JSON.stringify(o, (k, v) => (v === null || v === "" || v === "undefined" || v === undefined) ? undefined : v));
  fs.writeFileSync(path.join(ROOT, "home-lively.json"), JSON.stringify(clean(B)) + "\n");

  // the cities in the ticker, with the heat action plan words each city's own dossier shows
  const P = D.CITY_PROFILES, HAP = D.CITY_HAP;
  const cities = D.LIVE_CITIES.map(c => { const p = (Array.isArray(P) ? P.find(x => x.id === c.id) : P[c.id]) || {};
    const st = p.hap && p.hap.status; if (!st || !HAP[st]) held.push(`city ${c.id}: no heat action plan status`);
    if (!fs.existsSync(path.join(ROOT, "cities", c.id, "index.html"))) held.push(`city ${c.id}: no dossier page`);
    return { id: c.id, n: c.name, c: c.country, w: c.wbgt ? 1 : 0, s: st || "", h: HAP[st] || "" }; });
  const src = fs.readFileSync(path.join(__dirname, "lively.js"), "utf8");
  fs.writeFileSync(path.join(ROOT, "home-lively.js"), `/* Common Shade: the homepage made tactile. Generated by tools/home-lively/build.js; edit there. */\nwindow.LV=${JSON.stringify({ cities, L: tpl({ sample: L.sample, why: L.why, status: L.status, city: L.city }), v: V })};\n${src}`);

  if (held.length) console.log("home-lively: held back -", held.join("; "));
  return {
    visuals, held,
    head: `\n<link rel="stylesheet" href="/home-lively.css?v=${V}">`,
    loader: `\n<script>(function(){function go(){var s=document.createElement("script");s.src="/home-lively.js?v=${V}";s.defer=true;document.body.appendChild(s)}if(document.readyState==="complete")go();else addEventListener("load",go)})();</script>`,
  };
};
