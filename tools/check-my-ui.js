// Common Shade: My Common Shade in a browser (Playwright, pre-installed). Run: node tools/check-my-ui.js [--base URL]
// The seven journeys of the Phase 5 brief, on synthetic data only (no real person, nothing written anywhere but this test
// browser's own storage):
//   A first use: the opening, the privacy line and three routes; nothing is written to storage by looking
//   B saving: a city, a solution, an organisation, a cycle's evidence and a programme from their pages, each with
//     "View My Common Shade"; all listed on /my/, tracked from this check
//   C a source-backed change: an older baseline shows "Evidence updated" and "New on Common Shade" for the growth entry
//     that names the cycle; "Mark reviewed" clears it and it stays cleared; a re-laid-out projection raises nothing
//   D a finance-only plan: the header continues the funding review, /my/ leads with the due follow-up, and reading never
//     writes the plan (a negative control injects a write and the same assertion catches it); a plan deleted in another
//     tab updates /my/; a broken plan is offered as a download, untouched
//   E my week on a set clock: grouped by civil date, private by default, the option resets on the next visit, copy text
//     matches, print shows the note only
//   F manage: remove with Undo, reset change history, comparisons off, remove only the ticked kind
//   G transfer: the export holds references only; a fresh browser imports, previews and merges; a second import adds
//     nothing; a failed listings file shows "could not be checked" with Retry, never "nothing changed", and Retry recovers
"use strict";
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const http = require("http");
const ROOT = path.join(__dirname, "..");
const arg = process.argv.indexOf("--base");
const BASE = (arg > -1 ? process.argv[arg + 1] : "http://localhost:8765").replace(/\/$/, "");
const fails = [], done = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const text = async (pg, s) => ((await pg.textContent(s)) || "").replace(/\s+/g, " ").trim();
const SECRET = "Synthetic decision: ask the district office about the reserve line";

async function serving() { if (arg > -1) return true; return new Promise(r => http.get(BASE + "/", res => { res.resume(); r(true); }).on("error", () => r(false))); }

(async () => {
  if (!(await serving())) { console.error(`check-my-ui: nothing answers at ${BASE}; start the local server (python3 -m http.server 8765)`); process.exit(1); }
  const opps = await (await fetch(BASE + "/opportunities/opportunities.json")).json();
  // a listing with a dated deadline; the clock is set three days before it, so the test reads the same on any day
  const listing = opps.items.filter(i => i.deadline && /^\d{4}-\d{2}-\d{2}$/.test(i.deadline.date) && !i.withdrawn)[0];
  const d = new Date(listing.deadline.date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 3);
  const NOW = d.toISOString().slice(0, 10), plus = n => { const x = new Date(NOW + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const br = await chromium.launch();
  const fresh = async (vp = { width: 390, height: 844 }) => { const ctx = await br.newContext({ viewport: vp, acceptDownloads: true }); await ctx.addInitScript(n => { window.CS_MY_NOW = n; }, NOW); return ctx; };
  const errs = []; const watch = pg => pg.on("pageerror", e => errs.push(e.message));

  // ---- A ----
  { const ctx = await fresh(), pg = await ctx.newPage(); watch(pg);
    await pg.goto(BASE + "/my/"); await pg.waitForSelector("#saved:not([hidden])");
    ok(await pg.isVisible("[data-my-first]"), "A: the first-use block shows");
    ok((await text(pg, ".pg-hero")).includes("Saved in this browser on this device. Anyone using this browser profile may be able to see it."), "A: the privacy line");
    ok((await pg.$$(".my-routes a")).length === 3, "A: three routes");
    // the shared header keeps its own visit dates ("cs-visits", for the welcome-back line); /my/ itself writes nothing
    ok((await pg.evaluate(() => Object.keys(localStorage).filter(k => k !== "cs-visits"))).length === 0, "A: looking writes nothing to storage");
    ok(!(await pg.$("[data-cs-share]:not([hidden])")), "A: no share button on /my/");
    await ctx.close(); done.push("A"); }

  // ---- B ----
  const ctxB = await fresh(), pg = await ctxB.newPage(); watch(pg);
  const saveOn = async (url, sel) => { await pg.goto(BASE + url); await pg.waitForSelector(".my-save", { state: "attached", timeout: 10000 });
    return pg.evaluate(s => { const b = document.querySelector(s); const d = b.closest("details"); if (d) d.open = true; b.click(); const m = b.parentNode.querySelector(".my-save-msg"); return [b.getAttribute("data-my-type") + ":" + b.getAttribute("data-my-id"), m ? m.textContent : ""]; }, sel); };
  const saved = [await saveOn("/cities/akola/", ".dz-btns .my-save"), await saveOn("/solutions/active_bldc_ceiling_fan/", "details.sol .my-save"), await saveOn("/heat-network/", "li[id^='org-'] .my-save"),
    await saveOn("/evidence-map/", "details[id^='ev-'] .my-save"), await saveOn("/heat-economy/money/", "details[id^='fund-prog-'] .my-save")];
  saved.forEach(([k, m]) => ok(/View My Common Shade/.test(m), `B: ${k} saved with "View My Common Shade"`));
  const cycleKey = saved[3][0];
  await pg.evaluate(id => localStorage.setItem("cs-opp-saved", JSON.stringify([id])), listing.id);
  await pg.goto(BASE + "/my/"); await pg.waitForFunction(() => !/Checking/.test(document.querySelector("[data-my-changes]").textContent));
  const savedText = await text(pg, "[data-my-saved]");
  ok(["Cities", "Solutions", "Evidence on vicious cycles", "Organisations", "Funding programmes", "Opportunities and calls"].every(h => savedText.includes(h)), "B: every kind is listed under Saved");
  ok(/Tracking changes from this check/.test(await text(pg, "[data-my-changes]")), "B: tracked from this check");
  ok(await pg.evaluate(() => localStorage.getItem("bth-plan-v1")) === null, "B: no plan written");
  await pg.screenshot({ path: path.join(OUT(), "my-returning-390.png"), fullPage: true });
  done.push("B");

  // ---- C ----
  { const entries = (await (await fetch(BASE + "/my/projection.json")).json()).entries;
    const cid = cycleKey.split(":")[1];
    await pg.evaluate(([k]) => { const s = JSON.parse(localStorage.getItem("cs-my-v1")); s.reviewed[k].fields.studies = "older"; s.reviewed[k].entryIds = []; localStorage.setItem("cs-my-v1", JSON.stringify(s)); }, [cycleKey]);
    await pg.reload(); await pg.waitForFunction(() => !/Checking/.test(document.querySelector("[data-my-changes]").textContent));
    const ch = await text(pg, "[data-my-changes]");
    ok(/Evidence updated studies listed/.test(ch), "C: a changed field shows Evidence updated, naming the field");
    const named = entries.filter(e => e.t.includes(cycleKey));
    ok(!named.length || /New on Common Shade/.test(ch), `C: a growth entry that names ${cid} shows New on Common Shade`);
    await pg.screenshot({ path: path.join(OUT(), "my-change-390.png"), fullPage: true, clip: await pg.evaluate(() => { const r = document.querySelector("#changes").getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: 390, height: Math.min(700, r.height + 20) }; }) });
    await pg.click(`[data-my-reviewed="${cycleKey}"]`); await pg.waitForTimeout(300);
    ok(!(await pg.$(`[data-my-reviewed="${cycleKey}"]`)), "C: Mark reviewed clears the change");
    await pg.reload(); await pg.waitForFunction(() => !/Checking/.test(document.querySelector("[data-my-changes]").textContent));
    ok(!(await pg.$(`[data-my-reviewed="${cycleKey}"]`)), "C: and it stays cleared");
    // a projection laid out differently (spacing, key order) is no change
    const marks = () => pg.evaluate(() => [...document.querySelectorAll("[data-my-reviewed]")].map(b => b.getAttribute("data-my-reviewed")).sort().join(","));
    const before = await marks();
    const raw = await (await fetch(BASE + "/my/projection.json")).text(), j = JSON.parse(raw);
    const relaid = JSON.stringify(Object.fromEntries(Object.entries(j).reverse()), null, 2);
    await pg.route("**/my/projection.json", r => r.fulfill({ status: 200, contentType: "application/json", body: relaid }));
    await pg.reload(); await pg.waitForFunction(() => !/Checking/.test(document.querySelector("[data-my-changes]").textContent));
    ok((await marks()) === before, "C: a re-laid-out projection raises no notice");
    await pg.unroute("**/my/projection.json");
    done.push("C"); }

  // ---- D ----
  { const plan = JSON.stringify({ place: "", levers: [], finance: {}, fundingReviews: [{ id: "fr-synthetic-1", reviewOn: NOW, decision: SECRET, reference: { kind: "programme", id: "x" } }] });
    await pg.evaluate(p => localStorage.setItem("bth-plan-v1", p), plan);
    const noWrite = async (page, label) => { for (const u of ["/my/", "/", "/plan/national/", "/solutions/", "/solutions/active_bldc_ceiling_fan/"]) { await page.goto(BASE + u); await page.waitForTimeout(700); }
      return (await page.evaluate(() => localStorage.getItem("bth-plan-v1"))) === plan; };
    ok(await noWrite(pg), "D: reading /my/ and other pages never writes the plan");
    { const c2 = await fresh(), p2 = await c2.newPage(); await c2.addInitScript(() => { addEventListener("DOMContentLoaded", () => { const t = localStorage.getItem("bth-plan-v1"); if (t) localStorage.setItem("bth-plan-v1", t.replace("}", ',"touched":1}')); }); });
      await p2.goto(BASE + "/my/"); await p2.evaluate(p => localStorage.setItem("bth-plan-v1", p), plan);
      ok(!(await noWrite(p2)), "D: negative control: a page that writes the plan on load is caught"); await c2.close(); }
    await pg.goto(BASE + "/my/"); await pg.waitForSelector("[data-my-next]:not([hidden])");
    ok(/A funding follow-up is due today/.test(await text(pg, "[data-my-next]")), "D: the due follow-up leads");
    await pg.click(".csn__burger"); await pg.waitForSelector('[data-csn-cont="drawer"]:not([hidden]) a', { timeout: 5000 }).catch(() => {});
    const cont = await pg.evaluate(() => { const c = document.querySelector('[data-csn-cont="drawer"]'); const a = c && !c.hidden && c.querySelector("a"); return a && /funding review/.test(c.textContent) ? a.getAttribute("href") : ""; });
    await pg.keyboard.press("Escape");
    ok(cont === "/plan/#plan-fin", "D: the header continues the funding review");
    const other = await ctxB.newPage(); await other.goto(BASE + "/heat-tools/"); await other.evaluate(() => localStorage.removeItem("bth-plan-v1"));
    await pg.waitForFunction(() => /No plan in this browser yet/.test(document.querySelector("[data-my-work]").textContent), null, { timeout: 5000 }).catch(() => {});
    ok(/No plan in this browser yet/.test(await text(pg, "[data-my-work]")), "D: a plan deleted in another tab updates /my/"); await other.close();
    await pg.evaluate(() => localStorage.setItem("bth-plan-v1", "{broken"));
    await pg.reload(); await pg.waitForSelector("[data-my-rescue]");
    ok(await pg.evaluate(() => localStorage.getItem("bth-plan-v1")) === "{broken", "D: a broken plan is left as it is and offered as a download");
    await pg.evaluate(p => localStorage.setItem("bth-plan-v1", p), plan);
    done.push("D"); }

  // ---- E ----
  { await pg.goto(BASE + "/my/#week"); await pg.waitForSelector("[data-my-week]:not([hidden])"); await pg.waitForTimeout(300);
    const w = await text(pg, "[data-my-week-out]");
    ok(/Today/.test(w) && /A funding follow-up from your plan/.test(w) && !w.includes(SECRET), "E: the follow-up shows today, privately: " + w.slice(0, 300));
    ok(w.includes(listing.title.slice(0, 30)) && /In the next six days/.test(w), "E: the listing's deadline falls in the next six days");
    await pg.check("[data-my-detail]"); await pg.waitForTimeout(100);
    ok((await text(pg, "[data-my-week-out]")).includes(SECRET), "E: the option adds the plan's words");
    const copyText = await pg.getAttribute("[data-my-week-out]", "data-text");
    ok(copyText.includes(SECRET) && /Nothing was sent anywhere/.test(copyText), "E: the copy text matches what is shown");
    await pg.reload(); await pg.waitForSelector("[data-my-week]:not([hidden])");
    ok(!(await pg.isChecked("[data-my-detail]")) && !(await text(pg, "[data-my-week-out]")).includes(SECRET), "E: the option resets on the next visit");
    await pg.evaluate(() => document.documentElement.classList.add("my-printing")); await pg.emulateMedia({ media: "print" });
    ok(await pg.isVisible("[data-my-week-out]") && !(await pg.isVisible("#saved")) && !(await pg.isVisible(".pg-hero")), "E: print shows the note only");
    await pg.emulateMedia({ media: "screen" }); await pg.evaluate(() => document.documentElement.classList.remove("my-printing"));
    await pg.screenshot({ path: path.join(OUT(), "my-week-390.png"), fullPage: true, clip: await pg.evaluate(() => { const r = document.querySelector("#week").getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: 390, height: Math.min(900, r.height) }; }) });
    fs.writeFileSync(path.join(OUT(), "my-week-note.txt"), await pg.getAttribute("[data-my-week-out]", "data-text"));
    done.push("E"); }

  // ---- F ----
  { await pg.goto(BASE + "/my/"); await pg.waitForSelector("[data-my-remove]");
    const k = await pg.getAttribute("[data-my-remove]", "data-my-remove"); await pg.click(`[data-my-remove="${k}"]`); await pg.waitForSelector("[data-my-undo]");
    ok(!(await pg.$(`[data-my-remove="${k}"]`)), "F: removed"); await pg.click("[data-my-undo]"); await pg.waitForSelector(`[data-my-remove="${k}"]`);
    ok(!!(await pg.$(`[data-my-remove="${k}"]`)), "F: Undo puts it back");
    await pg.click("[data-my-reset]"); await pg.waitForTimeout(300);
    ok(/Tracking changes from this check/.test(await text(pg, "[data-my-changes]")), "F: reset tracks again from today");
    await pg.click("[data-my-compare=off]"); await pg.waitForTimeout(300);
    ok(/Comparisons are off/.test(await text(pg, "[data-my-changes]")), "F: comparisons off"); await pg.click("[data-my-changes] [data-my-compare=on]"); await pg.waitForTimeout(300);
    const before = await pg.evaluate(() => [localStorage.getItem("cs-my-v1"), localStorage.getItem("bth-plan-v1")]);
    await pg.check('.my-fs input[value="cs-opp-saved"]'); await pg.click("[data-my-wipe]"); await pg.waitForTimeout(300);
    const after = await pg.evaluate(() => [localStorage.getItem("cs-my-v1"), localStorage.getItem("bth-plan-v1"), localStorage.getItem("cs-opp-saved")]);
    ok(after[2] === null && after[1] === before[1] && !!after[0], "F: only the ticked kind is removed");
    await pg.click("[data-my-undo]"); await pg.waitForTimeout(300);
    ok(await pg.evaluate(() => !!localStorage.getItem("cs-opp-saved")), "F: Undo restores the ticked kind");
    done.push("F"); }

  // ---- G ----
  { await pg.goto(BASE + "/my/"); await pg.waitForSelector("[data-my-export]:not([hidden])");
    const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-my-export]")]);
    const file = path.join(OUT(), "saved-references.json"); await dl.saveAs(file);
    const t = fs.readFileSync(file, "utf8"), j = JSON.parse(t);
    ok(j.format === "common-shade-saves" && j.version === 1 && j.refs.length >= 6, "G: the export is a typed list of references");
    ok(!t.includes(SECRET) && !/reviewed|asOf|preferences|bth-plan/.test(t), "G: the export holds nothing private");
    const c3 = await fresh(), p3 = await c3.newPage(); watch(p3);
    await p3.goto(BASE + "/my/"); await p3.waitForSelector("[data-my-import]", { state: "attached" });
    await p3.setInputFiles("[data-my-import]", file); await p3.waitForSelector("[data-my-add]");
    ok(/new references to add/.test(await text(p3, "[data-my-preview]")), "G: a preview before anything is added");
    await p3.click("[data-my-add]"); await p3.waitForTimeout(800);
    ok((await text(p3, "[data-my-saved]")).includes("Akola"), "G: imported items are listed");
    await p3.setInputFiles("[data-my-import]", file); await p3.waitForSelector("[data-my-preview]:not([hidden])");
    ok(/Nothing new to add/.test(await text(p3, "[data-my-preview]")), "G: a second import adds nothing");
    await p3.route("**/opportunities/opportunities.json", r => r.abort());
    await p3.reload(); await p3.waitForFunction(() => !/Checking/.test(document.querySelector("[data-my-changes]").textContent));
    const fc = await text(p3, "[data-my-changes]");
    ok(/could not be checked just now/.test(fc) && !/Nothing has changed/.test(fc) && !!(await p3.$("[data-my-changes] [data-my-retry]")), "G: a failed file shows could not be checked, with Retry, never nothing changed");
    await p3.unroute("**/opportunities/opportunities.json"); await p3.click("[data-my-changes] [data-my-retry]"); await p3.waitForTimeout(1200);
    ok(!/could not be checked/.test(await text(p3, "[data-my-changes]")), "G: Retry recovers");
    await p3.screenshot({ path: path.join(OUT(), "my-imported-390.png"), fullPage: true });
    await c3.close(); done.push("G"); }

  await ctxB.close(); await br.close();
  ok(!errs.length, "no script errors: " + errs.slice(0, 3).join(" | "));
  if (fails.length) { console.error(`my UI check FAILED at ${BASE} (${fails.length}):\n  - ` + fails.join("\n  - ")); process.exit(1); }
  console.log(`my UI check passed at ${BASE}: journeys ${done.join(", ")} on a clock set to ${NOW} (${plus(0)} to ${plus(6)})`);
})().catch(e => { console.error("my UI check FAILED:", e.message); process.exit(1); });

// screenshots and the sample note go to --shots DIR, else a temporary folder, so a run never changes the repository
function OUT() { const i = process.argv.indexOf("--shots"); const d = i > -1 ? path.resolve(process.argv[i + 1]) : path.join(require("os").tmpdir(), "check-my-ui"); fs.mkdirSync(d, { recursive: true }); return d; }
