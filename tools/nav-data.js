// What the site shows while a page can be switched off. One switch so far: data/site/what-is-changing.json.
//   nav()            data/site/nav.json without the rows of a page that is off, so its hub, menu, footer, search entry
//                    and breadcrumb go with it
//   entries(list)    data/site/growth.json entries without the one that announces a page that is off
//   building(url)    true for a page this build writes later (switched on again, it isn't on disk yet)
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const URLS = ["/what-is-changing/", "/print/what-i-want-to-understand/", "/print/what-i-want-to-understand-example/", "/print/what-is-changing-conversation-guide/"];
// CS_WIC_OFF lets the check read the switched-off site without touching the file
const on = () => { if (process.env.CS_WIC_OFF) return false; try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "what-is-changing.json"), "utf8")).on === true; } catch (e) { return false; } };
function nav() {
  const N = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "nav.json"), "utf8"));
  if (!on()) N.groups.forEach(g => { g.items = g.items.filter(r => !URLS.includes(r[0])); });
  return N;
}
module.exports = Object.assign(nav, { on, URLS, entries: l => on() ? l : l.filter(e => !(e.action && URLS.includes(e.action[1]))), building: u => on() && URLS.includes(u) });
