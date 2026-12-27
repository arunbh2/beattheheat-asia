// Common Shade: checks My Common Shade (/my/) without a browser. Run: node tools/check-my.js
// - the shared plan classifier (plan-state.js): every case the header and /my/ rely on;
// - the rules in my/core.js: ids and addresses, the lenient store, civil dates and the seven-day groups, comparison that
//   ignores layout, growth entries matched only by exact typed links, money never shown for an unpaid listing, the
//   primary action's order, the private weekly note, and an export of references only;
// - negative controls: each rule is also run against a deliberately broken version and must fail it, so a check that
//   passes is a check that can fail (a false notice from a layout edit, an unpaid item shown as money, a private marker
//   in an export, a follow-up's words in the default weekly note);
// - the projection and the pages: every saved kind resolves to an anchor that exists, the projection is what the builder
//   writes, /save.js is core.js plus save-ui.js, and the entry points (Start here, drawer, footer, homepage, search) exist.
// The browser journeys, including "reading never writes the plan", are in tools/check-my-ui.js.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const PS = require("../plan-state.js");
const M = require("../my/core.js");
const H = require("../opportunities/hub-core.js");
const R = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);

// ---- 1. the plan classifier ----
const P = o => JSON.stringify(Object.assign({ place: "", group: "", levers: [], rows: {}, review: "", finance: {}, fundingReviews: [] }, o));
const cases = [
  [null, "none", ""], ["", "none", ""], ["null", "none", ""], [P({}), "empty", ""],
  [P({ place: "Akola" }), "work", "place"], [P({ levers: ["coolroofs"] }), "work", "actions"],
  [P({ fundingReviews: [{ id: "fr-1", reviewOn: "2026-12-20", decision: "Ask the district office" }] }), "work", "finance"],
  [P({ finance: { needs: { n1: { route: "csr" } } } }), "work", "finance"], [P({ review: "Monthly" }), "work", "fields"],
  [P({ place: "Akola", levers: ["coolroofs"], fundingReviews: [{ id: "fr-1" }] }), "work", "actions"],
  ["{not json", "malformed", ""], [JSON.stringify({ place: "x" }), "malformed", ""], [JSON.stringify({ levers: [], version: 9 }), "unsupported", ""]];
cases.forEach(([t, st, k]) => { const r = PS.read(t); ok(r.state === st && (r.kind || "") === k, `plan-state: ${String(t).slice(0, 60)} read as ${r.state}/${r.kind}, expected ${st}/${k}`); });
eq(PS.read(P({ fundingReviews: [{ id: "b", reviewOn: "2026-12-30" }, { id: "a", reviewOn: "2026-12-16" }, { id: "c", reviewOn: "2026-02-30" }] })).due.map(d => d.id), ["a", "b"], "plan-state: due follow-ups sorted, impossible dates left out");
ok(!/localStorage\.setItem|removeItem/.test(R("plan-state.js")), "plan-state.js never writes storage");
ok(/CS_PLAN_STATE\.work\(plan\)/.test(R("script.js")), "script.js hasWork reads the shared classifier");
for (const f of ["plan/index.html", "story/index.html", "my/index.html"]) { const h = R(f), i = h.indexOf("/plan-state.js?v="); ok(i > -1 && i < Math.max(h.indexOf("/script.js?v="), h.indexOf("/my/my.js?v=")), `${f} loads plan-state.js before the script that reads it`); }
ok(/function needPS\(/.test(require("./site-nav.js").JS || "") || /function needPS\(/.test(R("tools/site-nav.js")), "the header loads plan-state.js only when a continuation needs it");

// ---- 2. core rules ----
ok(M.validId("city", "akola") && !M.validId("city", "../x") && !M.validId("nope", "a") && M.validId("search", "?view=open&country=IN") && !M.validId("search", "?q=<x>"), "validId accepts ids and searches and refuses the rest");
eq(["city:akola", "solution:a", "cycle:clinic", "org:ghhin", "programme:prog-af-lla", "opportunity:opp-x", "signal:sig-x"].map(k => M.path(...k.split(":"))),
  ["/cities/akola/", "/solutions/a/", "/evidence-map/#ev-clinic", "/heat-network/#org-ghhin", "/heat-economy/money/#fund-prog-af-lla", "/opportunities/opp-x/", "/signals/#sig-x"], "addresses of each kind");
{ const r = M.readStore(JSON.stringify({ version: 1, refs: [{ type: "city", id: "akola" }, { type: "city", id: "akola" }, { type: "bad", id: "x" }, { type: "opportunity", id: "o" }], reviewed: { "city:akola": { schema: 1, asOf: "2026-12-01", fields: { name: "Akola" } }, "x:y": { schema: 2 } } }));
  ok(r.state === "repaired" && r.store.refs.length === 1 && Object.keys(r.store.reviewed).length === 1, "readStore keeps the good parts and drops duplicates, unknown kinds and listings (which have their own store)");
  eq(M.readStore("{bad").state, "malformed", "readStore: broken text"); eq(M.readStore(JSON.stringify({ version: 2 })).state, "unsupported", "readStore: newer version"); }
ok(M.civil("2028-02-29") && !M.civil("2026-02-29") && !M.civil("2026-13-01") && !M.civil("2026-1-01"), "civil dates and leap years");
eq(["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-20", "2026-12-21"].map(d => M.group(d, "2026-12-14")), ["overdue", "today", "week", "week", null], "seven-day groups");
eq(M.group("2027-01-02", "2026-12-31"), "week", "groups across the year end");
eq(M.days("2026-03-07", "2026-03-09"), 2, "calendar days across a daylight-saving change elsewhere");
eq(M.plus("2026-12-28", 6), "2027-01-03", "plus six days");
// a layout edit (keys reordered, spacing changed) is never a change; a changed value is
const base = { evidence: M.hash({ a: "One study  found", b: [1, 2] }) }, relaid = { evidence: M.hash({ b: [1, 2], a: "One study found" }) }, changed = { evidence: M.hash({ a: "Two studies found", b: [1, 2] }) };
const layoutRule = diff => diff(base, relaid).length === 0 && diff(base, changed).length === 1;
ok(layoutRule(M.diff), "diff: a layout edit is no change, a changed value is one");
ok(!layoutRule((a, b) => (JSON.stringify(a) !== JSON.stringify({ evidence: M.fnv(JSON.stringify({ b: [1, 2], a: "One study found" })) }) ? ["evidence"] : [])), "negative control: a comparison of raw text is caught raising a false notice");
ok(M.diff({ name: "A" }, { name: "A", hap: "x" }).length === 0, "a field added later is never a change");
eq(M.labelFor("opportunity", "deadline"), "Terms changed", "label: listing field"); eq(M.labelFor("cycle", "studies"), "Evidence updated", "label: evidence");
// growth entries: exact typed links only
eq(M.entryTargets({ kind: "evidence", links: [{ to: "loop:clinic" }, { to: "lever:coolroofs" }], pages: [["/cities/akola/#water-pulse"], ["/cities/akola/who-is-doing-what/"], ["/evidence-map/#ev-clinic"], ["/heat-network/#org-ghhin"], ["/opportunities/"], ["/for-ai/"]] }),
  ["cycle:clinic", "city:akola", "org:ghhin"], "entry targets: exact pages and loop links only");
eq(M.entryTargets({ kind: "experience", pages: [["/cities/akola/"]] }), [], "entry targets: experience entries never match");
// money: an unpaid listing never shows an amount
const unpaid = { kind: "opportunity", id: "x", title: "Volunteer reviewers", instrument: "none", type: "call", amount: { value: 5000, currency: "USD", basis: "award" }, deadline: { date: "2026-12-18" }, deadlines: [], check: { checked: "2026-12-10", ok: true, confirmed: true } };
const moneyRule = facts => { const f = facts(unpaid, H, "2026-12-14"); return f.money === null && f.unpaid && !/5000|5,000|USD/.test(JSON.stringify([f.money, f.pay])); };
ok(moneyRule(M.listingFacts), "an unpaid listing is never shown as money");
ok(!moneyRule((it) => ({ money: "USD 5,000", pay: "USD 5,000", unpaid: false })), "negative control: a row that shows the amount of an unpaid listing is caught");
eq([M.deadlineState(unpaid, "2026-12-14"), M.deadlineState(unpaid, "2026-12-19"), M.deadlineState(unpaid, "2026-11-01")], ["soon", "passed", ""], "deadline states");
// the primary action's order
const m0 = { followups: [{ group: "week" }], listings: [], plan: { state: "none" }, path: null, review: false, recent: null };
eq(M.primary(m0).kind, "first", "primary: nothing due is first use");
eq(M.primary(Object.assign({}, m0, { recent: { title: "Akola", href: "/cities/akola/" } })).kind, "recent", "primary: the most recent save");
eq(M.primary(Object.assign({}, m0, { review: true, recent: { title: "A" } })).kind, "review", "primary: a change before the most recent save");
eq(M.primary(Object.assign({}, m0, { path: { label: "City official", href: "/x/" }, review: true })).kind, "path", "primary: the chosen path");
eq(M.primary(Object.assign({}, m0, { plan: { state: "work", kind: "finance" }, path: { label: "x" } })).href, "/plan/#plan-fin", "primary: a finance-only plan continues the funding review");
eq(M.primary(Object.assign({}, m0, { plan: { state: "work", kind: "actions" }, listings: [{ title: "T", href: "/opportunities/x/", boundary: "Deadline today: T" }] })).kind, "listing", "primary: a near deadline before the plan");
eq(M.primary(Object.assign({}, m0, { followups: [{ group: "overdue" }], listings: [{ boundary: "x" }] })).kind, "followup", "primary: an overdue follow-up first");
// the weekly note is private by default
const SECRET = "Ask the finance secretary about the reserve line";
const week = { from: "2026-12-14", to: "2026-12-20", items: [{ group: "today", date: "2026-12-14", private: true, plain: "A funding follow-up from your plan", text: "Funding follow-up: " + SECRET, href: ORIGIN.SITE + "/plan/#plan-fin" }], changes: 1, unchecked: 0 };
const weekRule = fn => !fn(week, false).includes(SECRET) && fn(week, true).includes(SECRET);
ok(weekRule(M.weekText), "the weekly note leaves a follow-up's words out unless the reader ticks the option");
ok(!weekRule((w, d) => w.items.map(i => i.text).join("\n")), "negative control: a note that always prints the follow-up's words is caught");
ok(/Nothing was sent anywhere/.test(M.weekText(week, false)), "the weekly note says it was prepared in the browser");
// export: references only
const store = { version: 1, refs: [{ type: "city", id: "akola" }], reviewed: { "city:akola": { schema: 1, asOf: "2026-12-01", fields: { name: SECRET } } }, preferences: { compare: true } };
const exportRule = env => { const t = JSON.stringify(env(store.refs.concat([{ type: "search", id: "?q=roof" }, { type: "city", id: "akola" }]), "2026-12-14")); const j = JSON.parse(t);
  return j.format === "common-shade-saves" && j.version === 1 && j.refs.length === 2 && !t.includes(SECRET) && !/reviewed|preferences|asOf|fields/.test(t) && j.refs.every(r => Object.keys(r).join() === "type,id"); };
ok(exportRule(M.envelope), "export: typed references only, no duplicates, nothing private");
ok(!exportRule((refs) => Object.assign({ format: "common-shade-saves", version: 1, refs }, store)), "negative control: an export carrying the change history is caught");
{ const p = M.parseImport(JSON.stringify({ format: "common-shade-saves", version: 1, refs: [{ type: "city", id: "akola" }, { type: "org", id: "ghhin" }, { type: "city", id: "x y" }] }), [{ type: "city", id: "akola" }]);
  ok(p.ok && p.add.length === 1 && p.dup === 1 && p.bad === 1, "import: new, already saved and unrecognised are counted apart");
  const again = M.parseImport(JSON.stringify(M.envelope([{ type: "org", id: "ghhin" }], "2026-12-14")), [{ type: "city", id: "akola" }, { type: "org", id: "ghhin" }]);
  ok(again.ok && again.add.length === 0 && again.dup === 1, "import: a second import adds nothing");
  ok(!M.parseImport("{}", []).ok && !M.parseImport("no", []).ok && !M.parseImport(JSON.stringify({ format: "common-shade-saves", version: 2, refs: [] }), []).ok, "import: wrong format, broken text and a newer version are refused"); }

// ---- 3. projection, pages and entry points ----
const proj = JSON.parse(R("my/projection.json"));
eq(JSON.stringify(proj), JSON.stringify(require("./build-my.js").projection()), "my/projection.json is what the builder writes (rebuild)");
const has = (file, re) => re.test(R(file));
Object.keys(proj.cities).forEach(id => ok(fs.existsSync(path.join(ROOT, "cities", id, "index.html")), `city ${id} has a page`));
const sol = R("solutions/index.html") + require("./solution-pages.js").cardsHtml(), net = R("heat-network/index.html"), evm = R("evidence-map/index.html"), money = R("heat-economy/money/index.html");
Object.keys(proj.solutions).forEach(id => ok(sol.includes(`id="${id}"`), `solution ${id} has a card on /solutions/`));
Object.keys(proj.orgs).forEach(id => ok(net.includes(`id="org-${id}"`), `organisation ${id} has a row on /heat-network/`));
Object.keys(proj.cycles).forEach(id => ok(evm.includes(`id="ev-${id}"`), `cycle ${id} has a section on /evidence-map/`));
Object.keys(proj.programmes).forEach(id => ok(money.includes(`id="fund-${id}"`), `programme ${id} has a row on /heat-economy/money/`));
const known = { city: proj.cities, solution: proj.solutions, org: proj.orgs, cycle: proj.cycles, programme: proj.programmes };
const opps = new Set(JSON.parse(R("opportunities/opportunities.json")).items.map(i => i.id)), sigs = new Set(JSON.parse(R("signals/records.json")).records.map(r => r.id));
proj.entries.forEach(e => e.t.forEach(k => { const [t, id] = [k.slice(0, k.indexOf(":")), k.slice(k.indexOf(":") + 1)];
  ok(known[t] ? !!known[t][id] : t === "opportunity" ? opps.has(id) : t === "signal" ? sigs.has(id) : false, `growth entry ${e.id} points to ${k}, which is not a published item`); }));
ok(!/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(JSON.stringify(proj)), "the projection holds no email address");
eq(R("save.js"), "/* Generated by tools/build-my.js from my/core.js and my/save-ui.js; edit those. */\n" + R("my/core.js") + "\n" + R("my/save-ui.js"), "/save.js is core.js plus save-ui.js (rebuild)");
const page = R("my/index.html");
ok((page.match(/<h1\b/g) || []).length === 1 && /<h1[^>]*>My Common Shade<\/h1>/.test(page), "/my/: one h1, My Common Shade");
ok(page.includes("Keep the places, evidence and decisions you want to come back to.") && page.includes("Saved in this browser on this device. Anyone using this browser profile may be able to see it."), "/my/: the opening and the privacy line");
ok(["Find a city", "Open the Solutions Library", "Find a call or tender", "Open or start a plan"].every(t => page.includes(t)), "/my/: the three routes and the plan link");
ok(/data-cs-template="tool" data-cs-variant="workspace"/.test(page) && /class="skip-link"/.test(page) && /<noscript>/.test(page), "/my/: tool template, skip link, a no-script line");
ok(!/class="cs-sh\b|class="cs-sh /.test(page), "/my/: no share panel on a reader's own workspace");
["#work", "#changes", "#saved", "#week", "#manage", "#backup", "#transfer"].forEach(a => ok(page.includes(`id="${a.slice(1)}"`), `/my/ has ${a}`));
const NAVJS = require("./site-nav.js").JS;
ok(/csn-d__my/.test(NAVJS) && /Return to saved work/.test(NAVJS) && (NAVJS.match(/myLink\(\)/g) || []).length >= 3, "Start here: My Common Shade in the chooser and the path view");
ok(/csn__dend[\s\S]{0,400}href="\/my\/"\$\{here\("\/my\/"\)\}/.test(R("tools/site-nav.js")), "drawer: My Common Shade in the utility area");
ok(/Continue your funding review/.test(NAVJS) && /\/plan\/#plan-fin/.test(NAVJS), "continuation: a finance-only plan continues the funding review");
ok(has("index.html", /class="hp-my"><a href="\/my\/"/), "homepage: one quiet link to /my/");
ok(has("index.html", /href="\/my\/" data-goatcounter-click="home-my" data-hp-my/), "homepage: the identity row links to /my/ (Phase 5A)");
ok((R("index.html").match(/href="\/my\/"/g) || []).length <= 5, "homepage: the link is quiet (drawer, footer, Start here, the identity row and the one line)");
ok(has("solutions/index.html", /class="csf__extra"><a href="\/my\/">My Common Shade/), "footer: My Common Shade");
ok(JSON.parse(R("search-index.json")).some(r => r.u === "/my/" && /saved items/.test(r.k) && /saved searches/.test(r.k) && /my work/.test(r.k)), "search: my work, saved items, saved searches");
ok(/new RegExp\("\^\/\(solutions\(\/\[a-z0-9_\]\+\)\?\|heat-network\|evidence-map\|heat-economy\/money\|signals/.test(NAVJS), "the header loads /save.js on the pages with savable items");
ok(/My Common Shade/.test(R("privacy/index.html")), "/privacy/ describes My Common Shade");
ok(!/localStorage\.clear\(/.test(R("my/my.js") + R("my/save-ui.js")), "nothing clears all of storage");
ok(!/setItem\(\s*["']bth-plan-v1|set\(\s*["']bth-plan-v1/.test(R("my/my.js")), "my.js never writes the plan, except through a ticked removal");
ok(!/\bfetch\(\s*["']https?:/.test(R("my/my.js") + R("my/save-ui.js")), "/my/ asks no other service for anything");

if (fails.length) { console.error(`my check FAILED (${fails.length}):\n  - ` + fails.slice(0, 40).join("\n  - ")); process.exit(1); }
console.log(`my check passed: plan classifier (${cases.length} cases), core rules with four negative controls, projection (${Object.keys(proj.cities).length} cities, ${Object.keys(proj.solutions).length} solutions, ${Object.keys(proj.orgs).length} organisations, ${Object.keys(proj.cycles).length} cycles, ${Object.keys(proj.programmes).length} programmes, ${proj.entries.length} matched entries), page and entry points`);
