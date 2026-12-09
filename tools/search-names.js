// Common Shade: organisations a reader may search by name, so the search finds every page that names one or links to its
// site, not only the pages whose title or description does. Used by searchIndex() in tools/build-pages.js and checked by
// tools/check-search.js. To add an organisation, add its name, the spellings people search for and its web domains.
// The words are added to each page's search keywords only; nothing here is shown on a page.
"use strict";
const NAMES = [
  { name: "Sustainable Energy for All (SEforALL)", spell: ["seforall", "se4all", "sustainable energy for all"], domains: ["seforall.org"] },
];
// the page's own words and links, without scripts, styles or the shared header and footer
function text(html) {
  return String(html)
    .replace(/<!--csn-->[\s\S]*?<!--\/csn-->/g, " ")
    .replace(/<(script|style|header|footer)\b[\s\S]*?<\/\1>/gi, " ")
    .toLowerCase();
}
// the keywords to add for one page: each organisation the page names (in its words or in a link to its site)
function keywords(html) {
  const t = text(html);
  return NAMES.filter(n => n.spell.some(s => t.includes(s)) || n.domains.some(d => t.includes("//" + d) || t.includes("//www." + d)))
    .map(n => `${n.name} ${n.spell.join(" ")}`).join(" ");
}
module.exports = { NAMES, keywords };
