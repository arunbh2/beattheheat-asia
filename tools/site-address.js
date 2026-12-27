"use strict";
// Common Shade: brings the files written by hand (page shells, page scripts, CNAME and a few data files) into line with the
// address in data/site/origin.json. The build runs it first, so moving the site is one edit and a build, and moving back is
// the same edit reversed. Generated pages read tools/site-origin.js; published ids never pass through here.
//   node tools/site-address.js          bring them into line       node tools/site-address.js --check   say what differs
const fs = require("fs"), path = require("path"), O = require("./site-origin.js"), ROOT = path.join(__dirname, "..");
const PAGES = ["a-week-in-the-heat", "finance", "glossary", "guide", "join", "news", "plan", "practical", "story", "together"].map(p => p + "/index.html");
const SCRIPTS = ["cities/land-water-and-heat/core.js", "heat-futures/hf.js", "my/my.js", "plan/city-plan.js", "plan/funding-review.js", "script.js", "share.js", "signals/signals.js"];
const DATA = ["data/core/GLOSSARY.json", "data/site/brand.json", "data/site/api.json", "data/heat-tools/catalogue.json", "data/live/heat-pulse.json", "v1/water/pulse.json", "robots.txt", "LICENSE",
  "workers/api/wrangler.toml", "workers/api/README.md", "README.md", "CONTRIBUTING.md", "SECURITY.md"];
const FILES = [...PAGES, ...SCRIPTS, ...DATA];
// only addresses the site has been served at: an id namespace, a sentence naming the other domain or an e-mail address is not one
const WAS = ["beattheheat.asia", "commonshade.asia"].filter(h => h !== O.HOST), WAS_RE = new RegExp(`(?<![@\\w-])((?:https:\\/\\/|%2F%2F)?(?:api\\.)?)(?:${WAS.map(h => h.replace(/\./g, "\\.")).join("|")})(?![\\w-]|\\.\\w)`, "g");
const SAID = /(<strong>Common Shade is in beta)(?:,<\/strong> currently at [a-z.]+?\.|\.<\/strong>)(?= A group)/g;
function line(s, file) {
  s = s.replace(WAS_RE, (m, a) => a.endsWith("api.") ? m : a + O.HOST).replace(/\bapi\.(?:beattheheat|commonshade)\.asia\b/g, O.API.slice(8));
  return PAGES.includes(file) ? s.replace(SAID, (m, a) => O.MOVED ? a + ".</strong>" : `${a},</strong> currently at ${O.HOST}.`) : s;
}
function differs() {
  const out = [];
  for (const f of FILES) { const p = path.join(ROOT, f); if (!fs.existsSync(p)) { out.push({ f, missing: true }); continue; } const s = fs.readFileSync(p, "utf8"), n = line(s, f); if (n !== s) out.push({ f, n }); }
  const c = path.join(ROOT, "CNAME"); if (fs.readFileSync(c, "utf8").trim() !== O.HOST) out.push({ f: "CNAME", n: O.HOST + "\n" });
  return out;
}
function run() { const d = differs(); for (const x of d) { if (x.missing) throw new Error(`tools/site-address.js lists ${x.f}, which is not there; take it off the list`); fs.writeFileSync(path.join(ROOT, x.f), x.n); } if (d.length) console.log(`site address: ${O.SITE} written into ${d.length} files kept by hand`); }
module.exports = { FILES, differs, run, line };
if (require.main === module) { if (process.argv.includes("--check")) { const d = differs(); d.forEach(x => console.log(x.missing ? `missing: ${x.f}` : `differs: ${x.f}`)); process.exit(d.length ? 1 : 0); } run(); }
