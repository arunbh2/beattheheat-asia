"use strict";
// "What the evidence connects" (Phase 6.4): published evidence statements shown on the pages they are about, between
// <!--ec--> markers, just before "Where to go next" (or at the end of <main>). data/site/evidence-connects.json says
// which page shows which statement and the one next step; every other word comes from the published edition's own
// record, so a statement that is withdrawn, or whose approval no longer matches its words, leaves every page at the
// next build. A page with no published statement gets no block and no count. Runs after build-doorways.js; idempotent.
// node tools/build-evidence-connects.js : rebuild the blocks alone
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), FILE = path.join(ROOT, "data/site/evidence-connects.json");
const BLOCK = /\n?<!--ec-->[\s\S]*?<!--\/ec-->\n?/g;
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const STYLE = `<style>.cs-ec{max-width:72rem;margin:2rem auto 1rem;padding:0 16px;box-sizing:border-box}.cs-ec__in{border-top:1px solid var(--ink,#1d1d1b);padding-top:16px}.cs-ec h2{font:700 1.375rem/1.15 "Hanken Grotesk","Hanken fallback",system-ui,sans-serif;margin:0 0 .5rem;padding:0;border:0;color:var(--ink,#1d1d1b)}.cs-ec article{padding:14px 0;border-top:1px solid var(--line,#d9d4c7)}.cs-ec h2+article{border-top:0;padding-top:4px}.cs-ec h3{font:700 1.125rem/1.4 "Hanken Grotesk","Hanken fallback",system-ui,sans-serif;margin:0 0 .4rem;max-width:62ch}.cs-ec p{font-size:1rem;line-height:1.55;margin:.4rem 0 0;max-width:68ch;overflow-wrap:break-word}.cs-ec .cs-ec__s{font-size:.875rem;line-height:1.5;color:var(--grey-700,#4a4a46)}.cs-ec a{color:inherit;text-decoration:underline;text-decoration-color:var(--orange,#c2410c);text-underline-offset:3px}</style>`;

// what the study measured and found, in the published note's own words; nothing when there is no such note
const measured = s => { const q = s.qualifiers.find(x => x.kind === "finding"), f = q && q.items.find(i => i.role === "finding"); return f ? f.text : null; };
function article(s, e, slug) {
  const src = s.study ? s.sources.find(x => x.url === s.study.url) || s.sources[0] : s.sources[0], m = measured(s);
  const about = s.subjectPage && s.subjectPage !== `/${slug}/` ? `<p class="cs-ec__s">About <a href="${esc(s.subjectPage)}">${esc(s.subjectLabel)}</a></p>` : "";
  return `<article>${about}<h3>${esc(s.claim)}</h3>${m ? `<p>${esc(m)}</p>` : ""}<p><b>What it does not show.</b> ${esc(s.limitation)}</p>` +
    `<p class="cs-ec__s">${esc(s.period)}. Source: <a href="${esc(src.url)}" rel="noopener">${esc(src.title)}</a>, ${esc(src.publisher)}${src.year ? `, ${esc(src.year)}` : ""}${src.locator ? `; ${esc(src.locator)}` : ""}. <a href="${esc(s.page)}">How this statement is recorded</a>.</p>` +
    `<p>${esc(e.next.ask)} <a href="${esc(e.next.to)}"><b>${esc(e.next.say)}</b></a></p></article>`;
}
const block = (list, by, slug) => `\n<!--ec--><aside class="cs-ec" aria-labelledby="ec-h">${STYLE}<div class="cs-ec__in"><h2 id="ec-h">What the evidence connects</h2>${list.map(e => article(by.get(e.statement), e, slug)).join("")}</div></aside><!--/ec-->\n`;

function published() {
  try { const st = require("./build-heat-taxonomy.js").publicState(); if (!st || !st.cfg.open) return new Map(); } catch (e) { return new Map(); }
  try { return new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "evidence/heat-taxonomy/connections/record-index.json"), "utf8")).assertions.map(a => [a.id, a])); } catch (e) { return new Map(); }
}
// what each page would show: { slug: [entries whose statement is published] }
function plan(M, by) { const out = {}; if (M && M.on) for (const [k, list] of Object.entries(M.pages || {})) { const l = list.filter(e => by.has(e.statement)).slice(0, 3); if (l.length) out[k] = l; } return out; }
function manifest(f = FILE) { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return { on: false }; } }
function pages() {
  const out = [], walk = (d, top) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { if (e.isDirectory()) { if (!(top ? /^(\.|node_modules$|tools$|research$|data$|media$|images$|feeds$|docs$|workers$)/ : /^(\.|node_modules$)/).test(e.name)) walk(path.join(d, e.name), false); } else if (e.name === "index.html") { const f = path.join(d, e.name); if (fs.readFileSync(f, "utf8").includes("<!--ec-->")) out.push(f); } });
  walk(ROOT, true); return out;
}
function run({ quiet = false, dry = false, file, by } = {}) {
  by = by || published(); const P = plan(manifest(file), by), next = new Map(), changed = [];
  for (const f of pages()) { const k = path.relative(ROOT, path.dirname(f)).split(path.sep).join("/"); if (!P[k]) next.set(f, fs.readFileSync(f, "utf8").replace(BLOCK, "\n")); }
  for (const [k, list] of Object.entries(P)) {
    const f = path.join(ROOT, k, "index.html"); if (!fs.existsSync(f)) throw new Error(`evidence-connects: /${k}/ is not a built page`);
    const s = fs.readFileSync(f, "utf8"), b = block(list, by, k), m = s.match(/<!--ec-->[\s\S]*?<!--\/ec-->/);
    if (m) { next.set(f, s.slice(0, m.index) + b.trim() + s.slice(m.index + m[0].length)); continue; }   // an existing block stays where it is
    const end = s.lastIndexOf("</main>"), dw = s.lastIndexOf("\n<!--dw-->"), i = dw > 0 && dw < end ? dw : end;
    next.set(f, s.slice(0, i).replace(/\s*$/, "") + b + s.slice(i).replace(/^\n+/, "\n").replace(/^\n(?=<!--dw-->)/, ""));
  }
  for (const [f, t] of next) if (fs.readFileSync(f, "utf8") !== t) { changed.push(path.relative(ROOT, f)); if (!dry) fs.writeFileSync(f, t); }
  if (!quiet) console.log(`evidence statements shown on ${Object.keys(P).length} pages, ${changed.length} files changed`);
  return { plan: P, changed };
}
module.exports = { run, plan, block, published, manifest, measured, BLOCK };
if (require.main === module) run();
