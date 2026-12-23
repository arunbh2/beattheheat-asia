// What the site shows while a page can be switched off. Each switch is a small file in data/site/ holding {"on": true}.
//   nav()            data/site/nav.json without the rows of a page that is off, so its hub, menu, footer, search entry
//                    and breadcrumb go with it
//   on(id)           is this page on? "what-is-changing" when no id is given
//   shows(url)       false only for an address that belongs to a page that is off
//   entries(list)    data/site/growth.json entries without the ones that announce a page that is off
//   building(url)    true for a page this build writes later (switched on again, it isn't on disk yet)
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
// env lets a check read the switched-off site without touching the file
const SWITCHES = [
  { id: "what-is-changing", env: "CS_WIC_OFF", urls: ["/what-is-changing/", "/print/what-i-want-to-understand/", "/print/what-i-want-to-understand-example/", "/print/what-is-changing-conversation-guide/"] },
  { id: "when-the-rains-fail", env: "CS_RAIN_OFF", urls: ["/when-the-rains-fail/", "/when-the-rains-fail/making-a-living/", "/when-the-rains-fail/maharashtra/", "/print/season-sheet/", "/print/livelihood-calendar/", "/print/livelihood-calendar-example/", "/print/livelihood-discussion/", "/print/place-enquiry/"] }
];
const get = id => { const s = SWITCHES.find(x => x.id === id); if (!s) throw new Error(`nav-data: no switch called "${id}"`); return s; };
const on = (id = "what-is-changing") => { const s = get(id); if (process.env[s.env]) return false; try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", id + ".json"), "utf8")).on === true; } catch (e) { return false; } };
const owner = u => SWITCHES.find(s => s.urls.includes(String(u).split("#")[0])), shows = u => { const s = owner(u); return !s || on(s.id); };
function nav() {
  const N = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "nav.json"), "utf8"));
  N.groups.forEach(g => { g.items = g.items.filter(r => shows(r[0])); });
  return N;
}
module.exports = Object.assign(nav, { on, shows, SWITCHES, URLS: get("what-is-changing").urls, urls: id => get(id).urls, entries: l => l.filter(e => !(e.action && !shows(e.action[1]))), building: u => !!owner(u) && shows(u) });
