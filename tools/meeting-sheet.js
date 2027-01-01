// "One page for a meeting" on /plan/: a reader names a place and a setting and gets a sheet to print or copy. The words, the
// measures (tools/solution-starters.js) and what is on file for each city (data/core/CITY_PROFILES.json) are written at build time to
// plan/meeting-sheet.json, which the page fetches only when a reader asks for a sheet. plan/meeting-sheet.js draws it; nothing typed
// leaves the browser. The card itself sits in plan/index.html between <!--ms--> and <!--/ms-->.
// tools/check-starters.js guards the file, the card and the sentences that are cut from a city profile.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const S = require("./solution-starters.js");
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const W = {
  h: "Meeting soon? Get one page",
  lede: "Name a place and a setting. You get a sheet to print or copy: what is on file for the place, a few measures with their evidence, cost and limits, blank rows for who leads and by when, and a 60-minute agenda. Its sources go on the back.",
  place: "Place", choose: "Choose a place", other: "Another place", setting: "Who or what to protect", go: "Make my page", name: "Name of the place",
  priv: "Made in this browser. Nothing you type is sent.",
  nojs: "The same measures, by setting, are in the solutions library",
  title: "Protecting people from heat", draft: "Draft for discussion",
  file: "What is on file for", none: "Nothing is on file here for this place yet. Bring what people in the room know: the hottest months, who is most exposed, and what already exists.",
  heat: "Kind of heat", plan: "Heat action plan", cycle: "One way heat does harm here",
  measures: "Measures to discuss", mNote: "Different kinds of measure, not a ranking. Check each one locally.",
  cols: ["Measure", "Found", "Cost", "Does not show", "Ask in the room"],
  decide: "Decide in the room", rows: ["First measure to try, and where", "Who leads it", "Who pays to start it, and who pays to keep it running", "Who speaks for the people at risk", "What is done by this date", "How we will know it helped"],
  ill: "Agree before someone falls ill", illP: "Heat illness can become an emergency. Write these down in the meeting, with a health worker in the room.",
  illRows: ["Nearest place that treats heat illness, and its opening hours", "Emergency number used here", "Who stays with the person, and how they get there", "Who tells the health office afterwards"],
  agenda: "A 60-minute agenda",
  steps: [["10 min", "What heat does here. Ask the people most exposed to speak first."], ["20 min", "Go through the measures. Cross out what does not fit, and say why."], ["20 min", "Fill in the decision rows. Leave a row blank if nobody can answer yet."], ["10 min", "Name the three next steps, the people and the next meeting."]],
  limits: "What this page does not know",
  limit: "Local prices, permissions, existing schemes and how many people are at risk. Findings come from the places named and may not carry over. It starts a conversation; it is not a plan, and not medical or legal advice.",
  src: "Sources", checked: "Measures last checked", print: "Print or save PDF", copy: "Copy the text", more: "Carry this place into the full plan", warn: "For today’s warning, use the official weather service",
  wait: "Making the page…", err: "The page could not be made just now. Check the connection and press the button again.", copied: "Copied.", nocopy: "Could not copy. Use “Print or save PDF” instead."
};
// the opening sentences of a city's own text, whole sentences only, up to about 330 characters
function lead(t) { const p = String(t).split(/(?<=[.])\s+(?=[A-Z“])/); let o = p.shift(); while (p.length && (o + " " + p[0]).length <= 330) o += " " + p.shift(); return { t: o, cut: p.length > 0 }; }
function data() {
  const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, "data/core", f), "utf8")), live = J("LIVE_CITIES.json"), loops = Object.fromEntries(J("LOOPS.json").map(l => [l.id, l.name]));
  const cities = J("CITY_PROFILES.json").map(p => {
    const c = live.find(x => x.id === p.id), l = (p.loops || []).find(x => x.src && x.src.url), h = lead(p.hap.text);
    return { id: p.id, name: c.name, country: c.country, heat: p.heat, plan: h.t, cut: h.cut, src: p.hap.sources.map(s => ({ label: s.label, url: s.url })),
      loop: l ? { name: loops[l.id], why: l.why, src: { label: l.src.label, url: l.src.url } } : null, warn: c.warn || null };
  }).sort((a, b) => a.name.localeCompare(b.name));
  return { format: "common-shade-meeting-sheet", site: require("./site-origin.js").SITE, words: W,
    cities, sets: S.sets().map(s => ({ id: s.id, label: s.label, m: s.measures.map(m => ({ s: m.short, k: m.kind, f: m.found, c: m.cost, l: m.limit, a: m.ask, src: m.src, y: m.year, u: m.url, d: m.checked })) })) };
}
const card = (d, V) => `<section class="ms" id="one-page" aria-labelledby="ms-h"><h2 class="ms__h" id="ms-h">${e(W.h)}</h2><p class="ms__p">${e(W.lede)}</p>
<form class="ms__f" id="ms-f" hidden><label><span>${e(W.place)}</span><select id="ms-city" name="city" required><option value="">${e(W.choose)}</option>${d.cities.map(c => `<option value="${e(c.id)}">${e(c.name)}, ${e(c.country)}</option>`).join("").replace(/, Singapore</, "<")}<option value="other">${e(W.other)}</option></select></label>
<label id="ms-other" hidden><span>${e(W.name)}</span><input id="ms-name" type="text" maxlength="80" autocomplete="off"></label>
<label><span>${e(W.setting)}</span><select id="ms-set" name="set">${d.sets.map(s => `<option value="${e(s.id)}">${e(s.label)}</option>`).join("")}</select></label>
<button type="submit" class="btn btn--cta">${e(W.go)}</button><p class="ms__s" id="ms-st" role="status">${e(W.priv)}</p></form>
<p class="ms__nojs" id="ms-nojs">${e(W.nojs)}: <a href="/solutions/#start">${e(S.W.heading.toLowerCase())}</a>.</p>
<div class="ms__out" id="ms-out" tabindex="-1" role="region" aria-label="${e(W.h)}" hidden></div></section><script src="/plan/meeting-sheet.js?v=${V}" defer></script>`;
function run(V) {
  const d = data(), out = path.join(ROOT, "plan/meeting-sheet.json"), txt = JSON.stringify(d) + "\n";
  if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== txt) fs.writeFileSync(out, txt);
  const f = path.join(ROOT, "plan/index.html"), h = fs.readFileSync(f, "utf8"), re = /<!--ms-->[\s\S]*?<!--\/ms-->/;
  if (!re.test(h)) throw new Error("plan/index.html: no <!--ms--> ... <!--/ms--> markers for the one-page sheet (tools/meeting-sheet.js)");
  const o = h.replace(re, () => `<!--ms-->${card(d, V)}<!--/ms-->`);
  if (o !== h) fs.writeFileSync(f, o);
}
const md = site => `## ${W.h}\n\n${site}/plan/#one-page: ${W.lede} ${W.limit}`;
module.exports = { W, lead, data, run, md };
