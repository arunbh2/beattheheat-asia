// Common Shade: fills the illustrated spreads of /story/ between <!--cse:name--> markers in story/index.html, and writes
// the lazy drawings to story/art/. Drawings: tools/story-essay/art.js. Words: tools/story-essay/words.js. Facts are read
// from data/core by id, so a drawing's caption never says more than the record behind it; a missing id stops the build.
// The interactive map (#explore) is never read or written here: the check at the end refuses to save if it moved a byte.
//   node tools/build-story-essay.js        (also run by tools/build-static.js)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), A = require("./story-essay/art.js"), W = require("./story-essay/words.js");
const core = k => JSON.parse(fs.readFileSync(path.join(ROOT, "data/core", k + ".json"), "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const need = (v, what) => { if (!v) throw new Error(`build-story-essay: ${what} was not found`); return v; };
const ext = s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const go = ([t, h]) => `<a class="cs-essay__go" href="${h}">${esc(t)} <span aria-hidden="true">→</span></a>`;
const plain = n => String(n.label || n.title).replace(/\n/g, " ");

const mapOf = html => { const a = html.indexOf('<section class="explorer'), b = html.indexOf('<section class="wicked'); if (a < 0 || b < a) throw new Error("build-story-essay: the map section was not found"); return html.slice(a, b); };

function blocks() {
  const day = core("HEATWAVE_DAY"), loops = core("LOOPS"), levers = core("LEVERS"), cons = core("CONSEQUENCES"), stalls = core("STALLS"), waves = core("HEATWAVES"), heats = core("HOME_HEATS"), acts = core("ACTION_SETTINGS"), cities = core("CITY_PROFILES");
  const img = (name, w, h, alt, lazy = true) => `<img src="/story/art/${name}.svg" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
  const B = {};
  // the opening street: inline, because its shadows move with the hour
  const S = W.street, H = [9, 12, 15];
  B.street = `<div class="cs-essay__scene" style="--roof9:${A.MOVES[9].roof}px;--awn9:${A.MOVES[9].awning}px;--roof12:${A.MOVES[12].roof}px;--awn12:${A.MOVES[12].awning}px" role="img" aria-label="${esc(S.alt)}">${A.street("all")}${A.streetTall("all")}</div>
          <figcaption class="container cs-essay__hours">
            <fieldset class="cs-essay__sunset" data-cse-hours><legend>${esc(S.control)}</legend>${H.map(h => `<label><input type="radio" name="cse-hour" value="${h}"${h === 15 ? " checked" : ""}><span>${esc(S.hours[h][0])}</span></label>`).join("")}</fieldset>
            <p class="cs-essay__says" aria-live="polite">${H.map(h => `<span data-cse-say="${h}">${esc(S.hours[h][1])}</span>`).join("")}</p>
            <p class="cs-essay__cap">${esc(S.label)}</p>
          </figcaption>`;
  // four moments of a day
  const D = W.day;
  B.day = `<div class="cs-essay__day"><ol class="cs-essay__rail">${Object.entries(D.at).map(([t, m]) => { need(day.find(x => x.time === t), `the day's moment at ${t}`);
    return `<li class="cs-essay__moment" data-t="${t}">${img("day-" + m.art, 320, 260, m.alt)}<p class="cs-essay__time"><time datetime="${t}">${t}</time><span>${esc(m.hour)}</span></p><dl><dt>${D.head[0]}</dt><dd>${esc(m.where)}</dd><dt>${D.head[1]}</dt><dd>${esc(m.harder)}</dd><dt>${D.head[2]}</dt><dd class="cs-essay__choice">${esc(m.choice)}</dd></dl></li>`; }).join("")}</ol><p class="cs-essay__cap">${esc(D.note)}</p></div>`;
  // one cycle, worked through
  const L = W.loop, lp = need(loops.find(l => l.id === L.id), "the loop " + L.id), lv = need(levers.find(l => l.id === L.breakAt), "the lever " + L.breakAt), node = i => need(cons.find(c => c.id === lp.path[i]), "the consequence " + lp.path[i]);
  if (lv.edge[0] !== lp.path[0] || lv.edge[1] !== lp.path[1]) throw new Error("build-story-essay: the lever no longer sits on this cycle's first link");
  const ev = lp.evidence === "established" ? "Well established cycle" : "Evidence emerging";
  B.loop = `<figure class="cs-essay__loop" aria-labelledby="cse-loop-h"><p class="cs-essay__k">${esc(L.title)} <span>${ev}</span></p><h3 id="cse-loop-h">${esc(lp.name)}</h3><ol>${[[L.cause, node(0)], [L.consequence, node(1)], [L.feedback, node(2)]].map(([t, n], i) => `<li><b>${L.parts[i]}</b><p>${esc(t)}</p><small>On the map: ${esc(plain(n))}</small></li>`).join("")}</ol><p class="cs-essay__back" aria-hidden="true"><span>and round again</span></p><div class="cs-essay__break"><b>${L.parts[3]}</b><p><strong>${esc(lv.title)}.</strong> ${esc(lv.text)}</p><small>${esc(L.proposal)}</small></div></figure>`;
  B.horizons = `<ol class="cs-essay__horizons">${W.horizons.map(([h, t, d]) => `<li><a href="${h}">${esc(t)}</a><span>${esc(d)}</span></li>`).join("")}</ol>`;
  // one city, read closely
  const R = W.reading, c = need(cities.find(x => x.id === R.city), "the city " + R.city), cl = need(c.loops.find(x => x.id === R.loop), "that city's cycle"), cn = need(core("LIVE_CITIES").find(x => x.id === R.city), "the live city");
  const q = need((require("./field-check-text.js").MAP.bank || []).find(x => x.id === R.question), "the field question " + R.question);
  B.reading = `<div class="cs-essay__reading"><p class="cs-essay__k">${esc(R.k)}</p><div class="cs-essay__place"><h3>${esc(cn.name)}</h3><p>${esc(c.tagline)}</p><p class="cs-essay__quiet">${esc(c.heat)}</p></div><dl><div><dt>${R.known}</dt><dd>${esc(cl.why)} <cite>${ext(cl.src)}</cite></dd></div><div><dt>${R.plan}</dt><dd>${esc(core("CITY_HAP")[c.hap.status])}. ${esc((c.hap.text.match(/No adopted[^.]*\./) || [""])[0])} <cite>${ext(c.hap.sources[0])}</cite></dd></div><div class="cs-essay__ask"><dt>${R.next}</dt><dd>${esc(q.text)}</dd></div></dl><p class="cs-essay__onward">${go([R.go, `/cities/${R.city}/`])}</p></div>`;
  // the ten heatwaves, in order, all marks the same size
  B.chron = `<div class="cs-essay__chron"><ol>${waves.map(w => `<li><b>${w.year}</b><span>${esc(w.place.replace("Thailand and mainland Southeast Asia", "Mainland Southeast Asia"))}</span></li>`).join("")}</ol><p class="cs-essay__cap">${esc(W.chron.note)}</p></div>`;
  const X = W.changed, g = need(JSON.parse(fs.readFileSync(path.join(ROOT, "data/site/growth.json"), "utf8")).entries.find(e => e.id === X.growth), "the growth entry " + X.growth);
  if (g.kind !== "correction") throw new Error("build-story-essay: the update note rests on a correction");
  const dt = new Date(g.added + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  B.changed = `<div class="cs-essay__changed"><p class="cs-essay__k">${esc(X.k)}, <time datetime="${g.added}">${dt}</time></p><div><h3>${esc(X.title)}</h3><p>${esc(X.text)}</p><p>${go(X.go)} <cite>${ext({ label: X.src[0], url: X.src[1] })}</cite></p></div></div>`;
  B.queue = `<div class="cs-essay__queue"><div><h3>${esc(W.queue.h)}</h3><p>${esc(W.queue.p)}</p></div><figure>${img("corner-question", 640, 420, W.queue.alt)}<figcaption class="cs-essay__cap">${esc(W.queue.cap)}</figcaption></figure></div>`;
  const st = need(stalls.find(s => s.id === W.stall.id), "the condition " + W.stall.id);
  B.stall = `<div class="cs-essay__stall"><div class="cs-essay__pair"><div><p class="cs-essay__k">${esc(W.stall.k)}</p><h3>${esc(st.name)}</h3><p>${esc(st.sign)}</p><p class="cs-essay__quiet">${esc(st.fact)} <cite>${ext(st.source)}</cite></p></div><div><p class="cs-essay__k">${esc(W.stall.ask)}</p><p class="cs-essay__say">${esc(W.stall.question)}</p></div></div><div class="cs-essay__index"><p class="cs-essay__k">${esc(W.stall.index)}</p><ol>${stalls.map(s => `<li>${esc(s.name)}</li>`).join("")}</ol></div></div>`;
  B.responses = `<div class="cs-essay__responses"><p class="cs-essay__k">${esc(W.responses.k)}</p><ul>${W.responses.pick.map(([s, id, k]) => { const a = need((acts.find(x => x.id === s) || { cards: [] }).cards.find(x => x.id === id), `the action ${s}/${id}`);
    return `<li><p class="cs-essay__quiet">${esc(k)}</p><h3>${esc(a.title || a.name)}</h3><p>${esc(a.evidence.text)} <cite>${ext(a.evidence.source)}</cite></p><div><b>${W.responses.dep}</b><ul>${a.worksIf.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></li>`; }).join("")}</ul></div>`;
  B.home = `<figure class="cs-essay__home"><div class="cs-essay__cut">${img("home", 760, 520, W.home.alt)}</div><figcaption><h3>Four heats in one room</h3><ol>${heats.heats.map(x => `<li><b>${esc(x.name)}</b> <span>${esc(x.text)}${x.source ? ` <cite>${ext(x.source)}</cite>` : ""}</span></li>`).join("")}</ol><p class="cs-essay__k">${esc(W.home.k)}</p><p>${esc(W.home.changes)}</p><p class="cs-essay__cap">${esc(W.home.cap)}</p></figcaption></figure>`;
  // the maintenance ledger, from the Heat Finance Lab's teaching case
  const C2 = require("../fund/heat-finance-lab/c2c-cases.js"), M = C2.get("market"), val = id => need(M.inputs.find(x => x.id === id), "the lab input " + id).value, inr = n => "INR " + Number(n).toLocaleString("en-US");
  const G = W.ledger, cap = val("capShade") + val("capWater") + val("capWorks"), gap = val("opex") - val("budget");
  if (!(cap > 0 && gap > 0)) throw new Error("build-story-essay: the lab's market figures changed shape");
  B.ledger = `<div class="cs-essay__ledger"><p class="cs-essay__k">${G.k}</p><dl><div><dt>${G.up}</dt><dd><b>${inr(cap)}</b><span>once, for shade, water points and rest points</span></dd></div><div><dt>${G.keep}</dt><dd><b>${inr(val("opex"))}</b><span>every year, for operations, repairs and water. The budget line holds ${inr(val("budget"))}, so ${inr(gap)} a year has no payer yet, and ${val("stewardHours")} hours a day of looking after it are unpaid.</span></dd></div></dl><p class="cs-essay__cap">${esc(G.note)}</p><p>${go(G.go)}</p></div>`;
  const F = W.field;
  B.field = `<div class="container cs-essay__fieldin"><figure>${img("clinic-call", 460, 330, F.alt)}<figcaption class="cs-essay__cap">${esc(F.cap)}</figcaption></figure><div><p class="cs-essay__k">${esc(F.k)}</p><h2 class="cs-essay__q" id="cse-field-h">${esc(F.q)}</h2><p>${esc(F.do)}</p><p>${go(F.go)}</p></div></div>`;
  const Z = W.close;
  B.close = `<div class="cs-essay__pairing"><figure>${img("corner-question", 640, 420, Z.altQ)}<figcaption><b>${Z.q[0]}</b><span>${esc(Z.q[1])}</span></figcaption></figure><figure>${img("corner-proposal", 640, 420, Z.altA)}<figcaption class="is-proposal"><b>${Z.a[0]}</b><span>${esc(Z.a[1])}</span></figcaption></figure></div><p class="cs-essay__cap">${esc(Z.note)}</p><p class="cs-essay__end">${esc(Z.end)}</p><p>${go(Z.sheet)}</p>`;
  return B;
}

function build() {
  const file = path.join(ROOT, "story/index.html"), html = fs.readFileSync(file, "utf8"), B = blocks(), art = path.join(ROOT, "story/art"), used = new Set();
  let out = html.replace(/<!--cse:([a-z]+)-->[\s\S]*?<!--\/cse-->/g, (m, k) => { used.add(k); return `<!--cse:${k}-->${need(B[k], `a block for the marker "${k}"`)}<!--/cse-->`; });
  const lost = Object.keys(B).filter(k => !used.has(k)); if (lost.length) throw new Error(`build-story-essay: story/index.html has no marker for ${lost.join(", ")}`);
  if (mapOf(out) !== mapOf(html)) throw new Error("build-story-essay: refused to save, the map section would change");
  fs.mkdirSync(art, { recursive: true });
  const files = { "day-room": A.room(), "day-rider": A.rider(), "day-ward": A.ward(), "day-vendor": A.vendor(), home: A.home(), "corner-question": A.corner(false), "corner-proposal": A.corner(true), "clinic-call": A.call(), "way-night": A.wayNight(), "way-city": A.wayCity(), "way-week": A.wayWeek() };
  for (const [n, s] of Object.entries(files)) { const f = path.join(art, n + ".svg"); if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== s + "\n") fs.writeFileSync(f, s + "\n"); }
  if (out !== html) fs.writeFileSync(file, out);
  console.log(`story: ${used.size} illustrated blocks, ${Object.keys(files).length} drawings in story/art/`);
}
module.exports = { build, blocks, mapOf };
if (require.main === module) build();
