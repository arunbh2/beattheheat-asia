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
  // one frame for all six (320 x 150, text at 13 to 14 units so it stays readable at 320px), six different forms: each
  // form follows what its figure is. Words that qualify it (projection, illustrative, on record) are the caption's label.
  const svg = (inner, cls = "") => `<svg class="lv-svg${cls ? " " + cls : ""}" viewBox="0 0 320 150" aria-hidden="true" focusable="false">${inner}</svg>`;
  const txt = (x, y, s, cls = "", anchor = "") => `<text x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ""}${cls ? ` class="${cls}"` : ""}>${esc(s)}</text>`;
  const f1 = v => +v.toFixed(1), cap = (c, t) => [c.k, t || c.t];

  // 1. the cooling trap: the projection the source check found, as two bars from zero; dashed, since neither is observed
  (() => {
    const id = "nx-iecc-ac-paper", term = "AC-driven peak demand could reach 120 GW by 2030 and 180 GW by 2035";
    const m = G.found(id, [term]) && term.match(/(\d+) GW by (\d{4}) and (\d+) GW by (\d{4})/);
    if (!m) return held.push("cooling trap: the projection's terms are not confirmed");
    const rows = [[m[2], +m[1]], [m[4], +m[3]]], top = Math.max(...rows.map(r => r[1])), w = 196;
    visuals["/understand/cooling-trap/"] = { cap: cap(L.cap.cooling), svg: svg(rows.map(([y, v], i) => { const yy = 18 + i * 58;
      return txt(0, yy + 27, y, "lv-lab") + `<rect x="44" y="${yy}" width="${f1(w * v / top)}" height="42" class="lv-proj"/>` + txt(44 + w * v / top + 8, yy + 28, `${v} GW`, "lv-big"); }).join("") + `<path d="M44 10V126" class="lv-axis"/>` + txt(44, 144, "0", "", "middle")) };
  })();

  // 2. food, seeds and cold chains: four places a harvest passes, with the packhouse the source counts brought forward
  (() => {
    const id = "agri-2025-nccd-cold-chain-transition", term = "which recorded 249 packhouses at that time";
    const line = (fs.readFileSync(path.join(__dirname, "..", "system-lenses-text.js"), "utf8").match(/recorded (\d+) packhouses in (\d{4})/) || []);
    const n = (term.match(/(\d+) packhouses/) || [])[1];
    if (!G.found(id, [term]) || !line[1] || line[1] !== n) return held.push("food: the packhouse count is not confirmed, or the page line and the checked term differ");
    visuals["/understand/food-and-agriculture/"] = { cap: cap(L.cap.food, L.cap.food.t(line[2])), svg: svg(
      `<path d="M0 118H320" class="lv-axis"/><path d="M4 118q8 -20 16 0M20 118q8 -26 16 0M36 118q8 -20 16 0M12 104v-16M28 100v-20M44 104v-16M12 94l-6 -6M12 94l6 -6M28 88l-7 -7M28 88l7 -7M44 94l-6 -6M44 94l6 -6" class="lv-line"/>` +
      `<path d="M82 118V76L118 56L154 76V118Z" class="lv-hotbox"/><path d="M104 118V92H132V118M90 82H146" class="lv-line"/>` +
      `<path d="M190 118V78H238V118M190 78l6 -8h36l6 8M200 118V92h28v26M214 98v14M208 101l12 8M220 101l-12 8" class="lv-line"/>` +
      `<path d="M270 118V86M314 118V86M266 86h52l-6 -14h-40zM274 104h36" class="lv-line"/><g class="lv-line lv-arr">${[[58, 16], [162, 18], [246, 14]].map(([x, w]) => `<path d="M${x} 108h${w}" marker-end="url(#lv-a)"/>`).join("")}</g><defs><marker id="lv-a" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0l8 4-8 4z"/></marker></defs>` +
      txt(118, 42, n, "lv-huge", "middle") + [[26, 0], [118, 1], [214, 2], [292, 3]].map(([x, i]) => txt(x, 140, L.chain[i], i === 1 ? "lv-lab" : "", "middle")).join("")) };
  })();

  // 3. heat and security: an illustration, labelled so: one failure and the three services that lean on it. The links draw
  // themselves once when first seen; without motion they are simply there
  visuals["/heat-and-security/"] = { cap: cap(L.cap.security), svg: svg(
    `<path d="M20 116L34 52H46L60 116M26 90H54M31 68H49M22 52H58M24 60v-8M56 60v-8M34 52L49 68M46 52L31 68M31 68L54 90M49 68L26 90M26 90L60 116M54 90L20 116" class="lv-line"/>` + txt(40, 140, L.flow[0], "lv-lab", "middle") +
    [24, 74, 124].map((y, i) => `<path d="M70 ${84 + (i - 1) * 6}C120 ${84 + (i - 1) * 6} 130 ${y} 178 ${y}" pathLength="1" class="lv-dep"/><path d="M178 ${y - 6}l11 6l-11 6z" class="lv-tip"/>` + txt(238, y + 5, L.flow[i + 1], "lv-lab")).join("") +
    `<path d="M212 10c-7 10 -10 14 -10 19a10 10 0 0 0 20 0c0 -5 -3 -9 -10 -19M207 62h10v8h8v10h-8v8h-10v-8h-8v-10h8zM199 114h26v22h-26zM199 121h26M209 114v7M215 114v7" class="lv-line"/>`, "lv-svg--flow") };

  // 4. public finance: the review of plans, one page per plan, from the record the map already shows
  (() => {
    const st = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "STALLS.json"), "utf8")).find(s => s.id === "money");
    const m = st && st.fact.match(/Of the (\d+) plans, (\d+) discussed funding/), y = st && (st.source.label.match(/(\d{4})/) || [])[1];
    if (!m || !y) return held.push("public finance: the review's figures are no longer in STALLS (money)");
    const n = +m[1], k = +m[2], per = Math.ceil(n / 3), g = 320 / per, F = L.cap.finance;
    visuals["/fund/public-finance/"] = { cap: cap(F, F.t(n, y)), svg: svg(Array.from({ length: n }, (_, i) => { const x = f1((i % per) * g + 1), yy = 2 + Math.floor(i / per) * 36;
      return `<path d="M${x} ${yy}h13l6 6v22h-19z" class="${i < k ? "lv-on" : "lv-off"}"/>`; }).join("") +
      txt(0, 138, String(k), "lv-huge") + txt(String(k).length * 17 + 6, 138, F.on, "lv-lab") + txt(178, 138, String(n - k), "lv-big") + txt(178 + String(n - k).length * 11 + 6, 138, F.off)) };
  })();

  // 5. banks, microfinance and regulators: every document the lens reads, one dot each, a row for each kind of author
  (() => {
    const all = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "static", "finance-and-banking-sources.json"), "utf8")).sources
      .filter(s => /\/fund\/banks-regulators\/$/.test(s.page));
    if (!all.length) return held.push("banks: no documents for the lens in finance-and-banking-sources.json");
    const kinds = [...new Set(all.map(s => s.kind))].map(k => [k, all.filter(s => s.kind === k).length]), top = Math.max(...kinds.map(k => k[1])), step = Math.min(15, 286 / top);
    visuals["/fund/banks-regulators/"] = { cap: cap(L.cap.banks, L.cap.banks.t(all.filter(s => s.check === "checked").length, all.length)), svg: svg(kinds.map(([k, c], i) => { const y = 14 + i * 49;
      return txt(0, y, k, "lv-lab") + Array.from({ length: c }, (_, j) => `<circle cx="${f1(6 + j * step)}" cy="${y + 16}" r="5" class="lv-on"/>`).join("") + txt(f1(6 + (c - 1) * step + 14), y + 21, String(c), "lv-big"); }).join("")) };
  })();

  // 6. private capital and markets: the risk-finance schemes on record, one tick each, by whether a payout was traced
  (() => {
    const sc = require("../riskfin-data.js").schemes, KNOWN = ["paid", "activated", "never", "unknown"], Q = L.cap.capital;
    if (sc.length !== C.schemes) return held.push(`private capital: riskfin has ${sc.length} schemes, counts.json says ${C.schemes}`);
    if (sc.some(s => !KNOWN.includes(s.paid))) return held.push("private capital: a scheme has a payout state outside PAYS");
    const paid = sc.filter(s => s.paid === "paid").length, per = Math.ceil(sc.length / 2), g = 320 / per, tick = (a, b) => { let d = ""; for (let i = a; i < b; i++) d += `M${f1((i % per) * g + 2)} ${4 + Math.floor(i / per) * 48}v36`; return d; };
    visuals["/fund/private-capital/"] = { cap: cap(Q, Q.t(sc.length)), svg: svg(`<path d="${tick(0, paid)}" class="lv-tick"/><path d="${tick(paid, sc.length)}" class="lv-tick lv-tick--no"/>` +
      txt(0, 138, String(paid), "lv-huge") + txt(String(paid).length * 17 + 6, 138, Q.on, "lv-lab") + txt(178, 138, String(sc.length - paid), "lv-big") + txt(178 + String(sc.length - paid).length * 11 + 6, 138, Q.off)) };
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
