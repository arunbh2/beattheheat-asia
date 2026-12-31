// Common Shade: writes /visits.js, the one script that counts visits, from data/site/analytics.json (what may be counted),
// SITE_ANALYTICS (the names of the two accounts) and data/site/origin.json (the one address that is counted). tools/build-nav.js
// puts it on every page it gives a menu to, so a new page is counted without anyone adding anything.
// See docs/analytics.md. Stops the build when the account or a rule is not usable, so counting cannot go quiet unseen.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const A = J("data/site/analytics.json"), O = J("data/site/origin.json"), CORE = require("./visits-core.js");

// growth: an account name to use when none is filled in yet, for the checks only
function settings(growth) {
  const site = J("data/core/SITE_ANALYTICS.json"), usable = x => /^[a-z0-9][a-z0-9-]*$/.test(x || "");
  if (!usable(site.goatcounter)) throw new Error("build-visits: data/core/SITE_ANALYTICS.json has no usable goatcounter account, so its record would stop. Put the account's name there, or set enabled to false in data/site/analytics.json.");
  const second = site.goatcounter_growth || growth || "";
  if (second && !usable(second)) throw new Error("build-visits: goatcounter_growth in data/core/SITE_ANALYTICS.json is not an account name (the part before .goatcounter.com).");
  if (second === site.goatcounter) throw new Error("build-visits: goatcounter_growth names the same account as goatcounter, so every visit would be counted twice in it. Give the growth record its own GoatCounter site.");
  const to = Object.entries({ goatcounter: site.goatcounter, goatcounter_growth: second }).filter(([, code]) => code).map(([k, code]) => {
    const a = A.accounts[k], url = `https://${code}.goatcounter.com/count`; if (a.pages === "all") return { url };
    const ev = A.events.filter(e => e.since === "before").map(e => e.name);
    return { url, pages: a.pages, early: ev.filter(n => !/\*$/.test(n)).length, starts: ev.filter(n => /\*$/.test(n)).map(n => n.slice(0, -1)) };
  });
  const sources = {};
  for (const [k, also] of Object.entries(A.campaign.sources)) [k, ...also].forEach(x => { sources[x] = k; });
  const names = [], folds = [], rules = [];
  for (const e of [...A.events].sort((a, b) => (b.since === "before") - (a.since === "before"))) {   // earlier names first: `early` says how many
    if (/\*$/.test(e.name)) folds.push([e.name.slice(0, -1), ""]); else names.push(e.name);
    (e.folds || []).forEach(f => folds.push([f.replace(/\*$/, ""), e.name]));
    if (e.at && !e.in) rules.push([e.on, e.at, e.name]);
  }
  folds.sort((a, b) => b[0].length - a[0].length);   // the most exact beginning wins: heatweek-add- before heatweek-
  return { on: A.enabled === true, signals: A.honour_privacy_signals === true, host: new URL(O.canonical).host, own: [...new Set(O.own)], to,
    quiet: A.page_only, sources, themes: A.campaign.themes, names, folds, rules };
}
// is this page counted at all? (the page that hands saved work to the new address is not)
const counted = pathname => !A.not_counted.some(p => pathname.startsWith(p));
const quiet = pathname => A.page_only.some(p => pathname.startsWith(p));
// what this one page listens for goes in its tag, so no page downloads the rules of all the others
const own = pathname => quiet(pathname) ? [] : A.events.filter(e => e.at && e.in && pathname.startsWith(e.in)).map(e => [e.on, e.at, e.name]);
// the tag's two attributes are named for this script alone: a page script that looks for its own short data-p must never find this one
const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const tag = (pathname, v) => { const r = own(pathname); return counted(pathname) ? `<script src="/visits.js?v=${v}" data-visit-page="${pathname}"${r.length ? ` data-visit-acts="${attr(JSON.stringify(r))}"` : ""} defer></script>` : ""; };
const bare = f => f.toString().replace(/^\s*\/\/.*\n/gm, "").replace(/;\s+\/\/ .*$/gm, ";").replace(/\n\s*/g, "\n").replace(/([{};,()=?:&|+!<>])[ \n]+/g, "$1").replace(/ +([{};,()=?:&|+!<>])/g, "$1");
const words = C => `// Common Shade: counts pages opened and actions used, with no cookie and nothing a reader typed or chose (see /privacy/).\n// Written by tools/build-visits.js; edit data/site/analytics.json or tools/visits-core.js.\n(function (C) {\n"use strict";\n${bare(CORE.rules)}\n${bare(CORE.run)}\nrun(C, rules(C));\n})(${JSON.stringify(C)});\n`;
function build() {
  const text = words(settings());
  const f = path.join(ROOT, "visits.js");
  if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== text) fs.writeFileSync(f, text);
}
// is the second account named, so that every page is counted?
const everywhere = () => settings().to.some(a => !a.pages);
module.exports = { build, tag, counted, settings, own, attr, words, everywhere, CONFIG: A };
if (require.main === module) { build(); console.log("Wrote visits.js"); }
