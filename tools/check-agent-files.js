// Common Shade: checks the machine-readable doors (tools/build-agent-files.js). Each failure says what to fix.
//   node tools/check-agent-files.js
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = require("./site-origin.js").SITE;
let bad = 0; const ok = m => console.log("  ok  ", m), no = m => { bad++; console.log("  FAIL", m); };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), has = f => fs.existsSync(path.join(ROOT, f));
const jsonOf = f => { try { return JSON.parse(read(f)); } catch (e) { no(`${f} is missing or not valid JSON. Run node tools/build-static.js.`); return null; } };
const onSite = (u, from) => { const p = String(u).startsWith(SITE) ? u.slice(SITE.length) : null; return p === null || p === "/" || has(p.split("#")[0].replace(/\/$/, "/index.html").replace(/^\//, "")) || has(p.replace(/^\//, "")); };

for (const f of [".well-known/ard.json", ".well-known/api-catalog", ".well-known/tdmrep.json", "openapi.json", "sitemap.json"]) jsonOf(f) && ok(`${f} is valid JSON`);
const ard = jsonOf(".well-known/ard.json");
if (ard) { const dead = Object.entries(ard).filter(([k, v]) => typeof v === "string" && v.startsWith(SITE) && !onSite(v)).map(([k]) => k);
  dead.length ? no(`ard.json points to files that do not exist: ${dead.join(", ")}`) : ok("every address in ard.json exists"); }
const api = jsonOf("openapi.json");
if (api) { api.openapi === "3.1.0" ? ok("openapi.json is OpenAPI 3.1") : no("openapi.json is not version 3.1.0");
  const miss = Object.keys(api.paths).filter(p => !has(p.replace(/^\//, "")));
  miss.length ? no(`openapi.json lists paths with no file: ${miss.join(", ")}. Fix ENDPOINTS in tools/for-ai-text.js.`) : ok(`all ${Object.keys(api.paths).length} openapi.json paths exist`);
  const noEx = Object.entries(api.paths).filter(([p, v]) => !Object.values(v.get.responses["200"].content)[0].example).length;
  ok(`${Object.keys(api.paths).length - noEx} of ${Object.keys(api.paths).length} paths carry an example`); }
const sec = read(".well-known/security.txt"), exp = (sec.match(/^Expires:\s*(.+)$/m) || [])[1];
/^Contact:\s*\S+/m.test(sec) && exp && new Date(exp) > new Date(Date.now() + 30 * 864e5) ? ok("security.txt has Contact and an Expires more than 30 days away") : no("security.txt needs a Contact line and an Expires date more than 30 days ahead. Run node tools/build-static.js.");
const home = read("index.html"), d = ((home.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "").length;
d >= 50 && d <= 170 ? ok(`home meta description is ${d} characters`) : no(`home meta description is ${d} characters; 50 to 170 reads well in search results. Edit index.html.`);
const sm = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE, "")).filter(u => u.endsWith("/") && has(u.replace(/^\//, "") + "index.html"));
const noTwin = sm.filter(u => !has(u.replace(/^\//, "") + "index.md")), noLink = sm.filter(u => !read(u.replace(/^\//, "") + "index.html").includes('type="text/markdown"'));
const yaml = sm.filter(u => has(u.replace(/^\//, "") + "index.md") && read(u.replace(/^\//, "") + "index.md").startsWith("---"));
yaml.length ? no(`Markdown twins that open with YAML front matter, which GitHub Pages renders instead of serving (so the twin answers 404): ${yaml.slice(0, 5).join(", ")}. Write metadata as "Key: value" lines in tools/build-agent-files.js.`) : ok("no Markdown twin opens with front matter, so GitHub Pages serves each as Markdown");
noTwin.length ? no(`pages without a Markdown twin: ${noTwin.slice(0, 5).join(", ")}`) : ok(`${sm.length} pages have a Markdown twin`);
noLink.length ? no(`pages without the twin link in the head: ${noLink.slice(0, 5).join(", ")}`) : ok("every page links its twin in the head");
/<feed[^>]*Atom|<feed xmlns="http:\/\/www.w3.org\/2005\/Atom"/.test(read("feed.xml")) && (read("feed.xml").match(/<entry>/g) || []).length ? ok("feed.xml is an Atom feed with entries") : no("feed.xml has no entries. Check data/site/growth.json.");
has("_config.yml") && /\.well-known/.test(read("_config.yml")) ? ok("_config.yml lets GitHub Pages publish /.well-known/") : no("_config.yml must include .well-known or GitHub Pages hides it.");
/Sitemap:/.test(read("robots.txt")) ? ok("robots.txt names the sitemap") : no("robots.txt has no Sitemap line.");
const imgs = (home.match(/<img\b[^>]*>/g) || []).filter(t => !/\balt=/.test(t));
imgs.length ? no(`${imgs.length} home-page image(s) have no alt attribute`) : ok("every home-page image has an alt attribute");
// evidence packs (/packs/, tools/build-use-with-ai.js): one per country, cycle and action, each usable on its own
{
  const UW = require("./build-use-with-ai.js"), P = UW.list(UW.data()), all = [...P.country, ...P.cycle, ...P.action];
  const missing = all.filter(p => !has(p.file.slice(1))), thin = all.filter(p => has(p.file.slice(1)) && !(/QUESTIONS TO START WITH/.test(read(p.file.slice(1))) && /An assistant can be wrong/.test(read(p.file.slice(1))))),
    noSrc = [...P.cycle, ...P.action].filter(p => has(p.file.slice(1)) && !/\nSOURCES\n- /.test(read(p.file.slice(1)))), dash = all.filter(p => has(p.file.slice(1)) && read(p.file.slice(1)).includes("—"));
  missing.length ? no(`evidence packs missing: ${missing.slice(0, 5).map(p => p.file).join(", ")}. Run node tools/build-static.js.`) : ok(`${all.length} evidence packs exist`);
  thin.length ? no(`evidence packs without their questions or warning: ${thin.slice(0, 5).map(p => p.file).join(", ")}`) : ok("every pack carries starter questions and the warning that an assistant can be wrong");
  noSrc.length ? no(`cycle or action packs with no sources: ${noSrc.slice(0, 5).map(p => p.file).join(", ")}`) : ok("every cycle and action pack lists its sources");
  dash.length ? no(`evidence packs with an em dash: ${dash.slice(0, 5).map(p => p.file).join(", ")}`) : ok("no pack uses an em dash");
}
// llms.txt, in the format of the llms.txt proposal (v2, llmstxt.org): one H1, a blockquote summary, plain text, then H2
// sections that are lists of "- [name](url): note"; no other headings; links to pages lead to their Markdown copies, every
// link on this site exists, and "Optional" comes last. Every page names it with rel="describedby".
{
  const L = read("llms.txt").replace(/^\uFEFF/, "").split("\n"), probs = [];
  if (!/^# \S/.test(L[0])) probs.push("the first line is not the H1 title");
  const firstText = L.slice(1).find(l => l.trim());
  if (!/^> \S/.test(firstText || "")) probs.push("the H1 is not followed by a blockquote summary");
  let sect = null; const heads = [];
  L.forEach((l, i) => {
    if (/^#{3,} /.test(l)) probs.push(`line ${i + 1}: a subheading ("${l.slice(0, 40)}"); llms.txt allows H2 sections only`);
    else if (/^# /.test(l) && i) probs.push(`line ${i + 1}: a second H1`);
    else if (/^## /.test(l)) { sect = l.slice(3); heads.push(sect); }
    else if (sect && l.trim() && !/^- \[[^\]]+\]\([^)\s]+\)(: \S.*)?$/.test(l)) probs.push(`line ${i + 1} in "${sect}" is not "- [name](url): note" ("${l.slice(0, 60)}")`);
  });
  if (heads[heads.length - 1] !== "Optional") probs.push(`"Optional" is not the last section (last is "${heads[heads.length - 1]}")`);
  const links = [...read("llms.txt").matchAll(new RegExp(String.raw`\]\((https:\/\/${ORIGIN.HOST_RE}[^)\s]*)\)`, "g"))].map(m => m[1]);
  const html = links.filter(u => /\/(#.*)?$/.test(u)), gone = links.filter(u => !has(u.slice(SITE.length).replace(/^\//, "").split("#")[0] || "index.md"));
  if (html.length) probs.push(`${html.length} link(s) to HTML pages rather than their Markdown copies, e.g. ${html[0]} (llmsTidy in build-agent-files.js rewrites them when the twin exists)`);
  if (gone.length) probs.push(`${gone.length} link(s) to files that do not exist, e.g. ${gone[0]}`);
  probs.length ? probs.slice(0, 8).forEach(p => no(`llms.txt: ${p}`)) : ok(`llms.txt follows the llms.txt format: ${heads.length} sections, ${links.length} links, Markdown copies, Optional last`);
  const noDesc = ["index.html", "the-web/index.html", "opportunities/index.html", "for-ai/index.html"].filter(f => has(f) && !/<link rel="describedby"[^>]*href="\/llms\.txt"/.test(read(f)));
  noDesc.length ? no(`pages without rel="describedby" to /llms.txt: ${noDesc.join(", ")}. Run node tools/build-static.js.`) : ok('pages name /llms.txt with rel="describedby"');
}
console.log(bad ? `agent files check: ${bad} failing` : "agent files check passed");
process.exit(bad ? 1 : 0);
