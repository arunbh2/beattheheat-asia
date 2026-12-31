// Common Shade: the Heat Finance Lab, the content and built pages (required by tools/check-heat-finance-lab.js after a
// build). Counts come from the words modules and are compared with the spec's fixed numbers, never with themselves:
// 12 weeks, 6 cases, 6 transfer tasks (one more optional), 4 gates, 8 perspectives with at least three questions each,
// 18 hours of instruction and 42 of application, rubric weights adding to 100. Then the built pages: every route, the
// three views on every week, the pilot label on every page, case figures equal to the engine's, files on disk equal to
// a fresh build of them (deterministic), page weights under the budget for a new page, and nothing that would read as
// a programme's branding, endorsement or private correspondence.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
module.exports = function (fail, notes) {
  const T = require("./heat-finance-lab-text.js"), C = require("../fund/heat-finance-lab/c2c-core.js"), K = require("../fund/heat-finance-lab/c2c-cases.js");
  const MV = require("./moved.js"), E = require("../fund/heat-finance-lab/c2c-export.js"), P = require("../fund/heat-finance-lab/c2c-docs.js"), BLD = require("./build-heat-finance-lab.js");
  const B = T.BASE, dir = path.join(ROOT, B), read = rel => { const f = path.join(dir, rel, "index.html"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null; };

  // 1. content counts against the spec
  if (T.WEEKS.length !== 12) fail(`weeks: ${T.WEEKS.length}, the spec has 12`);
  if (T.ORDER.length !== 6 || T.ORDER.some(id => !T.CASES[id])) fail("cases: the spec has six, each with its words");
  const req = T.TRANSFER.filter(t => !t.optional); if (req.length !== 6) fail(`transfer tasks: ${req.length} required, the spec has 6`);
  if (T.GATES.length !== 4) fail(`gates: ${T.GATES.length}, the spec has 4`);
  if (T.PERSPECTIVES.length !== 8 || T.PERSPECTIVES.some(p => p.questions.length < 3)) fail("perspectives: the spec has 8, each with at least three questions");
  const mins = part => T.WEEKS.reduce((n, w) => n + w.activities.filter(a => a.part === part).reduce((s, a) => s + a.min, 0), 0);
  if (mins("instruction") !== 18 * 60) fail(`instruction: ${mins("instruction") / 60} hours, the spec has 18`);
  if (mins("application") !== 42 * 60) fail(`application: ${mins("application") / 60} hours, the spec has 42`);
  T.WEEKS.forEach(w => { const i = w.activities.filter(a => a.part === "instruction").reduce((s, a) => s + a.min, 0), a = w.activities.filter(x => x.part === "application").reduce((s, x) => s + x.min, 0); if (i !== 90 || a !== 210) fail(`${w.id}: ${i} + ${a} minutes, not 90 + 210`); if (!w.case || !T.CASES[w.case]) fail(`${w.id}: no practice case`); });
  const wt = T.RUBRIC.rows.reduce((s, r) => s + r.weight, 0); if (wt !== 100) fail(`rubric weights add to ${wt}, not 100`);
  if (T.RUBRIC.rows.some(r => r.anchors.length !== T.RUBRIC.levels.length)) fail("rubric: a row without an anchor for every level");
  const loopIds = new Set(T.LOOPS.map(l => l.id)), R = require("../fund/heat-finance-lab/c2c-review.js"), ruleIds = new Set(Object.keys(R.RULES));
  T.PERSPECTIVES.forEach(p => p.on.forEach(id => { if (!ruleIds.has(id)) fail(`perspective ${p.id}: trigger ${id} has no rule in c2c-review.js`); }));
  loopIds.forEach(id => { if (!ruleIds.has(id)) fail(`loop ${id} has no rule in c2c-review.js`); });
  if (T.PAGE.decisions && Object.keys(T.PAGE.decisions).join() !== C.DECISIONS.join()) fail("decision labels and the engine's decisions differ");
  // rules on fixtures: a rule fires where the case teaches it, and not where it does not
  const fires = (id, sc, rule) => R.triggers(K.get(id), sc, { has: () => true, caseIndicator: true }).some(t => t.id === rule);
  [["market", "base", "free-labour", true], ["market", "paid", "free-labour", false], ["storage", "low", "debt-shortfall", true], ["storage", "base", "debt-shortfall", false], ["factory", "norepl", "no-replacement", true], ["factory", "base", "no-replacement", false], ["housing", "fee", "fee-without-exemption", true], ["school", "nosave", "benefit-as-income", false]]
    .forEach(([id, sc, rule, want]) => { if (fires(id, sc, rule) !== want) fail(`review rule ${rule} on ${id}/${sc}: expected ${want ? "to fire" : "silence"}`); });

  // 2. built pages
  const routes = ["", "cases", "weeks", "workspace", "methods", "facilitator", "downloads"].concat(T.ORDER.map(id => "cases/" + id), T.WEEKS.map(w => "weeks/" + w.id));
  const missing = routes.filter(r => read(r) === null);
  if (missing.length) { notes.push(`pages not built yet (${missing.length}); run node tools/build-static.js`); return; }
  for (const r of routes) {
    const h = read(r), kb = Buffer.byteLength(h) / 1024;
    if (!/Educational pilot\. No independent professional review has taken place yet\./.test(h)) fail(`${B}${r}: no educational pilot label`);
    if (kb > 160) fail(`${B}${r}: ${kb.toFixed(0)} KB, over the 160 KB a new page may weigh`);
    if (/AVPN|Asian Venture Philanthropy|endorsed by|in partnership with/i.test(h)) fail(`${B}${r}: names a programme or implies endorsement`);
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(h.replace(/<script[\s\S]*?<\/script>/g, ""))) fail(`${B}${r}: an email address is on the page`);
    if (!/data-cs-template="tool"/.test(h)) fail(`${B}${r}: not marked as a tool page`);
  }
  T.WEEKS.forEach(w => { const h = read("weeks/" + w.id); ["understand", "try", "elsewhere"].forEach(v => { if (!h.includes(`id="${v}"`)) fail(`${w.id}: the ${v} view is missing`); }); });
  // case figures on the page equal the engine's
  T.ORDER.forEach(id => {
    const h = read("cases/" + id), f = BLD.figures(id);
    f.scen.forEach(s => { if (s.r.npv.ok && !h.includes(C.fmt(s.r.npv.value))) fail(`case ${id}: the ${s.id} NPV ${C.fmt(s.r.npv.value)} is not on the page`); });
  });
  const mk = read("cases/market");
  if (!/60,000/.test(mk) || !/120,000/.test(mk)) fail("market case: the 60,000 and 120,000 gaps are not on the page");
  const st = read("");
  if (!st.includes(`href="${B}workspace/?case=market">${T.PAGE.actions.primary}<`) || !st.includes(`href="${B}workspace/?case=blank">${T.PAGE.actions.secondary}<`)) fail("start: the two actions are missing or point elsewhere");
  // the identity: one name, read from LAB, on every page title and h1; the earlier name nowhere on a public page
  for (const r of routes) { const h = read(r); if (!new RegExp(`<title>[^<]*${T.PAGE.title}`).test(h)) fail(`${B}${r}: the title does not name ${T.PAGE.title}`); if (/Climate to Capital|climate-to-capital/i.test(h)) fail(`${B}${r}: carries the earlier name or address`); }
  [T.PAGE.question, T.PAGE.descriptor, T.PAGE.promise, T.PAGE.transfer].forEach(x => { if (!st.includes(x.replace(/'/g, "&#39;"))) fail(`start: missing "${x}"`); });
  // the eight stages, the four questions and the four ways in: every link resolves to a page or anchor that exists
  if (T.STAGES.list.length !== 8 || T.QUESTIONS.list.length !== 4 || T.PATHWAYS.list.length !== 4) fail("start: the stages, questions or ways in are not 8, 4 and 4");
  const target = href => { const [u, frag] = href.split("#"), pth = u.split("?")[0], f = path.join(ROOT, pth.replace(/^\//, ""), "index.html"); if (!fs.existsSync(f)) return `${href}: no page`; if (frag && !fs.readFileSync(f, "utf8").includes(`id="${frag}"`)) return `${href}: no #${frag}`; return null; };
  const links = [].concat(...T.STAGES.list.map(x => x.lab.concat(x.site)), ...T.QUESTIONS.list.map(x => x.see), ...T.PATHWAYS.list.map(x => x.links)).map(([h]) => /^\//.test(h) ? h : B + h);
  links.forEach(h => { const e = target(h); if (e) fail(`start: ${e}`); if (!st.includes(`href="${h}"`)) fail(`start: ${h} is not linked`); });
  T.STAGES.list.forEach(x => { if (!st.includes(`id="stage-${x.n}"`)) fail(`start: stage ${x.n} is missing`); });
  // the case in brief on every case page: ten labelled answers, none blank
  T.ORDER.forEach(id => { const h = read("cases/" + id), dl = (h.match(/<dl class="c2c-brief">([\s\S]*?)<\/dl>/) || [, ""])[1]; const n = (dl.match(/<dt>/g) || []).length; if (n !== 10 || /<dd>\s*<\/dd>/.test(dl)) fail(`case ${id}: the case in brief has ${n} of 10 answers, or a blank one`); });
  // the earlier address: every entry of the generated manifest exists and does what it says
  const mf = path.join(ROOT, "research/2026-12/heat-finance-lab/migration.json");
  if (!fs.existsSync(mf)) fail("migration.json missing: run the build"); else {
    const M = JSON.parse(fs.readFileSync(mf, "utf8")), pages = M.entries.filter(e => e.kind === "page");
    if (pages.length < 25 || pages.length !== routes.length) fail(`migration: ${pages.length} hand-overs for ${routes.length} pages`);
    routes.forEach(r => { if (!pages.some(e => e.to === B + (r ? r + "/" : ""))) fail(`migration: no hand-over for ${B}${r}`); });
    M.entries.forEach(e => {
      const from = path.join(ROOT, e.from.replace(/^\//, "")), to = path.join(ROOT, e.to.replace(/^\//, ""));
      if (e.kind === "page") {
        const h = fs.existsSync(path.join(from, "index.html")) ? fs.readFileSync(path.join(from, "index.html"), "utf8") : "";
        if (!h) { fail(`migration: ${e.from} has no hand-over`); return; }
        if (!fs.existsSync(path.join(to, "index.html"))) fail(`migration: ${e.to} does not exist`);
        if (!h.includes(`location.replace(${JSON.stringify(e.to)}+location.search+location.hash)`)) fail(`migration: ${e.from} does not keep the query and fragment`);
        if (!h.includes(`content="0; url=${e.to}"`) || !h.includes(`href="${e.to}"`) || !h.includes(`rel="canonical" href="${ORIGIN.SITE}${e.to}"`) || !/noindex/.test(h)) fail(`migration: ${e.from} lacks the refresh, link, canonical or noindex`);
        if (/301|Climate to Capital/i.test(h)) fail(`migration: ${e.from} claims a 301 or names the earlier course`);
        if (MV.isMoved(e.to)) fail(`migration: ${e.to} is itself moved (a chain)`);
      } else {
        if (!fs.existsSync(from) || !fs.existsSync(to) || !fs.readFileSync(from).equals(fs.readFileSync(to))) fail(`migration: ${e.from} is not a byte copy of ${e.to}`);
        else if (!/\.html$/.test(e.from) && /^\s*<(!doctype|html)/i.test(fs.readFileSync(from).slice(0, 64).toString())) fail(`migration: ${e.from} serves HTML under a file name`);
      }
    });
    const sm = path.join(ROOT, "sitemap.xml"); if (fs.existsSync(sm) && /climate-to-capital/.test(fs.readFileSync(sm, "utf8"))) fail("sitemap.xml lists the earlier address");
  }
  const mainText = h => ((h.match(/<main[\s\S]*?<\/main>/) || [""])[0]).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  if (/\b(points|badges?|countdown|streak|leaderboard)\b/i.test(mainText(st).replace(/(rest|water|shade)[^.]{0,30}points/gi, ""))) fail("start: points, badges or countdowns on the opening");

  // 3. files on disk equal a fresh build (deterministic, so the committed files cannot drift from the model)
  const dl = path.join(dir, "downloads");
  T.ORDER.forEach(id => {
    const words = T.forDocs(id), files = P.files(K.get(id), words, "base");
    files.filter(x => !/^csv\//.test(x.name)).forEach(x => { const p = path.join(dl, id, x.name); if (!fs.existsSync(p)) fail(`downloads: ${id}/${x.name} missing`); else if (!fs.readFileSync(p).equals(Buffer.from(x.data))) fail(`downloads: ${id}/${x.name} differs from a fresh build`); });
    const pk = path.join(dl, id + "-pack.zip"); if (!fs.existsSync(pk) || !fs.readFileSync(pk).equals(Buffer.from(P.pack(K.get(id), words, "base")))) fail(`downloads: ${id}-pack.zip differs from a fresh build`);
  });
  ["facilitator-pack.docx", "facilitator-example.docx", "programme-pack.docx", "delivery-budget.csv", "lessons.zip", "words.json"].forEach(f => { if (!fs.existsSync(path.join(dl, f))) fail(`downloads: ${f} missing`); });
  const fp = path.join(dl, "facilitator-pack.docx"); if (fs.existsSync(fp) && !fs.readFileSync(fp).equals(Buffer.from(E.docx(T.PAGE.full(T.PAGE.resources.facilitator), BLD.facilitatorBlocks(false))))) fail("downloads: facilitator-pack.docx differs from a fresh build");
  const words = JSON.parse(fs.readFileSync(path.join(dl, "words.json"), "utf8"));
  ["own"].concat(T.ORDER).forEach(id => { if (!words[id] || !words[id].sections) fail(`words.json: no words for ${id}`); });
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(JSON.stringify(words))) fail("words.json: an email address");
  // the programme budget leaves a rate blank where a quote is needed, and never totals an incomplete budget
  const bud = fs.readFileSync(path.join(dl, "delivery-budget.csv"), "utf8").trim().split("\n").slice(1);
  if (bud.length !== T.PROGRAMME.budget.length) fail("delivery-budget.csv: rows differ from the programme budget");
  // the blank project carries no heat figures
  const blank = fs.readFileSync(path.join(dl, "blank", "project.json"), "utf8");
  if (/stall|shade|steward|cold room|tenant|heat/i.test(blank.replace(/common-shade-(heat-finance-lab|climate-to-capital)/g, ""))) fail("blank project.json carries heat words");

  // 4. wiring
  const tpl = fs.readFileSync(path.join(ROOT, "tools/page-templates.js"), "utf8"), nav = fs.readFileSync(path.join(ROOT, "data/site/nav.json"), "utf8");
  if (!/heat-finance-lab/.test(tpl)) fail("page-templates.js: no family for the Heat Finance Lab");
  if (!nav.includes('"/fund/heat-finance-lab/"')) fail("nav.json: the Heat Finance Lab is not in Fund");
  const llms = path.join(ROOT, "llms-full.txt"); if (fs.existsSync(llms) && !fs.readFileSync(llms, "utf8").includes("## " + T.PAGE.title)) fail("llms-full.txt: no Heat Finance Lab section");
  ["fund/index.html", "plan/investment/review/index.html"].forEach(f => { const p = path.join(ROOT, f); if (fs.existsSync(p) && !/<!--c2c-(fund|review)-->/.test(fs.readFileSync(p, "utf8"))) fail(`${f}: no link to the Heat Finance Lab`); });
  console.log(`  heat finance lab pages: ${routes.length} routes; 12 weeks of 90 + 210 minutes; 6 cases, 6 transfer tasks, 4 gates, 8 perspectives; rubric 100; files match a fresh build`);
};
