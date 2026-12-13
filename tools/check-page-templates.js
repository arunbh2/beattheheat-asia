#!/usr/bin/env node
// Common Shade: the five page templates hold (Phase 2, December 2026; docs/design-system.md). Reads the registry in
// tools/page-templates.js and the built pages, with no browser:
//   - every public page is classified once: a template, a hub or a named exception (no unmatched route, no overlap)
//   - a migrated route carries data-cs-template (and its variant) on <main>; a planned route or exception carries none
//   - the first useful element the registry names exists on each migrated route and hub
//   - editorial pages keep their anatomy: kicker, Anton title, Newsreader lead, one "On this page", one next step
//   - database, tool, directory and dashboard pages keep a functional title (never the editorial one)
//   - every "More filters" disclosure has its count and its script; hubs ask the menu's chapter question
//   - the shared tokens the templates rest on exist in styles.css
// The same rules run on fixtures first, so a rule that has stopped catching what it guards fails here too.
//   node tools/check-page-templates.js                 the check
//   node tools/check-page-templates.js --demo-fail     runs the rules on a broken fixture page and exits 1 (for review)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const T = require("./page-templates.js");
const MENU = require("../data/site/menu.json");
const NAV = require("../data/site/nav.json");

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log("  FAIL " + m); } };

// ---- the rules, on one page's HTML ----
const mainTag = h => (h.match(/<main\b[^>]*>/) || [""])[0];
const attr = (tag, a) => { const m = tag.match(new RegExp(`\\s${a}="([^"]*)"`)); return m ? m[1] : null; };
// a small selector reader for the registry's own selectors: main h1, #id, .class, [attr], [attr=value], tag[attr=value]
function has(h, sel) {
  if (sel === "main h1") return /<main\b[\s\S]*?<h1\b/.test(h);
  let m;
  if ((m = sel.match(/^#([\w-]+)$/))) return h.includes(`id="${m[1]}"`);
  if ((m = sel.match(/^\.([\w-]+)$/))) return new RegExp(`class="[^"]*\\b${m[1]}\\b`).test(h);
  if ((m = sel.match(/^(\w*)\[([\w-]+)(?:=([\w-]+))?\]$/))) {
    const [, tag, a, v] = m;
    const re = new RegExp(`<${tag || "\\w+"}\\b[^>]*\\s${a}${v ? `="${v}"` : `(?:=|[\\s>])`}`);
    return re.test(h);
  }
  return null;   // a selector this reader does not handle: reported, never passed silently
}
function rules(route, html, c) {
  const out = [], tag = mainTag(html), tpl = attr(tag, "data-cs-template"), varnt = attr(tag, "data-cs-variant");
  const want = c && c.status === "migrated" ? c.template : null;
  if (want) {
    if (tpl !== want) out.push(`${route}: <main> says ${tpl || "no template"}, the registry says ${want}`);
    if ((c.variant || "") !== (varnt || "")) out.push(`${route}: variant ${varnt || "none"} on <main>, ${c.variant || "none"} in the registry`);
  } else if (tpl) out.push(`${route}: carries data-cs-template="${tpl}" but the registry has it ${c ? c.status : "unmatched"}`);
  if (c && (c.status === "migrated" || c.status === "hub") && c.first) {
    const h = has(html, c.first);
    if (h === null) out.push(`${route}: the registry's first element "${c.first}" is a selector this check cannot read`);
    else if (!h) out.push(`${route}: the first useful element "${c.first}" is not on the page`);
  }
  if (want === "editorial") {
    for (const [re, what] of [[/class="cs-kicker"/, "kicker"], [/<h1 class="cs-title cs-title--ed"/, "editorial title"], [/class="cs-lead"/, "lead"], [/class="cs-next"/, "next step"]])
      if (!re.test(html)) out.push(`${route}: the editorial opening has no ${what}`);
    const tocs = (html.match(/<details class="cs-toc"/g) || []).length;
    if (tocs !== 1) out.push(`${route}: ${tocs} "On this page" disclosures (one per long document)`);
  }
  if (want && want !== "editorial" && /class="cs-title cs-title--ed"/.test(html)) out.push(`${route}: a ${want} page with the editorial title`);
  const mores = html.match(/<details class="cs-more">[\s\S]*?<\/details>(?:<script>)?/g) || [];
  for (const m of mores) {
    if (!/class="cs-more__n"/.test(m)) out.push(`${route}: a "More filters" without its count`);
    if (!/<\/details><script>/.test(m)) out.push(`${route}: a "More filters" without its script`);
    if (!/<(select|input)\b/.test(m)) out.push(`${route}: an empty "More filters"`);
  }
  if (c && c.status === "hub") {
    const g = NAV.groups.find(x => x.hub === route), q = g && (MENU.groups[g.id] || {}).q;
    if (!q || !html.includes(`hub-q">${q.replace(/&/g, "&amp;")}`)) out.push(`${route}: the hub does not ask the menu's chapter question`);
    if (!/class="hub-lead"/.test(html)) out.push(`${route}: the hub has no primary destination`);
  }
  return out;
}

// ---- fixtures: each rule still catches what it guards ----
const FX = {
  good: `<main id="main" data-cs-template="editorial" data-cs-variant="lens"><p class="cs-kicker">x</p><h1 class="cs-title cs-title--ed">T</h1><p class="cs-lead">L</p><details class="cs-toc"></details><p class="cs-next">n</p></main>`,
  bad: `<main id="main" data-cs-template="database"><h1 class="cs-title cs-title--ed">T</h1><details class="cs-toc"></details><details class="cs-toc"></details><details class="cs-more"><summary>More filters</summary><div></div></details></main>`,
};
const edc = { template: "editorial", variant: "lens", status: "migrated", first: "main h1" };
ok(rules("/fx-good/", FX.good, edc).length === 0, "fixture: a well-formed editorial page passes");
const badErr = rules("/fx-bad/", FX.bad, edc);
for (const want of ["registry says editorial", "variant none", "no kicker", "no lead", "no next step", "2 \"On this page\"", "without its count", "without its script", "empty \"More filters\""])
  ok(badErr.some(e => e.includes(want)), `fixture: a broken page is caught (${want})`);
ok(rules("/fx-plain/", FX.good, null).some(e => e.includes("unmatched")), "fixture: a marker on an unclassified page is caught");
ok(rules("/fx-db/", FX.good.replace('"editorial" data-cs-variant="lens"', '"database"'), { template: "database", status: "migrated" }).some(e => e.includes("editorial title")), "fixture: a database page with the editorial title is caught");
ok(has("<main><h1>", "main h1") && has('<input data-f="q">', "[data-f=q]") && has('<a data-plan-start href="#">', "[data-plan-start]") && has('<input name="decision">', "input[name=decision]") && !has("<p>", "#nope") && has("x", "div > p") === null, "fixture: the selector reader");

if (process.argv.includes("--demo-fail")) {
  console.log("A deliberately broken fixture page, run through the same rules:");
  badErr.forEach(e => console.log("  FAIL " + e));
  console.log(`page templates: ${badErr.length} failures on the fixture (expected: this run always fails)`);
  process.exit(1);
}

// ---- the registry ----
const inv = T.inventory();
const unmatched = inv.filter(r => r.status === "unmatched"), overlap = inv.filter(r => r.overlap.length);
ok(!unmatched.length, `every public page is classified (unmatched: ${unmatched.slice(0, 8).map(r => r.route).join(", ")}${unmatched.length > 8 ? " …" : ""})`);
ok(!overlap.length, `no page matches two families (${overlap.slice(0, 5).map(r => `${r.route}: ${r.rule} and ${r.overlap.join(", ")}`).join("; ")})`);
for (const [route, r] of Object.entries(T.ROUTES)) {
  ok(r.status !== "exception" || r.reason, `${route}: an exception names its reason`);
  ok(r.template === null || T.TEMPLATES.includes(r.template), `${route}: template "${r.template}" is one of the five`);
}
for (const t of T.TEMPLATES) ok(Object.values(T.ROUTES).some(r => r.template === t && r.ref && r.status === "migrated") || t === "dashboard", `${t}: a migrated reference route`);
ok(T.FAMILIES.some(f => f.name === "city dossier" && f.status === "migrated"), "dashboard: the city family (reference /cities/akola/) is migrated");

// ---- the built pages ----
const seen = new Set();
for (const r of inv) {
  const file = path.join(ROOT, r.file);
  if (!fs.existsSync(file)) continue;
  const c = r.status === "unmatched" ? null : { template: r.template || null, variant: r.variant, status: r.status, first: r.first };
  const errs = rules(r.route, fs.readFileSync(file, "utf8"), c);
  errs.forEach(e => ok(false, e));
  if (!errs.length) passes++;
  if (r.status === "migrated") seen.add(r.template);
}
for (const t of T.TEMPLATES) ok(seen.has(t), `${t}: at least one built page carries it`);

// ---- the tokens the templates rest on ----
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
for (const tok of ["--sp-1", "--sp-8", "--max", "--gutter", "--fs-title-ed", "--fs-title-fn", "--fs-lead", "--measure"]) ok(new RegExp(`${tok}\\s*:`).test(css), `styles.css defines ${tok}`);
ok(/\[data-cs-template\] :focus-visible \{ outline: 3px solid var\(--ink\)/.test(css), "styles.css: the 3px ink focus ring on template pages");
ok(/prefers-reduced-motion[\s\S]{0,400}data-cs-template/.test(css), "styles.css: template motion stops under reduced motion");
const dossier = fs.readFileSync(path.join(ROOT, "cities/dossier.css"), "utf8");
ok(/--max:\s*1400px/.test(dossier) && /main\.dz-main[^{]*\{[^}]*max-width:\s*1400px/.test(dossier), "cities/dossier.css lines up with the shared 1400px grid");

console.log(fails ? `page templates: ${fails} failure(s), ${passes} passed` : `page templates: all ${passes} checks passed (${inv.length} routes; ${inv.filter(r => r.status === "migrated").length} migrated, ${inv.filter(r => r.status === "hub").length} hubs, ${inv.filter(r => r.status === "exception").length} exceptions, ${inv.filter(r => r.status === "planned").length} planned)`);
process.exit(fails ? 1 : 0);
