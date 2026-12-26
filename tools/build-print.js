/* ==========================================================
   Builds the printable one-pagers in /print/ from data.js.
   Run by tools/build-static.js (or on its own: node tools/build-print.js).

   Each sheet is a single A4 page with the Common Shade brand,
   the beta disclaimer, the CC BY 4.0 licence and a QR code back to
   the live page. QR codes need the "qrcode" package (npm install);
   without it the sheet prints the web address instead.
   ========================================================== */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), SITE = "https://beattheheat.asia";
let QR = null; try { QR = require("qrcode"); } catch (e) { /* optional */ }
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + `
;Object.assign(this, { HOME_HEATS, GLOSSARY, GUIDE, LIVE_CITIES, CITY_HAP, LOOPS, LEVERS, ORGANISATIONS, WORKED_EXAMPLES, AT_RISK,
  HEATWAVES, HEATWAVES_NOTE, COOL_PLACES, COOL_TRAPS, COOL_COST_NOTE, COOL_FX, STALLS, LIVE_FINGERPRINT, LOOP_STAKES, STRAIN, COOL_ASK, ACTION_SETTINGS, ACTION_LINES, INSTITUTIONS, FINANCE, EVIDENCE_STATUS });`, ctx);
Object.assign(ctx, require("./data-blocks.js")());   // plus build-only blocks (not in data.js)
const D = ctx, TODAY = new Date().toISOString().slice(0, 10);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const short = u => String(u).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const srcList = list => `<ol class="srcs">${list.map(s => `<li>${esc(s.label)}. <a href="${esc(s.url)}">${esc(short(s.url))}</a></li>`).join("")}</ol>`;
const loop = id => D.LOOPS.find(l => l.id === id), lever = id => D.LEVERS.find(v => v.id === id);
// the actions that cut a link in a cycle, as the live map computes them
const loopLevers = l => { const e = l.path.map((id, i) => id + ">" + l.path[(i + 1) % l.path.length]); return D.LEVERS.filter(v => e.includes(v.edge.join(">"))); };
const FX = D.COOL_FX.inrPerUsd;
const usd = n => { const v = n / FX, e = 10 ** (Math.floor(Math.log10(v)) - 1); return "US$" + (v >= 10 ? (Math.round(v / e) * e).toLocaleString("en-US") : String(Math.round(v * 10) / 10)); };
const inr = n => n >= 10000000 ? `₹${+(n / 10000000).toFixed(2)} crore` : n >= 100000 ? `₹${+(n / 100000).toFixed(1)} lakh` : `₹${n.toLocaleString("en-IN")}`;
const stall = id => (D.STALLS || []).find(s => s.id === id);

const CSS = `
@page { size: A4; margin: 11mm 12mm 12mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Hanken Grotesk", "Segoe UI", Roboto, Arial, sans-serif; color: #16202B; background: #E9E4DC; font-size: 9.6pt; line-height: 1.42; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.sheet { width: 210mm; min-height: 297mm; margin: 14px auto; background: #FAF7F2; padding: 11mm 12mm 10mm; box-shadow: 0 2px 18px rgba(0,0,0,.15); }
.fit { display: flex; flex-direction: column; min-height: 273mm; }
.bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #16202B; padding-bottom: 6px; }
.brand { display: flex; align-items: center; gap: 7px; font-family: Anton, Impact, sans-serif; font-size: 15pt; letter-spacing: .02em; }
.brand i { width: 13px; height: 13px; border-radius: 50%; background: #F26430; border: 2.5px solid #16202B; }
.kind { font-size: 8pt; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #9A3A12; text-align: right; }
h1 { font-family: Anton, Impact, sans-serif; font-weight: 400; font-size: 25pt; line-height: 1.02; margin: 9px 0 4px; }
.lede { font-size: 10.5pt; color: #39424D; max-width: 165mm; }
h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: .06em; margin: 9px 0 4px; color: #16202B; border-top: 1.5px solid #16202B; padding-top: 5px; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 7mm; }
.cols3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
.box { padding: 6px 8px; border-radius: 6px; background: #fff; border: 1px solid #E2DACE; }
.box b.big { display: block; font-family: Anton, Impact, sans-serif; font-weight: 400; font-size: 17pt; line-height: 1.05; color: #D7263D; }
.hot { border-left: 4px solid #D7263D; } .cool { border-left: 4px solid #2C6E9E; } .good { border-left: 4px solid #2A9D8F; background: #EAF6F4; }
ul.tight, ol.tight { padding-left: 15px; } ul.tight li, ol.tight li { margin: 2px 0; }
.check li { list-style: none; position: relative; padding-left: 17px; margin: 3px 0; }
.check li::before { content: ""; position: absolute; left: 0; top: 2px; width: 10px; height: 10px; border: 1.5px solid #16202B; border-radius: 2px; background: #fff; }
.tag { display: inline-block; padding: 1px 6px; border-radius: 9px; font-size: 7.5pt; font-weight: 800; color: #fff; }
.t-plan { background: #1D6E64; } .t-building { background: #9A5B00; } .t-none { background: #D7263D; }
table { width: 100%; border-collapse: collapse; font-size: 8.4pt; }
th { text-align: left; font-size: 7.5pt; text-transform: uppercase; letter-spacing: .05em; border-bottom: 1.5px solid #16202B; padding: 3px 4px; }
td { border-bottom: 1px solid #E2DACE; padding: 3px 4px; vertical-align: top; }
.srcs { padding-left: 14px; font-size: 7.2pt; color: #5E6570; } .srcs li { margin: 1px 0; } .srcs a { color: #5E6570; text-decoration: none; }
.grow { flex: 1; }
footer { margin-top: 7px; border-top: 2.5px solid #16202B; padding-top: 6px; display: grid; grid-template-columns: 1fr 22mm; gap: 6mm; font-size: 7pt; color: #39424D; }
footer p + p { margin-top: 2px; } footer b { color: #16202B; }
.qr { width: 22mm; text-align: center; font-size: 6.5pt; } .qr svg { width: 22mm; height: 22mm; display: block; }
.tools { width: 210mm; margin: 14px auto 0; display: flex; gap: 10px; align-items: center; font-size: 10pt; }
.tools button, .tools a { padding: 8px 16px; border-radius: 999px; border: 2px solid #16202B; background: #F26430; color: #16202B; font: inherit; font-weight: 800; cursor: pointer; text-decoration: none; }
.tools a { background: #fff; }
/* on a phone screen: long source addresses wrap, and wide tables scroll inside the sheet instead of widening the page */
.srcs a, .sheet a { overflow-wrap: anywhere; }
@media screen and (max-width: 640px) { .sheet table { display: block; overflow-x: auto; max-width: 100%; } .sheet footer, .qr { min-width: 0; } .qr p, .sheet footer p { overflow-wrap: anywhere; } }
@media print { .csn-sub { display: none; } body { background: none; } .sheet { margin: 0; box-shadow: none; width: auto; min-height: 0; height: 273mm; padding: 0; overflow: hidden; } .tools { display: none; } a { color: inherit; } .sheet.two { height: auto; overflow: visible; } }
@media screen { .sheet.two { min-height: 594mm; } .sheet.two .fit { min-height: 505mm; } }
@media screen and (max-width: 820px) { .sheet { width: auto; margin: 8px; min-height: 0; } .fit { zoom: 1 !important; min-height: 0 !important; } .tools { width: auto; margin: 8px; flex-wrap: wrap; } .cols, .cols3 { grid-template-columns: 1fr; } }
`;

async function qr(url) {
  if (!QR) return `<p>${esc(short(url))}</p>`;
  const svg = await QR.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#16202B", light: "#FAF7F2" } });
  return `${svg}<p>Scan for the live page</p>`;
}
async function sheet({ slug, kind, title, lede, body, live, sources, undated, pages = 1 }) {
  const url = `${SITE}/print/${slug}/`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Common Shade ${pages === 2 ? "two-page sheet" : "one-pager"}</title>
<meta name="description" content="${esc(lede)}">
<link rel="canonical" href="${url}"><link rel="license" href="https://creativecommons.org/licenses/by/4.0/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Common Shade"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(lede)}"><meta property="og:image" content="${SITE}/images/social-share-cs.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/fonts/fonts.css?v=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2316202B'/%3E%3Cpath d='M5 14 Q16 4 27 14' fill='none' stroke='%23F26430' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M9 13 V27 M23 13 V27' stroke='%23F6E7D7' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<style>${CSS}</style>
</head>
<body>
<nav class="tools" aria-label="Page tools"><button type="button" onclick="window.print()">Print or save as PDF</button><a href="${esc(live)}">Open the live page</a><a href="/print/">All one-pagers</a></nav>
<main class="sheet${pages === 2 ? " two" : ""}"><div class="fit">
  <div class="bar"><div class="brand"><i></i>COMMON SHADE</div><div class="kind">${esc(kind)}</div></div>
  <h1>${esc(title)}</h1>
  <p class="lede">${esc(lede)}</p>
  ${body}
  <div class="grow"></div>
  ${sources && sources.length ? `<h2>Sources</h2>${srcList(sources)}` : ""}
  <footer>
    <div>
      <p><b>Common Shade</b> · A living map of extreme heat in South and Southeast Asia, updated as the evidence grows. Live page: ${esc(short(live.startsWith("http") ? live : SITE + live))}</p>
      <p>Common Shade is in beta, currently at beattheheat.asia. A group of organisations is helping shape it as a shared endeavour for protection from extreme heat. It is an independent, work-in-progress project, not an official publication of any one organisation. Listing an organisation does not imply its partnership, affiliation or endorsement.</p>
      <p><b>Licence:</b> © Common Shade contributors. Shared under Creative Commons Attribution 4.0 (CC BY 4.0, creativecommons.org/licenses/by/4.0): you may copy, adapt, translate and share this sheet, with credit to Common Shade and a link to beattheheat.asia. Sources cited remain their owners’. ${undated ? "Check the live page for updates." : `Printed from the map’s data on ${TODAY}; check the live page for updates.`}</p>
    </div>
    <div class="qr">${await qr(live.startsWith("http") ? live : SITE + live)}</div>
  </footer>
</div></main>
<script>
// fit the sheet to its A4 pages: shrink the content just enough, then keep the footer at the bottom
(function () { var f = document.querySelector(".fit"), max = ${pages === 2 ? "505" : "273"} * 96 / 25.4;
  function fit() { f.style.zoom = 1; f.style.minHeight = "0"; var h = f.scrollHeight, z = h > max ? max / h : 1;
    f.style.zoom = z.toFixed(3); f.style.minHeight = (max / z) + "px"; document.documentElement.dataset.fit = z.toFixed(3); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); fit(); window.addEventListener("beforeprint", fit); })();
</script>
</body>
</html>
`;
}

// a static drawing of a tin-roofed home with the four heats numbered
const houseSVG = () => { const zig = [...Array(15)].map((_, i) => `${230 + i * 30},${i % 2 ? 132 : 118}`).join(" ");
  const num = (n, x, y, hot) => `<circle cx="${x}" cy="${y}" r="15" fill="${hot ? "#F26430" : "#16202B"}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 5}" fill="#fff" font-size="15" font-weight="800" text-anchor="middle" font-family="'Hanken Grotesk',Arial">${n}</text>`;
  const arrows = [0, 1, 2, 3, 4].map(i => `<path d="M${270 + i * 80} 160 q 7 9 0 18 q -7 9 0 18" fill="none" stroke="#D7263D" stroke-width="4" stroke-linecap="round"/><path d="M${263 + i * 80} 192 L${270 + i * 80} 203 L${277 + i * 80} 192" fill="none" stroke="#D7263D" stroke-width="4" stroke-linecap="round"/>`).join("");
  return `<svg viewBox="0 0 720 320" role="img" aria-label="A tin-roofed home with four heats: outdoor air, the roof, radiant heat and indoor air" style="width:100%;height:auto;display:block;border-radius:6px">
    <rect width="720" height="320" fill="#F8D9B8"/><circle cx="650" cy="55" r="26" fill="#F26430"/><rect y="290" width="720" height="30" fill="#D8B585"/>
    <rect x="76" y="210" width="6" height="80" fill="#6B5444"/><rect x="52" y="176" width="54" height="38" rx="4" fill="#F4F2EE" stroke="#16202B" stroke-width="3"/>
    <rect x="245" y="132" width="420" height="158" fill="#F6C5B0" stroke="#16202B" stroke-width="5"/><rect x="610" y="185" width="30" height="40" fill="#BFD4E6" stroke="#16202B" stroke-width="3"/>
    <g fill="none" stroke="#16202B" stroke-width="5" stroke-linecap="round"><circle cx="360" cy="206" r="11"/><path d="M360 217 V252 M342 234 L360 226 L378 234 M360 252 L348 280 M360 252 L372 280"/><circle cx="470" cy="206" r="11"/><path d="M470 217 V252 M452 234 L470 226 L488 234 M470 252 L458 280 M470 252 L482 280"/></g>
    ${arrows}<polygon points="230,140 ${zig} 680,140" fill="#E0442B" stroke="#16202B" stroke-width="4" stroke-linejoin="round"/>
    ${num(1, 79, 160)}${num(2, 455, 96, true)}${num(3, 300, 185)}${num(4, 590, 265)}</svg>`; };

async function build() {
  const out = {}, list = [];
  const add = (slug, meta, html) => { out[slug] = html; list.push(Object.assign({ slug }, meta)); };
  const H = D.HOME_HEATS, cpr = stall("money") && stall("money").source, nights = H.night.source;

  // 0. The workshop guide: a running order for a 90-minute session (part 35)
  if (D.GUIDE) {
    const G = D.GUIDE;
    const body = `<h2>Running order</h2><table><tr><th style="width:14%">Minutes</th><th style="width:44%">What happens</th><th>Why</th></tr>
        ${G.workshop.map(w => `<tr><td><b>${esc(w.time)}</b></td><td><b>${esc(w.what)}</b></td><td>${esc(w.why)}</td></tr>`).join("")}</table>
      <h2>The five tools, in the order they build on each other</h2><table><tr><th style="width:26%">Tool</th><th>What you leave with</th><th style="width:16%">Time</th></tr>
        ${G.toolkit.map(t => `<tr><td><b>${t.n}. ${esc(t.verb)}</b><br>${esc(t.name)}</td><td>${esc(t.take)}</td><td>${esc(t.time)}</td></tr>`).join("")}</table>
      <div class="cols" style="margin-top:4px"><div><h2>Tips for the facilitator</h2><ul class="tight">${G.workshopTips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
        <div><h2>Before the session</h2><ul class="check">${["Choose the place the room knows best.", "Open the map, the worker exercise and the plan in three tabs.", "Check the projector shows small text clearly.", "Decide who records what is agreed."].map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
      <p style="margin-top:6px"><b>Start here:</b> beattheheat.asia/guide/ · <b>The tools:</b> beattheheat.asia/a-week-in-the-heat/ · /plan/ · /together/</p>`;
    add("workshop-guide", { kind: "Facilitator’s guide · For anyone running a session with officials, funders or NGOs", title: "Using Common Shade in a 90-minute workshop", for: "Facilitators" },
      await sheet({ slug: "workshop-guide", kind: "Facilitator’s guide · For anyone running a session with officials, funders or NGOs", title: "Using Common Shade in a 90-minute workshop",
        lede: "A shared picture first, then the felt experience of one worker’s week, then a plan with owners, money and triggers, and decisions recorded before people leave.", body, live: "/guide/",
        sources: [{ label: "Common Shade: how to use this site", url: "https://beattheheat.asia/guide/" }] }));
  }

  // 0b. The same 90 minutes for a community group or workers' organisation
  if (D.GUIDE && D.GUIDE.workshopCommunity) {
    const G = D.GUIDE, blank = n => Array.from({ length: n }, () => "<tr><td style=\"height:34px\">&nbsp;</td><td></td><td></td><td></td><td></td></tr>").join("");
    const body = `<h2>Running order</h2><table><tr><th style="width:14%">Minutes</th><th style="width:44%">What happens</th><th>Why</th></tr>
        ${G.workshopCommunity.map(w => `<tr><td><b>${esc(w.time)}</b></td><td><b>${esc(w.what)}</b></td><td>${esc(w.why)}</td></tr>`).join("")}</table>
      <h2>Our heat plan: what we will do, and what we will ask</h2>
      <table><tr><th style="width:28%">What we will do ourselves, or ask for</th><th style="width:20%">Who we will ask</th><th style="width:16%">Who carries it</th><th style="width:14%">By when</th><th>What happened</th></tr>${blank(5)}</table>
      <p style="font-size:.85em;margin-top:4px">Write each request as an invitation to work together: what would help, why it matters to people here, and what the group can offer in return.</p>
      <div class="cols" style="margin-top:4px"><div><h2>Tips for the person leading</h2><ul class="tight">${G.workshopCommunityTips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
        <div><h2>Before the meeting</h2><ul class="check">${G.workshopCommunityBefore.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
      <p style="margin-top:6px"><b>The tools:</b> <span style="white-space:nowrap">beattheheat.asia/a-week-in-the-heat/</span> · <span style="white-space:nowrap">/practical/</span> · <span style="white-space:nowrap">/together/</span> · <b>Action cards to print:</b> <span style="white-space:nowrap">/print/actions-work/</span> · <span style="white-space:nowrap">/print/actions-homes/</span> · <span style="white-space:nowrap">/print/actions-neighbourhoods/</span></p>`;
    const kind = "Facilitator’s guide · For community groups and workers’ organisations", title = "A 90-minute heat meeting for your community or workplace";
    add("community-workshop-guide", { kind, title, for: "Community groups" },
      await sheet({ slug: "community-workshop-guide", kind, title,
        lede: "Start from what people know, follow one worker’s week, find what you can do yourselves, and agree what to ask of partners, written as invitations to work together.", body, live: "/guide/",
        sources: [{ label: "Common Shade: how to use this site", url: "https://beattheheat.asia/guide/" }] }));
  }

  // 1. Four heats in a home
  {
    const body = `<div class="cols" style="margin-top:8px"><div>${houseSVG()}
        <ol class="tight" style="margin-top:6px">${H.heats.map(h => `<li><b>${esc(h.name)}.</b> ${esc(h.text)}</li>`).join("")}</ol></div>
      <div><div class="box cool"><b>At night.</b> ${esc(H.night.text)}</div>
        <div class="cols3" style="grid-template-columns:1fr;gap:5px;margin-top:6px">${H.facts.map(f => `<div class="box"><b class="big">${esc(f.n)}</b>${esc(f.text)}</div>`).join("")}</div>
        <p style="margin-top:6px;font-size:8.6pt;color:#5E6570">${esc(H.nuance.text)}</p></div></div>
      <h2>Eight questions for your heat action plan</h2>
      <ul class="check cols">
        <li>Does your heat warning count hot nights, not only daytime highs?</li>
        <li>Do you know which neighbourhoods live under metal, asbestos or plastic roofs?</li>
        <li>Have you measured indoor and night-time temperatures in a sample of those homes? Low-cost loggers can do it.</li>
        <li>Is there a cool-roof programme for informal settlements, and does it reach renters?</li>
        <li>Are cooling spaces open in the evening and at night, near where people sleep?</li>
        <li>Do outreach teams check on people who are alone, older or ill, including after dark?</li>
        <li>Do housing upgrades protect tenants from rent rises and eviction?</li>
        <li>Is the plan funded, with a named owner? In a review of 37 Indian heat action plans, 11 discussed funding.</li>
      </ul>
      <div class="box good" style="margin-top:6px"><b>For heat plans.</b> ${esc(H.plans)}</div>`;
    add("four-heats", { kind: "One-pager · For municipal heat officers and housing departments", title: "Four heats in a home", for: "Municipal heat officers and housing departments" },
      await sheet({ slug: "four-heats", kind: "One-pager · For municipal heat officers and housing departments", title: "Four heats in a home",
        lede: "A heat warning gives one number. A family under a tin roof lives with four, and the worst of it often comes after dark.", body, live: "/story/#four-heats",
        sources: [...H.heats.filter(h => h.source).map(h => h.source), nights, ...H.facts.map(f => f.source), H.nuance.source, cpr].filter(Boolean) }));
  }

  // 1b. Weather, work and the person
  {
    const S = D.STRAIN, col = { weather: "#F6A27C", work: "#F2C14E", person: "#8CC5BC" }, pos = { weather: [150, 92], work: [230, 92], person: [190, 158] };
    const venn = `<svg viewBox="0 0 380 250" role="img" aria-label="Three overlapping circles: weather, work and the person. Heat strain is where they meet." style="width:100%;height:auto;display:block">
      ${S.parts.map(x => `<circle cx="${pos[x.id][0]}" cy="${pos[x.id][1]}" r="74" fill="${col[x.id]}" fill-opacity=".7" stroke="#16202B" stroke-width="2.5"/>`).join("")}
      <text x="122" y="70" font-size="14" font-weight="800" text-anchor="middle">WEATHER</text><text x="258" y="70" font-size="14" font-weight="800" text-anchor="middle">WORK</text><text x="190" y="200" font-size="14" font-weight="800" text-anchor="middle">PERSON</text>
      <circle cx="190" cy="115" r="24" fill="#D7263D" stroke="#fff" stroke-width="2.5"/><text x="190" y="112" font-size="9.5" font-weight="800" fill="#fff" text-anchor="middle">Heat</text><text x="190" y="124" font-size="9.5" font-weight="800" fill="#fff" text-anchor="middle">strain</text></svg>`;
    const body = `<div class="cols" style="margin-top:6px;grid-template-columns:2fr 3fr"><div>${venn}<p style="font-size:8.6pt;color:#39424D">${esc(S.close)}</p></div>
        <div>${S.parts.map(x => `<div class="box" style="margin-bottom:4px;border-left:4px solid ${col[x.id]}"><b>${x.n}. ${esc(x.name)}.</b> ${esc(x.text)}<p style="margin-top:3px;font-size:8.2pt;color:#5E6570">Evidence: ${esc(x.facts[0].text)}</p></div>`).join("")}</div></div>
      <h2>Three groups heat plans often miss</h2>
      <div class="cols3">${S.groups.map(g => `<div class="box good" style="font-size:8.6pt"><b>${esc(g.name)}.</b> ${esc(g.brief)}</div>`).join("")}</div>
      <h2>Six questions for your heat action plan</h2>
      <ul class="check cols">
        <li>Which groups work indoors in hot sheds, kitchens or factories, and does the plan measure heat where they work?</li>
        <li>Who does heavy work, or works in sun or near hot surfaces, through the hottest hours?</li>
        <li>Who wears protective clothing that holds heat in, including health workers?</li>
        <li>Can people rest, drink and reach shade without losing pay?</li>
        <li>Who is older, ill, pregnant or on long-term medicines, and who checks on them?</li>
        <li>Do people get a cool night to recover, and does the warning count hot nights?</li>
      </ul>`;
    const meta = { kind: "One-pager · For heat officers, employers and health departments", title: "Weather, work and the person", for: "Heat officers, employers and health departments" };
    add("weather-work-person", meta,
      await sheet({ slug: "weather-work-person", kind: meta.kind, title: meta.title,
        lede: "The same thermometer reading can be safe for one person and dangerous for another. Heat strain is where the weather, the work and the person meet.", body, live: "/story/#strain",
        sources: [...S.parts.flatMap(x => [x.facts[0].source, x.facts[0].also]), ...S.groups.map(g => g.source)].filter(Boolean).filter((v, i, a) => a.findIndex(w => w.url === v.url) === i) }));
  }

  // 2. Dry heat and humid heat
  {
    const g = D.GLOSSARY.find(x => x.id === "dryhumid"), wb = D.GLOSSARY.find(x => x.id === "wetbulb"), wbgt = D.GLOSSARY.find(x => x.id === "wbgt"), hi = D.GLOSSARY.find(x => x.id === "heatindex");
    const body = `<div class="cols" style="margin-top:8px">
        <div class="box hot"><h2 style="border:0;margin-top:0;padding-top:0;color:#B4441B">Dry heat</h2>
          <p>Very hot air with little moisture. Sweat still evaporates, but when the air is hotter than the skin it pours heat in and the body loses water fast.</p>
          <p style="margin-top:4px"><b>When:</b> South Asia’s pre-monsoon months, roughly April to June.</p>
          <p style="margin-top:4px"><b>What helps:</b> water and salts; shade and rest in the hottest hours; evaporative coolers work well in dry air.</p></div>
        <div class="box cool"><h2 style="border:0;margin-top:0;padding-top:0;color:#2C6E9E">Humid heat</h2>
          <p>Warm, wet air in which sweat can’t evaporate, so the body can’t cool itself even at lower temperatures.</p>
          <p style="margin-top:4px"><b>When:</b> much of the year in Southeast Asia; South Asia’s monsoon and coasts. In South Asia it is rising faster than dry heat.</p>
          <p style="margin-top:4px"><b>What helps:</b> cool rooms and moving air; rest breaks set by the heat people feel. Misting and evaporative cooling lose much of their power.</p></div></div>
      <h2>Measure what the body feels</h2>
      <table><tr><th>Measure</th><th>What it adds</th><th>Who uses it</th></tr>
        <tr><td><b>Air temperature</b></td><td>Heat in the shade only</td><td>Most heatwave definitions</td></tr>
        <tr><td><b>Heat index</b></td><td>${esc(hi ? hi.text : "")}</td><td>PAGASA, the Philippines</td></tr>
        <tr><td><b>WBGT</b></td><td>${esc(wbgt ? wbgt.text : "")}</td><td>Singapore’s Heat Stress Advisory</td></tr>
        <tr><td><b>Wet-bulb temperature</b></td><td>${esc(wb ? wb.text : "")}</td><td>Research and physiology</td></tr></table>
      <h2>Six questions for heat warnings and work rules</h2>
      <ul class="check cols">
        <li>Does your warning use a measure that counts humidity, such as the heat index or WBGT?</li>
        <li>Do thresholds differ for humid coastal areas and dry inland ones?</li>
        <li>Do warnings cover humid heat in the monsoon, not only the pre-monsoon peak?</li>
        <li>Are misting and evaporative coolers used only where the air is dry enough for them to work?</li>
        <li>Are work–rest rules set by WBGT or the heat index, not air temperature alone?</li>
        <li>Do warnings include hot nights, when bodies need to recover?</li></ul>
      <p style="margin-top:6px"><b>Watch the 2-minute explainer:</b> beattheheat.asia/#watch-dryhumid</p>`;
    add("dry-and-humid-heat", { kind: "One-pager · For health, labour and disaster management officials", title: "Dry heat and humid heat", for: "Health, labour and disaster management officials" },
      await sheet({ slug: "dry-and-humid-heat", kind: "One-pager · For health, labour and disaster management officials", title: "Dry heat and humid heat",
        lede: g ? g.text : "", body, live: "/story/#watch-dryhumid",
        sources: [g && g.source, wb && wb.source, hi && hi.source, wbgt && wbgt.source,
          { label: "Coffel et al., Earth’s Future, 2025: more distinct dry and humid heat", url: "https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2024EF005770" },
          { label: "Ministry of Sustainability and the Environment, Singapore, 2023: Heat Stress Advisory", url: "https://mse.gov.sg/latest-news/press-release-heat-stress-advisory" }].filter(Boolean) }));
  }

  // 3. A brief for each city
  for (const cp of D.CITY_PROFILES) {
    const c = D.LIVE_CITIES.find(x => x.id === cp.id), loops = cp.loops.map(x => ({ l: loop(x.id), why: x.why })).filter(x => x.l);
    const orgs = cp.orgs.map(id => D.ORGANISATIONS.find(o => o.id === id)).filter(Boolean), risks = cp.risk.map(id => D.AT_RISK.find(g => g.id === id)).filter(Boolean);
    const exs = cp.examples.map(id => D.WORKED_EXAMPLES.find(x => x.id === id)).filter(Boolean);
    const body = `<div class="cols" style="margin-top:8px">
        <div class="box"><b>Heat type.</b> ${esc(cp.heat || "")}</div>
        <div class="box"><b>Heat action plan</b> <span class="tag t-${cp.hap.status}">${esc(D.CITY_HAP[cp.hap.status])}</span><p style="margin-top:3px">${esc(cp.hap.text)}</p></div></div>
      <h2>Vicious cycles the evidence ties to ${esc(c.name)}</h2>
      <table><tr><th style="width:30%">Cycle</th><th>Why here</th><th style="width:28%">One action that breaks it</th></tr>
        ${loops.map(x => `<tr><td><b>${esc(x.l.name)}</b></td><td>${esc(x.why)}</td><td>${loopLevers(x.l).length ? esc(loopLevers(x.l)[0].title) : ""}</td></tr>`).join("")}</table>
      <div class="cols" style="margin-top:2px"><div><h2>Who heat hits hardest here</h2><ul class="tight">${risks.map(r => `<li>${esc(r.name)}</li>`).join("")}</ul>
          ${exs.length ? `<h2>A worked plan to learn from</h2><p>${exs.map(x => `<b>${esc(x.title)}</b> (${esc(x.place)}, ${esc(x.year)})`).join("; ")}</p>` : ""}</div>
        <div><h2>Already at work here</h2>${orgs.length ? `<ul class="tight">${orgs.map(o => `<li>${esc(o.name)}</li>`).join("")}</ul>` : `<p>Not found yet in the heat network's list.</p>`}<p style="font-size:7.5pt;color:#5E6570">Listing does not imply partnership, affiliation or endorsement.</p></div></div>
      <h2>Four questions for ${esc(c.name)}’s heat plan</h2>
      <ul class="check cols"><li>Is it funded, with a named owner?</li><li>Does it assess who is most vulnerable, and where they live?</li><li>Does it have legal backing, so departments are required to act?</li><li>Does it count indoor and night-time heat, not only daytime highs?</li></ul>
      <p style="margin-top:6px"><b>Official warnings:</b> ${esc(c.warn.label)} · <b>Today’s heat and the week ahead:</b> beattheheat.asia/#city-${cp.id}</p>`;
    const srcs = [...cp.hap.sources, ...loops.flatMap(x => { const ev = (D.LOOP_STAKES && D.LOOP_STAKES[x.l.id]) || null; return ev ? [{ label: ev.by, url: ev.url }] : []; }), cpr].filter(Boolean)
      .filter((s, i, a) => a.findIndex(z => z.url === s.url) === i).slice(0, 8);
    add(`city-${cp.id}`, { kind: `City brief · ${c.name}`, title: `Extreme heat in ${c.name}`, for: "City officials, partners and funders", group: "city" },
      await sheet({ slug: `city-${cp.id}`, kind: "City brief · For city officials, partners and funders", title: `Extreme heat in ${c.name}`, lede: cp.tagline, body, live: `/story/#city-${cp.id}`, sources: srcs }));
  }

  // 4. Lessons from Asia's heatwaves
  {
    const by = id => D.HEATWAVES.find(h => h.id === id);
    const body = `<table style="margin-top:8px"><tr><th style="width:16%">When</th><th style="width:24%">Where</th><th style="width:22%">Peak</th><th>Recorded toll</th></tr>
        ${D.HEATWAVES.map(h => `<tr><td><b>${esc(h.when)}</b></td><td>${esc(h.place)}</td><td>${esc(h.peak)}</td><td>${esc(h.toll)}</td></tr>`).join("")}</table>
      <h2>Four lessons</h2>
      <div class="cols">
        <div class="box good"><b>Fewer deaths were recorded after plans began.</b> Odisha recorded 2,042 heatstroke deaths in 1998, wrote a heat plan, and recorded 91 the next year. In Ahmedabad a study estimated 1,190 fewer deaths a year (95% range 162 to 2,218). Summers differ, so neither count shows how much the plan did.</div>
        <div class="box hot"><b>Counts are a floor.</b> In 2024 India recorded 110 heat deaths against more than 40,000 suspected heatstroke cases by mid-June. Ahmedabad’s 2010 toll was only found by counting excess deaths.</div>
        <div class="box"><b>Heat arrives earlier, and wetter.</b> In 2022 it came in March, before the wheat was ready. Humid heat that once came less than once a century in Bangladesh and India can now be expected about every five years.</div>
        <div class="box"><b>Climate change raises the odds.</b> Scientists found the 2022 heatwave about 30 times more likely because of climate change, a 30-day South Asian heatwave like April 2024’s about 45 times more likely, and April 2026’s heat about three times more likely.</div></div>
      <p style="margin-top:6px;font-size:8.4pt;color:#5E6570">${esc(D.HEATWAVES_NOTE)}</p>`;
    add("heatwaves", { kind: "One-pager · For journalists, officials and funders", title: "Lessons from Asia’s heatwaves, 1998–2026", for: "Journalists, officials and funders" },
      await sheet({ slug: "heatwaves", kind: "One-pager · For journalists, officials and funders", title: "Lessons from Asia’s heatwaves, 1998–2026",
        lede: `${D.HEATWAVES.length} heatwaves across South and Southeast Asia: what they cost, what changed afterwards, and what they teach.`, body, live: "/story/#heatwaves",
        sources: D.HEATWAVES.flatMap(h => h.sources.slice(0, 1)) }));
  }

  // 4c. Paying for heat protection
  {
    const F = D.FINANCE;
    const body = `<h2>What needs paying for, and when is the money needed?</h2>
      <table><tr><th style="width:27%">Need</th><th style="width:31%">Route to look into</th><th>The question to answer</th></tr>${F.needs.map(n => `<tr><td><b>${esc(n.need)}</b></td><td>${esc(n.route)}</td><td>${esc(n.ask)}</td></tr>`).join("")}</table>
      <p style="font-size:7.8pt;color:#5E6570;margin-top:2px">${esc(F.needsNote)}</p>
      <div class="cols" style="margin-top:4px">
        <div><h2>Three triggers, not one</h2>${F.triggers.map(t => `<p style="margin-top:2px"><b>${esc(t.name)}.</b> ${esc(t.does)}</p>`).join("")}<div class="box hot" style="margin-top:4px"><b>${esc(F.triggersNote)}</b></div></div>
        <div><h2>${esc(F.basis.q)}</h2>${F.basis.kinds.map(k => `<p style="margin-top:2px"><b>${esc(k.name)}.</b> ${esc(k.text)}</p>`).join("")}<div class="box good" style="margin-top:4px"><b>${esc(F.basis.ask)}</b></div></div></div>
      <h2>From trigger to protection</h2><p>${F.pathway.steps.map((x, i) => `<b>${i + 1}.</b> ${esc(x)}`).join(" &nbsp;→&nbsp; ")}</p><p style="font-size:8.6pt;margin-top:2px">${esc(F.pathway.note)}</p>
      <div class="cols" style="margin-top:2px"><div><h2>Write down, for any money that passes through someone else</h2><ul class="check">${F.fields.map(x => `<li>${esc(x.name)}</li>`).join("")}</ul></div>
        <div><h2>Will it survive the next season?</h2><ul class="check">${F.survive.map(q => `<li>${esc(q)}</li>`).join("")}</ul></div></div>
      <p style="margin-top:5px;font-size:8.6pt"><b>What has been tried:</b> ${F.cases.map(c => `${esc(c.name.toLowerCase())} (${esc(c.where)})`).join("; ")}. Who paid, who received it and what each left out are on the live page.</p>
      <p style="margin-top:5px;font-size:7.8pt;color:#5E6570">${esc(F.boundary)}</p>`;
    const meta = { kind: "One-pager · For heat officers, finance departments and funders", title: "Paying for heat protection", for: "Heat officers, finance departments and funders" };
    add("paying-for-protection", meta,
      await sheet({ slug: "paying-for-protection", kind: meta.kind, title: meta.title,
        lede: "Protection only works if someone pays for it, the money arrives in time, and it is still there next season.", body, live: "/finance/",
        sources: [F.basis.source, ...F.cases.map(c => c.sources[c.sources.length - 1])].filter((v, i, a) => a.findIndex(w => w.url === v.url) === i) }));
  }

  // 4a2. The El Niño guide's worksheet: a fill-in form, filled by hand at one meeting (words in tools/el-nino-text.js).
  // Writing space is drawn as ruled lines; part 3 is a do-confirm checklist at three pause points. The guide shows no
  // dates (the owner's decision), so this sheet prints none either.
  {
    const T = require("./el-nino-text.js"), W = T.WORKSHEET;
    const rule = n => [...Array(n || 1)].map(() => '<span class="ws-line"></span>').join("");
    const field = f => `<div class="ws-f"><p class="ws-l">${esc(f.l)}${f.hint ? ` <i>${esc(f.hint)}</i>` : ""}</p>${f.boxes === "adapt" ? `<ul class="check ws-boxes">${T.ADAPT.rows.map(r => `<li>${esc(r.short)}</li>`).join("")}</ul>` : f.boxes === "settings" ? `<ul class="check ws-boxes ws-set">${W.settings.map(t => `<li>${esc(t)}</li>`).join("")}<li class="ws-other">Other: <span class="ws-line"></span></li></ul>` : f.sign ? `<div class="ws-sign">${[...Array(f.sign)].map(() => '<span><span class="ws-line"></span><small>Role and organisation</small></span>').join("")}${f.also ? `<span><span class="ws-line"></span><small>${esc(f.also)}</small></span>` : ""}</div>` : rule(f.lines)}</div>`;
    const part = (pt, i) => `<section class="ws-part"><h2><span class="ws-n">${i + 1}</span>${esc(pt.h)}${pt.note ? ` <i>${esc(pt.note)}</i>` : ""}</h2>
      ${pt.roles ? `<table class="ws-roles"><thead><tr><th scope="col">Role</th>${pt.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${pt.roles.map(r => `<tr><th scope="row">${esc(r)}</th>${pt.cols.map(() => "<td></td>").join("")}</tr>`).join("")}</tbody></table>` : ""}
      ${pt.pauses ? `<div class="ws-pauses">${pt.pauses.map(x => `<div class="ws-pause"><h3>${esc(x.h)}</h3>${(x.fields || []).map(field).join("")}${x.items ? `<ul class="check">${x.items.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}${(x.counts || []).map(c => `<p class="ws-count">${esc(c)}</p>`).join("")}</div>`).join("")}</div>` : ""}
      ${(pt.fields || []).map(field).join("")}</section>`;
    const body = `<style>
      .ws-part { margin-top: 5px; } .ws-part h2 { display: flex; align-items: center; gap: 6px; } .ws-part h2 i { font-style: normal; font-weight: 600; text-transform: none; letter-spacing: 0; color: #5E6570; font-size: 8.4pt; }
      .ws-n { display: inline-grid; place-items: center; width: 15px; height: 15px; border-radius: 50%; background: #16202B; color: #FAF7F2; font-size: 8pt; letter-spacing: 0; }
      .ws-f { margin-top: 3px; } .ws-l { font-weight: 700; font-size: 8.8pt; } .ws-l i { font-weight: 400; font-style: normal; color: #5E6570; font-size: 7.8pt; }
      .ws-line { display: block; height: 7mm; border-bottom: 1px solid #9A9387; }
      .ws-boxes { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; margin-top: 2px; font-size: 8.6pt; }
      .ws-roles { margin-top: 2px; } .ws-roles td, .ws-roles tbody th { height: 7mm; border-bottom: 1px solid #9A9387; vertical-align: bottom; font-size: 8.6pt; } .ws-roles tbody th { width: 34%; text-transform: none; letter-spacing: 0; font-weight: 700; border-right: 1px solid #E2DACE; }
      .ws-roles thead th:nth-child(2) { width: 30%; }
      .ws-pauses { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; margin-top: 3px; }
      .ws-pause { background: #fff; border: 1px solid #E2DACE; border-radius: 6px; padding: 5px 7px; font-size: 8.4pt; } .ws-pause h3 { font-size: 8.8pt; margin-bottom: 2px; }
      .ws-pause .check li { margin: 2px 0; } .ws-pause .ws-line { height: 6mm; }
      .ws-count { margin-top: 5px; font-weight: 700; }
      .ws-sign { display: grid; grid-template-columns: 1fr 1fr 0.8fr; gap: 6mm; } .ws-sign small { display: block; font-size: 7pt; color: #5E6570; }
      .ws-note { margin-top: 5px; font-size: 7.8pt; color: #5E6570; }
      .ws-set { grid-template-columns: repeat(3, 1fr); } .ws-other { display: flex; align-items: flex-end; gap: 4px; grid-column: span 2; } .ws-other .ws-line { flex: 1; height: 5mm; }
      .ws-ex { margin-top: 5px; border: 1px dashed #9A9387; border-radius: 6px; padding: 4px 8px; background: #fff; font-size: 7.8pt; }
      .ws-ex__h { font-weight: 700; text-transform: uppercase; letter-spacing: .06em; font-size: 7.4pt; color: #5E6570; }
      .ws-ex dl { display: grid; grid-template-columns: 1fr 1fr; gap: 1px 6mm; margin-top: 2px; } .ws-ex dl div { display: flex; gap: 4px; } .ws-ex dt { font-weight: 700; flex: none; } .ws-ex dt::after { content: ":"; } .ws-ex dd { margin: 0; }
      @media screen and (max-width: 820px) { .ws-pauses, .ws-boxes, .ws-sign, .ws-ex dl { grid-template-columns: 1fr; } .ws-other { grid-column: auto; } }
    </style>
    <section class="ws-ex" aria-label="${esc(W.example.label)}"><p class="ws-ex__h">${esc(W.example.label)}</p><dl>${W.example.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>
    ${W.parts.map(part).join("")}
    <p class="ws-note">${esc(W.note)} The guide behind it, with the school, market, clinic and waiting-space examples, the outlook and the warning route, is on the live page.</p>
    <p class="ws-note"><b>${esc(W.invite)}</b></p>`;
    const meta = { kind: W.kind, title: W.title, for: "A municipal team and a local organisation" };
    add(W.slug, meta, await sheet({ slug: W.slug, kind: W.kind, title: W.title, lede: W.lede, body, live: `/${T.SLUG}/`, sources: [], undated: true }));
  }

  // 4a3. The El Niño briefing: one A4 page that follows the online journey. What El Niño is; the current verified status and
  // its forecast period (from the shared record, in the same sentences as every El Niño page); what it may mean for Asia; what
  // it cannot tell any place; a short checklist; the key official sources with their issue dates. Bulletin dates are printed;
  // no print date (the owner's rule for the El Niño pages), and the build date is never shown as a verification date.
  {
    const X = require("./el-nino-explainer-text.js"), EO = require("./enso-outlook.js"), { O } = EO.load(), S = O.status, P = O.phase, F = EO.facts();
    const latest = r => `${esc(r.issuer)}, ${esc(EO.date(r.issued))}`;
    const KEY = [["NOAA ENSO Diagnostic Discussion, " + EO.date(S.issued), S.url], ["NOAA, archived copy of that discussion", S.archive.url], ["NOAA ENSO probabilities (RONI), " + EO.date(P.issued), P.url],
      ...O.others.filter(x => x.link && !/Seasonal forecast/.test(x.title)).map(x => { const t = x.title.replace(/ \(.*\)$/, ""); return [`${x.link.replace(/'s .*/, "")}: ${t}${t.includes(EO.date(x.issued)) ? "" : ", " + EO.date(x.issued)}`, x.url]; })];
    const body = `<style>
      .eb-now { margin-top: 4px; background: #fff; border: 1px solid #E2DACE; border-radius: 6px; padding: 5px 8px; }
      .eb-now b.big { display: block; font-size: 11pt; line-height: 1.3; } .eb-small { font-size: 8pt; color: #4A515B; line-height: 1.4; }
      .eb-tag { display: inline-block; font-size: 7pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; border: 1px solid #16202B; border-radius: 3px; padding: 0 4px; margin-right: 4px; }
      .eb-q li { margin: 1.5px 0; } .eb-p { font-size: 8.8pt; line-height: 1.42; margin: 2px 0 4px; }
      .sheet table td, .sheet table th { font-size: 8pt; padding: 1.5px 4px; }
      .sheet .srcs { columns: 2; column-gap: 6mm; } .sheet .srcs li { break-inside: avoid; }
      @media print { .eb-block { break-inside: avoid; } }
      @media screen and (max-width: 820px) { .eb-cols { grid-template-columns: 1fr !important; } }
    </style>
    <div class="cols eb-cols"><div class="eb-block"><h2>What El Niño is</h2><p class="eb-p">${esc(X.SUMMARY[0])} ${esc(X.SUMMARY[1])}</p></div>
      <div class="eb-block"><h2>What it may mean for Asia</h2><p class="eb-p">Effects differ by region and season. Over Southeast Asia it typically brings drier conditions, mainly from June to November; in India, most years with above-normal April to June heatwave activity in 1961 to 2013 followed El Niño events: a pattern, not a forecast.</p></div></div>
    <div class="eb-now eb-block"><b class="big">${esc(F.status)}</b>
      <p class="eb-small"><span class="eb-tag">Bulletin</span>${esc(F.bulletin)}. <span class="eb-tag">Forecast period</span>strength: ${esc(S.forecast_period)}; phase odds: ${esc(P.rows[0].season)} to ${esc(P.rows[P.rows.length - 1].season)}.</p>
      <p class="eb-small"><span class="eb-tag">Observed</span>${esc(S.observed)} ${esc(S.observed_basis)}</p>
      <p class="eb-small"><span class="eb-tag">What changed</span>${esc(F.unchanged.split(": ")[0])}; the next discussion is due ${esc(EO.date(S.next))}.</p></div>
    <div class="cols eb-cols" style="margin-top:2px">
      <div class="eb-block"><h2>ENSO phase odds (${esc(P.issuer)}, ${esc(EO.date(P.issued))})</h2>
        <table><thead><tr><th>Season</th><th>El Niño</th><th>Neutral</th><th>La Niña</th></tr></thead><tbody>${P.rows.map(r => `<tr><td>${esc(r.season)}</td><td>${r.elnino}%</td><td>${r.neutral}%</td><td>${r.lanina}%</td></tr>`).join("")}</tbody></table>
        <p class="eb-small">Strength, ${esc(F.strength)} RONI, 1991–2020 base.</p></div>
      <div class="eb-block"><h2>What it cannot tell any place</h2><p class="eb-p"><span class="eb-tag">Uncertain</span>${esc(F.limit)} Strength odds describe the Pacific index, not local impacts; season, geography, the Indian Ocean and long-term warming all matter, and national outlooks and local warnings carry that detail.</p>
        <p class="eb-p"><span class="eb-tag">Our reading</span>${esc(F.reading)}</p></div></div>
    <div class="cols eb-cols">
      <div class="eb-block"><h2>Before the hot season: a short checklist</h2><ul class="check eb-q">${X.PRINT_QUESTIONS.map(q => `<li>${esc(q)}</li>`).join("")}<li>Which national service's seasonal outlook and district warnings will we follow, and who receives them?</li></ul></div>
      <div class="eb-block"><h2>Your national or regional service</h2><p style="font-size:8.4pt;line-height:1.4">${X.REGIONS.map(r => `<b>${esc(r.name)}:</b> ${esc(r.service[0])}${r.service2 ? `; ${esc(r.service2[0])}` : ""}`).join(". ")}.</p></div></div>
`;
    const meta = { kind: "Briefing · For municipal teams, employers, community organisations and funders", title: "El Niño and heat in Asia", for: "Municipal teams, employers, community organisations and funders" };
    add("el-nino-briefing", meta, await sheet({ slug: "el-nino-briefing", kind: meta.kind, title: meta.title, lede: X.SUB, body, live: "/el-nino/",
      sources: KEY.map(([label, url]) => ({ label, url })), undated: true }));
  }

  // 4b. Practical action cards, one sheet per setting
  // a setting with many cards prints as several sheets of five, so the type stays readable
  const actionSheets = D.ACTION_SETTINGS.flatMap(x => { const n = Math.ceil(x.cards.length / 5); if (x.cards.length <= 6) return [{ st: x, part: 0, parts: 1, cards: x.cards }];
    return [...Array(n)].map((_, i) => ({ st: x, part: i, parts: n, cards: x.cards.slice(i * 5, i * 5 + 5) })); });
  for (const sh of actionSheets) {
    const st = sh.st, slug = `actions-${st.id}${sh.part ? "-" + (sh.part + 1) : ""}`, of = sh.parts > 1 ? ` (${sh.part + 1} of ${sh.parts})` : "";
    const inst = id => (D.INSTITUTIONS.find(i => i.id === id) || {}).name || id;
    const costOf = ref => { const pl = ref && D.COOL_PLACES.find(x => x.id === ref[0]), o = pl && pl.options.find(x => x.name === ref[1]);
      return o && o.cost && o.cost.conf !== "low" && o.cost.high ? ` Rough cost: about ${usd(o.cost.low)}–${usd(o.cost.high)} per ${esc(o.cost.unit)} (${inr(o.cost.low)}–${inr(o.cost.high)} at Indian prices, converted at ₹${FX} per US dollar, ${D.COOL_FX.asOf}).` : ""; };
    const line = (c, k) => k === "who" ? esc(c.who.map(inst).join(", ")) : k === "running" ? esc(c.running) + costOf(c.cost)
      : k === "evidence" ? esc(c.evidence.text) : k === "worksIf" ? esc(c.worksIf.join("; ")) + "." : esc(c[k]);
    const srcs = sh.cards.map(c => c.evidence.source).filter((v, i, a) => a.findIndex(w => w.url === v.url) === i);
    const keep = ["what", "who", "running", "stops", "worksIf"];
    const body = `<p style="margin-top:3px;font-size:9.5pt;color:#39424D">${esc(st.intro)} The full cards, with who each protects, where it suits and its evidence, are on the live page.</p>
      <div class="cols" style="margin-top:6px;gap:3.5mm 5mm">${sh.cards.map(c => `<div class="box" style="font-size:8.6pt;border-top:3px solid #2A9D8F;break-inside:avoid">
        <b style="font-size:10.2pt">${esc(c.title)}</b> <span style="font-size:7pt;font-weight:800;color:#5E6570;border:1px solid #B9B2A6;border-radius:8px;padding:0 5px">${esc((D.EVIDENCE_STATUS[c.status] || {}).name || "")}</span>
        ${D.ACTION_LINES.filter(([k]) => keep.includes(k)).map(([k, label]) => `<p style="margin-top:2px${k === "worksIf" ? ";background:#FFF6E5;padding:2px 4px;border-radius:3px" : k === "stops" ? ";color:#8A1C2B" : ""}"><b style="font-size:7.2pt;letter-spacing:.06em;text-transform:uppercase;color:#5E6570">${esc(label)}:</b> ${line(c, k)}</p>`).join("")}
        <p style="margin-top:2px;font-size:7.6pt;color:#5E6570">Evidence: source ${srcs.findIndex(v => v.url === c.evidence.source.url) + 1} below.</p></div>`).join("")}</div>
      ${sh.parts > 1 ? `<p style="margin-top:5px;font-size:8.6pt"><b>${sh.part + 1 < sh.parts ? "More cards on the next sheet" : "Earlier cards on the previous sheet"}:</b> <a href="/print/actions-${st.id}${sh.part + 1 < sh.parts ? "-" + (sh.part + 2) : (sh.part > 1 ? "-" + sh.part : "")}/">${SITE.replace("https://", "")}/print/actions-${st.id}${sh.part + 1 < sh.parts ? "-" + (sh.part + 2) : (sh.part > 1 ? "-" + sh.part : "")}/</a></p>` : ""}
      <p style="margin-top:5px;font-size:7.6pt;color:#5E6570">Costs, where shown, are rough Indian planning ranges from the site’s cooling options, not quotes. Every action also needs a named owner and a running budget. Labels next to each title say what kind of evidence the card cites.</p>`;
    const meta = { kind: `Practical actions · ${st.name}`, title: `Practical actions: ${st.name}${of}`, for: "Anyone who has to act", group: "actions" };
    add(slug, meta,
      await sheet({ slug, kind: "Practical actions · Eight questions for every action", title: `Practical actions: ${st.name}${of}`,
        lede: "What to do, who acts, what it takes to run, what could stop it, and what it only works with.", body, live: `/practical/#practical-${st.id}`,
        sources: srcs }));
  }

  // 5. Cooling options, one sheet per place
  for (const pl of D.COOL_PLACES) {
    const cost = c => !c || c.conf === "low" || !c.high ? "No solid range: get local quotes" : `About ${usd(c.low)}–${usd(c.high)} per ${esc(c.unit)} (${inr(c.low)}–${inr(c.high)} at Indian prices, converted at ₹${FX} per US dollar, ${D.COOL_FX.asOf})`;
    const body = `<div class="cols" style="margin-top:8px"><div class="box"><b>Protects.</b> ${esc(pl.protects)}</div><div class="box hot"><b>Key caution.</b> ${esc(pl.caution)}</div></div>
      <h2>Options, and what keeps each working</h2>
      <table><tr><th style="width:17%">Option</th><th>What it does</th><th>Keeps working with</th><th>Avoid</th><th style="width:20%">Rough cost</th></tr>
        ${pl.options.map(o => `<tr><td><b>${esc(o.name)}</b></td><td>${esc(o.does)}</td><td>${esc(o.keeps)}</td><td>${esc(o.avoid)}</td><td>${cost(o.cost)}</td></tr>`).join("")}</table>
      ${(pl.facts || []).length ? `<h2>What the evidence says</h2><ul class="tight">${pl.facts.map(f => `<li>${esc(f.fact)}</li>`).join("")}</ul>` : ""}
      <div class="cols" style="margin-top:4px"><div class="box good"><b>How you will know it works.</b> ${esc(pl.measure)}</div>
        <div class="box"><b>Five traps that waste cooling money:</b> ${D.COOL_TRAPS.map(t => esc(t.name)).join(" · ")}.</div></div>
      ${pl.kitchen ? `<div class="box hot" style="margin-top:5px"><b>${esc(pl.kitchen.title)}.</b> ${esc(pl.kitchen.brief)}<p style="margin-top:3px;font-size:8.2pt"><b>Ask:</b> ${pl.kitchen.questions.map(esc).join(" · ")}</p></div>` : ""}
      ${pl.id !== "system" ? `<div class="box good" style="margin-top:5px;font-size:8.4pt"><b>Before you choose, ask:</b> ${D.COOL_ASK.questions.map(esc).join(" · ")} <b>Keep the outcomes apart:</b> ${esc(D.COOL_ASK.outcomesShort)}</div>` : ""}
      <p style="margin-top:5px;font-size:7.6pt;color:#5E6570">${esc(D.COOL_COST_NOTE)}</p>`;
    add(`cooling-${pl.id}`, { kind: `Cooling options · ${pl.name}`, title: `Cooling options: ${pl.name}`, for: "City engineers, planners and programme teams", group: "cooling" },
      await sheet({ slug: `cooling-${pl.id}`, kind: "Cooling options · For city engineers, planners and programme teams", title: `Cooling options: ${pl.name}`,
        lede: "What to build or change, what keeps it working, the traps to avoid and rough costs.", body, live: `/story/#cool-${pl.id}`,
        sources: [...(pl.facts || []).map(f => f.source), pl.kitchen && pl.kitchen.source, ...pl.options.filter(o => o.cost && o.cost.src).map(o => o.cost.src), D.COOL_FX.source].filter(Boolean).filter((s, i, a) => a.findIndex(z => z.url === s.url) === i) }));
  }

  // the newest pages, read for action: two pages each (tools/build-page-follow.js, words in tools/page-follow-text.js)
  for (const d of require("./build-page-follow.js").sheets()) {
    add(d.slug, { kind: "Read for action", title: d.title, for: "Two pages, for meetings and noticeboards", group: "newest" },
      await sheet({ slug: d.slug, kind: require("./page-follow-text.js").SHEET.kind, title: d.title, lede: d.lede, body: d.body, live: `/${d.page}/`, sources: d.sources, undated: true, pages: 2 }));
  }

  // the seven heat checks as blank sheets to fill in by hand (tools/build-heat-checks.js, words in tools/heat-checks-text.js)
  for (const d of require("./build-heat-checks.js").sheets()) {
    add(d.slug, { kind: "Heat check", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: "A heat check to fill in", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: d.sources, undated: true, pages: 2 }));
  }

  // the land, water and heat field brief: one page, blank and filled in with an invented example (tools/build-land-water.js)
  for (const d of require("./build-land-water.js").sheets()) {
    add(d.slug, { kind: "Field brief", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: "Land, water and heat", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: [], undated: true }));
  }

  // what is changing for you: the blank sheet, an invented example and the conversation guide (tools/build-what-is-changing.js; none while it is switched off)
  for (const d of require("./build-what-is-changing.js").sheets()) {
    add(d.slug, { kind: "Conversation sheet", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: "What is changing for you?", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: [], undated: true, pages: d.pages || 1 }));
  }
  // when the rains fail: the season sheet, the livelihood calendar and its example, the discussion and the place enquiry (tools/build-rains-fail.js; none while it is switched off)
  for (const d of require("./build-rains-fail.js").sheets()) {
    add(d.slug, { kind: "Conversation sheet", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: d.kind, title: d.title, lede: d.lede, body: d.body, live: d.live, sources: [], undated: true, pages: d.pages || 1 }));
  }

  // will it work here: the blank sheet and the community review (tools/build-will-it-work.js; none while it is switched off)
  for (const d of require("./build-will-it-work.js").sheets()) {
    add(d.slug, { kind: "Conversation sheet", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: d.kind, title: d.title, lede: d.lede, body: d.body, live: d.live, sources: [], undated: true }));
  }

  // money by the month, and who can act: four one-page sheets (tools/build-money-in-time.js; none while it is switched off)
  for (const d of require("./build-money-in-time.js").sheets()) {
    add(d.slug, { kind: "Conversation sheet", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: d.kind, title: d.title, lede: d.lede, body: d.body, live: d.live, sources: [], undated: true }));
  }

  // from a meeting to a plan, and who still goes without: five two-page sheets (tools/build-cluster-plan.js; none while it is switched off)
  for (const d of require("./build-cluster-plan.js").sheets()) {
    add(d.slug, { kind: "Conversation sheet", title: d.title, for: d.for, group: "checks" },
      await sheet({ slug: d.slug, kind: d.kind, title: d.title, lede: d.lede, body: d.body, live: d.live, sources: [], undated: true, pages: d.pages }));
  }

  // heat resilience, stage by stage: two pages for each country read lever by lever (tools/build-national-scaffold.js)
  for (const d of require("./build-national-scaffold.js").sheets()) {
    add(d.slug, { kind: "Stage by stage", title: d.title, for: "Two pages, for national and city teams", group: "national" },
      await sheet({ slug: d.slug, kind: "Heat resilience, stage by stage", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: d.sources, undated: true, pages: 2 }));
  }

  // how public money can reach a heat action, by country: two pages each (tools/build-national-scaffold.js moneySheets)
  for (const d of require("./build-national-scaffold.js").moneySheets()) {
    add(d.slug, { kind: "Heat plan money", title: d.title, for: "Two pages, for city, county and finance teams", group: "money" },
      await sheet({ slug: d.slug, kind: "How public money can reach a heat action", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: d.sources, undated: true, pages: 2 }));
  }

  // company giving (CSR) and heat, by country: two pages each (tools/build-csr.js)
  for (const d of require("./build-csr.js").sheets()) {
    add(d.slug, { kind: "Company giving (CSR)", title: d.title, for: "Two pages, for NGOs, city teams and CSR teams", group: "csr" },
      await sheet({ slug: d.slug, kind: "Company giving (CSR) and heat", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: d.sources, undated: true, pages: 2 }));
  }

  // India's heat, district by district: two pages for each state or union territory (tools/build-atlas-india.js)
  for (const d of require("./build-atlas-india.js").sheets()) {
    add(d.slug, { kind: "India heat atlas", title: d.title, for: "Two pages, for state, district and city teams", group: "atlas" },
      await sheet({ slug: d.slug, kind: "India's heat, district by district", title: d.title, lede: d.lede, body: d.body, live: d.live, sources: d.sources, undated: true, pages: 2 }));
  }

  // write the sheets and an index
  for (const [slug, html] of Object.entries(out)) { const dir = path.join(ROOT, "print", slug); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "index.html"), html); }
  const group = (g, t) => `<h2>${t}</h2><ul class="pl">${list.filter(x => (x.group || "") === g).map(x => `<li><a href="/print/${x.slug}/"><b>${esc(x.title)}</b></a><span>${esc(x.for)}</span></li>`).join("")}</ul>`;
  fs.writeFileSync(path.join(ROOT, "print", "index.html"), `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Printable one-pagers | Common Shade</title><meta name="description" content="Printable, one-page briefs from Common Shade for officials, planners, partners and journalists. Free to share under CC BY 4.0.">
<link rel="canonical" href="${SITE}/print/"><link rel="license" href="https://creativecommons.org/licenses/by/4.0/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Common Shade"><meta property="og:url" content="${SITE}/print/"><meta property="og:title" content="Printable one-pagers"><meta property="og:description" content="Printable, one-page briefs from Common Shade for officials, planners, partners and journalists. Free to share under CC BY 4.0."><meta property="og:image" content="${SITE}/images/social-share-cs.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/fonts/fonts.css?v=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2316202B'/%3E%3Cpath d='M5 14 Q16 4 27 14' fill='none' stroke='%23F26430' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M9 13 V27 M23 13 V27' stroke='%23F6E7D7' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E">
<style>@media print{.csn-sub{display:none}}body{margin:0;font-family:"Hanken Grotesk",Arial,sans-serif;color:#16202B;background:#FAF7F2;line-height:1.5}main{max-width:900px;margin:0 auto;padding:24px 20px 48px}
.brand{display:flex;align-items:center;gap:8px;font-family:Anton,Impact,sans-serif;font-size:1.3rem;text-decoration:none;color:#16202B}.brand i{width:16px;height:16px;border-radius:50%;background:#F26430;border:3px solid #16202B}
h1{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(2rem,1.5rem + 3vw,3rem);line-height:1.02;margin:22px 0 8px}h2{font-size:1.1rem;margin:28px 0 6px;border-top:2px solid #16202B;padding-top:12px}
.pl{list-style:none;padding:0;display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}.pl li{background:#fff;border:1px solid #E6DFD4;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}.pl a{color:#16202B;text-decoration-color:#F26430;text-decoration-thickness:2px;text-underline-offset:3px}.pl span{font-size:.85rem;color:#5E6570}
footer{margin-top:40px;font-size:.85rem;color:#5E6570;border-top:1px solid #E6DFD4;padding-top:12px}</style></head>
<body><main><a class="brand" href="/"><i></i>COMMON SHADE</a>
<h1>Printable one-pagers</h1><p>Single A4 pages from the map, for meetings, briefings and noticeboards. Each one is generated from the same sourced data as the site, lists its sources, and links back to the live page with a QR code. Open one and choose <b>Print or save as PDF</b>.</p>
${group("checks", "Heat checks and field briefs to fill in by hand (one or two pages each)")}${group("newest", "The newest pages, read for action (two pages each)")}${group("national", "Heat resilience, stage by stage, by country (two pages each)")}${group("money", "How public money can reach a heat action, by country (two pages each)")}${group("csr", "Company giving (CSR) and heat, by country (two pages each)")}${list.some(x => x.group === "atlas") ? group("atlas", "India's heat, district by district, by state (two pages each)") : ""}${group("actions", "Practical actions, by setting")}${group("", "Briefs")}${group("city", "City briefs")}${group("cooling", "Cooling options, by place")}
<footer><p>Common Shade is in beta, currently at beattheheat.asia. A group of organisations is helping shape it as a shared endeavour for protection from extreme heat. It is an independent, work-in-progress project, not an official publication of any one organisation. Listing an organisation does not imply its partnership, affiliation or endorsement.</p>
<p>© Common Shade contributors. Shared under <a rel="license" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>: copy, adapt, translate and share, with credit and a link to beattheheat.asia. Sources cited remain their owners’. Generated ${TODAY}.</p></footer></main></body></html>
`);
  return list;
}
module.exports = build;
if (require.main === module) build().then(l => console.log("Wrote", l.length, "one-pagers to /print/" + (QR ? "" : " (no QR: run npm install for QR codes)")));
