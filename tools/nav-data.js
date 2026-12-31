// What the site shows while a page can be switched off. Each switch is a small file in data/site/ holding {"on": true}.
//   nav()            data/site/nav.json without the rows of a page that is off, so its hub, menu, footer, search entry
//                    and breadcrumb go with it
//   on(id)           is this page on? "what-is-changing" when no id is given
//   shows(url)       false only for an address that belongs to a page that is off
//   entries(list)    data/site/growth.json entries without the ones that announce a page that is off
//   building(url)    true for a page this build writes later (switched on again, it isn't on disk yet)
//   sweep()          takes the pages of a switched-off page away before anything counts or lists them (first step of the build)
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
// env lets a check read the switched-off site without touching the file
const SWITCHES = [
  { id: "what-is-changing", env: "CS_WIC_OFF", urls: ["/what-is-changing/", "/print/what-i-want-to-understand/", "/print/what-i-want-to-understand-example/", "/print/what-is-changing-conversation-guide/"] },
  { id: "when-the-rains-fail", env: "CS_RAIN_OFF", urls: ["/when-the-rains-fail/", "/when-the-rains-fail/making-a-living/", "/when-the-rains-fail/maharashtra/", "/print/season-sheet/", "/print/livelihood-calendar/", "/print/livelihood-calendar-example/", "/print/livelihood-discussion/", "/print/place-enquiry/"] },
  { id: "will-it-work-here", env: "CS_WORK_OFF", urls: ["/plan/will-it-work-here/", "/print/will-it-work-here/", "/print/community-inclusion-review/"] },
  { id: "money-in-time", env: "CS_MONEY_OFF", urls: ["/when-the-rains-fail/money-in-time/", "/when-the-rains-fail/who-can-act/", "/print/money-by-the-month/", "/print/who-can-act-meeting/", "/print/funding-register/", "/print/funding-note/"] },
  { id: "cluster-plan", env: "CS_CLUSTER_OFF", urls: ["/when-the-rains-fail/cluster-plan/", "/when-the-rains-fail/recovery/", "/print/cluster-meeting-guide/", "/print/cluster-who-does-what/", "/print/cluster-costs-and-money/", "/print/who-is-going-without/", "/print/before-the-project-leaves/"] }
];
const get = id => { const s = SWITCHES.find(x => x.id === id); if (!s) throw new Error(`nav-data: no switch called "${id}"`); return s; };
const on = (id = "what-is-changing") => { const s = get(id); if (process.env[s.env]) return false; try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", id + ".json"), "utf8")).on === true; } catch (e) { return false; } };
const owner = u => SWITCHES.find(s => s.urls.includes(String(u).split("#")[0])), shows = u => { const s = owner(u); return !s || on(s.id); };
function nav() {
  const N = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "nav.json"), "utf8"));
  N.groups.forEach(g => { g.items = g.items.filter(r => shows(r[0])); });
  return N;
}
const sweep = () => SWITCHES.filter(s => !on(s.id)).forEach(s => s.urls.slice().reverse().forEach(u => { const d = path.join(ROOT, u);
  ["index.html", "index.md"].forEach(f => fs.rmSync(path.join(d, f), { force: true })); if (fs.existsSync(d) && !fs.readdirSync(d).length) fs.rmdirSync(d); }));
module.exports = Object.assign(nav, { on, shows, sweep, SWITCHES, URLS: get("what-is-changing").urls, urls: id => get(id).urls, entries: l => l.filter(e => !(e.action && !shows(e.action[1]))), building: u => !!owner(u) && shows(u) });
