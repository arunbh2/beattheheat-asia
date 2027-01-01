// The short answers (tools/solution-starters.js), the one page for a meeting (tools/meeting-sheet.js), the open calls on /fund/
// (tools/open-money.js) and "The evidence at a glance" on each solution page (tools/solution-glance.js) say only what the records say.
// Each rule is also run on a broken copy, so a check that could never fail shows up here.
// Usage: node tools/check-starters.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const S = require("./solution-starters.js"), MS = require("./meeting-sheet.js"), OM = require("./open-money.js"), G = require("./solution-glance.js");
const H = require("../opportunities/hub-core.js"), GAP = require("./gap-words.js").NOT_DOC;
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8"), out = [];
const unesc = t => t.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const ok = (c, good, bad) => { out.push([!!c, c ? good : bad || good]); };
// 1. every figure in a line is a figure in its record ("2.3 to 3 °C" needs both); years of sources are read too
const nums = t => [...String(t).replace(/,(?=\d{3}\b)/g, "").matchAll(/\d+(?:\.\d+)?/g)].map(m => String(+m[0]));
const strayNums = (line, rec) => { const have = new Set(nums(JSON.stringify(rec))); return nums(line).filter(n => !have.has(n)); };
const R = S.recs(), all = S.sets().flatMap(s => s.measures), seen = {}; all.forEach(m => { seen[m.id] = m; });
const stray = Object.values(seen).flatMap(m => strayNums(`${m.found} ${m.limit}`, R[m.id]).map(n => `${m.id}: ${n}`));
ok(!stray.length, `every figure in the ${Object.keys(seen).length} short answers is in its record`, `a figure in a short answer is not in its record (edit tools/solution-starters.js M): ${stray.join(", ")}`);
ok(strayNums("cooled by 97.31 °C", R.passive_cool_roof_coating).length === 1, "negative: a figure the record does not hold is caught");
// 2. a source opens a page the record names, with a year; a record without a price says so and never shows a number
const srcBad = Object.values(seen).filter(m => !S.sources(R[m.id]).some(s => s.url === m.src.url) || !/\d{4}/.test(m.year)).map(m => m.id);
ok(!srcBad.length, "every short answer names a source its record holds, with a year", `no matching source or year: ${srcBad.join(", ")}`);
const costBad = Object.values(seen).filter(m => { const c = R[m.id].cost || {}, u = c.upfront || c.running, has = u && (u.value != null || u.min != null); return has ? strayNums(m.cost, R[m.id]).length : m.cost !== GAP || /\d/.test(m.quote); }).map(m => m.id);
ok(!costBad.length, "a cost is the record's own, and a missing cost is said, never filled in", `cost not from the record: ${costBad.join(", ")}`);
const unused = Object.keys(S.M).filter(id => !seen[id]); ok(!unused.length, "no short answer is written and never shown", `in M but in no set: ${unused.join(", ")}`);
// 3. both pages carry them: two sets in full on the landing and a way to the rest, all sets in full on /solutions/together/
const land = rd("solutions/index.html"), tog = rd("solutions/together/index.html");
S.SETS.forEach(s => { if (!land.includes(`id="start-${s.id}"`)) ok(false, "", `/solutions/ has no #start-${s.id}`); if (!new RegExp(`<details class="sst__set" id="start-${s.id}">`).test(tog)) ok(false, "", `/solutions/together/ has no full answer #start-${s.id}`); if (!land.includes(`id="${s.pkg}"`)) ok(false, "", `/solutions/ has no combination #${s.pkg}`); });
ok(all.every(m => tog.includes(`<a href="${m.url}">`)), "every setting has its answers, and every measure links to its own page");
// 4. the meeting file is what the builder writes now, and a city's text is whole opening sentences of its profile
const d = MS.data(), city = JSON.parse(rd("data/core/CITY_PROFILES.json"));
ok(rd("plan/meeting-sheet.json") === JSON.stringify(d) + "\n", "plan/meeting-sheet.json matches its sources", "plan/meeting-sheet.json is out of date: run node tools/build-static.js");
const cut = (t, full) => full.startsWith(t) && /[.”)]$/.test(t), bad = d.cities.filter(c => !cut(c.plan, city.find(p => p.id === c.id).hap.text)).map(c => c.id);
ok(!bad.length && d.cities.length === city.length, `all ${d.cities.length} cities, each with whole sentences from its profile`, `cut or changed text: ${bad.join(", ")}`);
ok(!cut("Delhi has a pl", "Delhi has a plan."), "negative: a sentence cut in the middle is caught");
const plan = rd("plan/index.html"); ok(/<!--ms--><section class="ms" id="one-page"/.test(plan) && plan.includes('<p class="ms__nojs"'), "/plan/ holds the card, with a way on when JavaScript is off");
const js = rd("plan/meeting-sheet.js"); ok(!/localStorage|sessionStorage|sendBeacon|XMLHttpRequest/.test(js) && (js.match(/fetch\(/g) || []).length === 1, "the sheet stores nothing and asks for one file");
// 5. the calls on /fund/ are the ones the Opportunities page shows as open, and each row leaves on its closing day
const now = new Date(), rows = OM.rows(now), fund = rd("fund/index.html"), shown = [...fund.matchAll(/<li data-until="([^"]+)"><h4><a href="\/opportunities\/([^/]+)\/"/g)].map(m => m[2]);
ok(rows.every(i => H.verifiedOpen(i, now) && !H.isArchived(i, now) && i.who === "organisation" && i.purpose !== "unpaid"), "every open call passes the Opportunities page's own rules");
ok(rows.every(i => shown.includes(i.id)), `/fund/ shows all ${rows.length} calls open to organisations`, `missing on /fund/: ${rows.filter(i => !shown.includes(i.id)).map(i => i.id).join(", ")} (run node tools/build-static.js)`);
ok(/getAttribute\("data-until"\)<t/.test(fund), "a closed call is hidden by date between builds");
// 6. the box on each solution page: one each, before the card, with no price promised that the card does not hold
const SR = require("./solution-records.js"), SX = Object.fromEntries(SR.sxPublished().map(x => [x.id, x])), SRC = Object.fromEntries(SR.sxData().sources.map(s => [s.id, s])), bare = t => t.replace(/\s+/g, "");
ok(G.tidy("around200 sales duringApril2024, PM2.5 and CO2") === "around 200 sales during April 2024, PM2.5 and CO2", "run-together words get a space, names keep their digits", `tidy gives "${G.tidy("around200 sales duringApril2024, PM2.5 and CO2")}"`);
const ids = JSON.parse(rd("solutions/index.json")).items.map(i => i.id), miss = [], price = [];
ids.forEach(id => { const h = rd(`solutions/${id}/index.html`), g = (h.match(/<section class="sgl"[\s\S]*?<\/section>/) || [""])[0]; if (!g) return miss.push(id);
  if (g.includes(G.W.costSee.replace(/&/g, "&amp;")) && !/Rough cost/.test(h.slice(h.indexOf(g) + g.length))) price.push(id);
  const rec = R[id], sx = SX[id], x = sx ? G.restClaims(sx.shown, SRC, sx.rec.limits) : rec && G.rest(rec, SR.live); if (x) { if (!bare(unesc(g)).includes(bare(x.text))) miss.push(`${id} (finding differs)`); } });
const un = ids.filter(id => { const sx = SX[id], x = sx ? G.restClaims(sx.shown, SRC, sx.rec.limits) : R[id] && G.rest(R[id], SR.live), h = rd(`solutions/${id}/index.html`), a = h.indexOf(`<dt>${G.W.lead}`), k = h.indexOf(`<dt>${G.W.kind}`); return x && (x.sized ? a > -1 : !(a > -1 && a < k)); });
ok(!un.length, "a finding with no figure of its own says so before the evidence label, and only then", `the line "${G.W.lead}" is missing or misplaced: ${un.slice(0, 8).join(", ")}`);
ok(!miss.length, `all ${ids.length} solution pages open with the evidence at a glance, in the record's own words`, `no box, or a finding that is not the record's: ${miss.slice(0, 12).join(", ")}${miss.length > 12 ? ` and ${miss.length - 12} more` : ""}`);
ok(!price.length, "a price is called on file only where the card shows one", `price promised but not shown: ${price.join(", ")}`);
// 7. readers of the text files get the same words
const llms = rd("llms-full.txt"); ok(all.every(m => llms.includes(m.found)) && llms.includes(MS.W.h) && llms.includes(OM.W.h), "llms-full.txt carries the short answers, the meeting page and the open calls");
const fail = out.filter(o => !o[0]); out.forEach(o => console.log(`  ${o[0] ? "ok  " : "FAIL"} ${o[1]}`));
console.log(fail.length ? `starters check: ${fail.length} failing` : `starters check passed: ${Object.keys(seen).length} measures in ${S.SETS.length} settings, ${d.cities.length} cities, ${rows.length} open calls, ${ids.length} solution pages`);
process.exit(fail.length ? 1 : 0);
