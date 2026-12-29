// Builds /ticker.js: the live temperature ticker, one copy for every page (/story/ mounts it from script.js, with its own
// links and the reading its "Heat right now" section shares).
// It reads the cities and warning bands from data.js and keeps one 30-minute reading for the whole site, so moving between
// pages does not fetch again. What may be shown, and in what order, is in tools/ticker-core.js, copied in as it stands:
// the order and the temperatures beside it always come from the same reading (docs/maintaining/live-ticker.md).
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const CORE = require("./ticker-core.js");
const src = fs.readFileSync(path.join(ROOT, "data.js"), "utf8");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src + ";this.C=LIVE_CITIES;this.L=LIVE_LEVELS;this.S=LIVE_SOURCES;", ctx);
const cities = ctx.C.map(c => ({ id: c.id, name: c.name, lat: c.lat, lon: c.lon, country: c.country, wbgt: c.wbgt ? 1 : undefined }));

// the cities as one short line of text: every page loads this file
const PACKED = cities.map(c => [c.id, c.name, c.lat, c.lon, c.country].concat(c.wbgt ? 1 : []).join(",")).join("|");
if (cities.some(c => /[,|]/.test(c.id + c.name + c.country))) throw new Error("build-ticker: a city name or country holds a comma or a bar, which split the packed list");

// only what the strip uses of each band: the sources and notes are shown on /story/ and the city pages
const LEVELS = Object.fromEntries(Object.entries(ctx.L).map(([k, l]) => [k, { agency: l.short || l.agency, basis: l.basis, flag: l.flag || undefined, levels: l.levels, only: l.only }]));

// the words of the ticker, and of its "About these readings" panel (a file of its own, loaded only when a reader opens it)
const WORDS = {
  lead: "Hottest<i> among</i> tracked<i> cities</i>", by: "by air temperature:",
  down: "Live readings unavailable just now.",
  said: " tracked cities reporting", ordered: ", hottest first", few: ": too few to name the hottest",
  week: "The week ahead in each city", about: "About these readings"
};

const ABOUT = {
  close: "Close",
  rows: [
    ["What the order means", "Cities are listed by air temperature now, highest first, compared before rounding. Equal readings are listed by name."],
    ["Air temperature", "A weather model’s estimate for 2 metres above the ground. It is not a thermometer reading."],
    ["Feels like", "The model’s apparent temperature, from heat, humidity, wind and sun. It is shown beside the air temperature and does not change the order."],
    ["What it leaves out", "Only the cities Common Shade tracks, so not the hottest places in Asia. Each city is one point on the model’s grid: a street, a tin roof or a closed room can be much hotter. Readings more than an hour old are left out. This is not an official warning."]],
  cover: "Cities reporting", coverOf: "{n} of {all} tracked cities", time: "Time of the readings", timeOf: "{t} your time, in the model’s 15-minute steps", got: "Last fetched", gotOf: "{t} your time", none: "No reading held just now", source: "Source"
};
const PANEL_CSS = '.ticker__panel { position: fixed; z-index: 62; top: 34px; right: 0; width: min(420px, 100vw); max-height: calc(100vh - 34px); overflow: auto; padding: 14px 18px 18px; background: #0E161F; color: var(--canvas); font-size: .875rem; line-height: 1.5; white-space: normal; box-shadow: 0 12px 32px rgba(0,0,0,.35); }.ticker__pt { margin: 0 34px 10px 0; font-weight: 700; }.ticker__x { position: absolute; top: 8px; right: 12px; width: 32px; height: 32px; border: 0; background: none; color: inherit; font-size: 1.375rem; line-height: 1; cursor: pointer; }.ticker__panel dl { display: grid; gap: 10px; margin: 0; }.ticker__panel dt { color: #B9C2CC; }.ticker__panel dd { margin: 0; }.ticker__panel a { color: #F7B79C; }';
const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [])[1];

const js = `/* Common Shade live ticker. Generated: edit tools/build-ticker.js. */
(function () {
  if (!window.fetch || !window.Promise) return;
  var LIVE = ${JSON.stringify(PACKED)}.split("|").map(function (x) { x = x.split(","); return { id: x[0], name: x[1], lat: +x[2], lon: +x[3], country: x[4], wbgt: +x[5] }; });
  var LEVELS = ${JSON.stringify(LEVELS)};
  var W = ${JSON.stringify(WORDS)};
  var KEY = "bth-live-v1", TTL = 30 * 60 * 1000, TOP = 3;
${CORE.source}
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var deg = function (v) { return Math.round(v) + " °C"; };
  var STOPS = [[0, [61, 191, 174]], [0.45, [245, 166, 35]], [0.7, [242, 100, 48]], [1, [215, 38, 61]]];
  function color(v) { var t = Math.max(0, Math.min(1, (v - 20) / 35));
    for (var i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) { var a = STOPS[i - 1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0]);
      return "rgb(" + a[1].map(function (c, j) { return Math.round(c + (b[1][j] - c) * k); }).join(",") + ")"; }
    return "rgb(215,38,61)"; }
  function heatIndex(tc, rh) { var T = tc * 9 / 5 + 32, hi = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094);
    if ((hi + T) / 2 >= 80) { hi = -42.379 + 2.04901523 * T + 10.14333127 * rh - .22475541 * T * rh - .00683783 * T * T - .05481717 * rh * rh + .00122874 * T * T * rh + .00085282 * T * rh * rh - .00000199 * T * T * rh * rh;
      if (rh < 13 && T >= 80 && T <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17); else if (rh > 85 && T >= 80 && T <= 87) hi += ((rh - 85) / 10) * ((87 - T) / 5); }
    return (hi - 32) * 5 / 9; }
  // which national warning band the heat falls in: our estimate from model data, never an official warning
  function level(c, w) { var L = LEVELS[c.country]; if (!L || (L.only && L.only.indexOf(c.id) < 0)) return null;
    var v = null, what = "";
    if (L.basis === "hi" && c.rh !== null) { v = heatIndex(c.t, c.rh); what = "estimated heat index " + deg(v); }
    else if (L.basis === "tmax" && c.days && c.days[0] && num(c.days[0].max) !== null) { v = num(c.days[0].max); what = "today’s forecast high " + deg(v); }
    else if (L.basis === "wbgt" && c.wbgt && w && Date.now() - w.at < 72e5) { v = w.max; what = "measured WBGT " + w.max.toFixed(1) + " °C"; }
    if (v === null) return null; var i = -1; L.levels.forEach(function (x, k) { if (v >= x[0]) i = k; });
    return i < (L.flag || 0) ? null : { name: L.levels[i][1], agency: L.agency, what: what, rank: i - (L.flag || 0) }; }
  // the National Environment Agency's measured heat stress: the highest station, or nothing when it is missing or over two hours old
  function parseWbgt(j) { var max = null, at = 0;
    (function walk(o) { if (!o || typeof o !== "object") return; var v = parseFloat(o.wbgt), t = Date.parse(o.datetime || o.timestamp); if (v > max || (max === null && isFinite(v))) max = v; if (t > at) at = t;
      Object.keys(o).forEach(function (k) { walk(o[k]); }); })(j);
    return max === null || Date.now() - at > 72e5 ? null : { max: max, at: at }; }
  // the last reading saved by any page of the site; one dated in the future (a clock put right since) is not used
  function saved() { try { var c = JSON.parse(localStorage.getItem(KEY) || "null"); return c && c.cities && c.at <= Date.now() + 60000 ? c : null; } catch (e) { return null; } }
  function get() {
    var c = saved(); if (c && Date.now() - c.at < TTL) return Promise.resolve(c);
    var q = "https://api.open-meteo.com/v1/forecast?latitude=" + LIVE.map(function (c) { return c.lat; }).join(",") + "&longitude=" + LIVE.map(function (c) { return c.lon; }).join(",") +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m&daily=temperature_2m_max,apparent_temperature_max&timezone=auto&forecast_days=7";
    var model = fetch(q).then(function (r) { if (!r.ok) { var e = new Error("model " + r.status); e.status = r.status; throw e; } return r.json(); }).then(function (j) { return parse(j, LIVE, Date.now()); });
    // Singapore's measured heat stress is an extra: a slow answer there never holds the temperatures back
    var wb = LIVE.some(function (c) { return c.wbgt; }) ? Promise.race([new Promise(function (go) { setTimeout(function () { go(null); }, 6000); }),
      fetch("https://api-open.data.gov.sg/v2/real-time/api/weather?api=wbgt").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && parseWbgt(j); }).catch(function () { return null; })]) : Promise.resolve(null);
    return Promise.all([model, wb]).then(function (r) { var out = r[0]; out.wbgt = r[1];
      if (!Object.keys(out.cities).length) throw new Error("no data");
      try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) {}
      return out; }); }

  // o: bar, rail, pause (elements), href (where a city goes), week (where the week ahead is), attr (extra attributes for a
  // city's link), get (answers with a snapshot; true asks for a new one rather than the one held)
  function mount(o) {
    var bar = o.bar, rail = o.rail, pause = o.pause, wait = bar.querySelector("[data-ticker-wait]"), data = null, shown = [], drawn = null, busy = 0, fails = 0, next = 0, about = null, loading = null;
    // the line is held from the first paint (a small script beside the markup in tools/build-nav.js); if no reading comes it
    // says so in place rather than vanishing, so the page never jumps
    function down() { if (shown.length) return; rail.innerHTML = ""; drawn = null; wait.textContent = W.down; wait.hidden = false; pause.hidden = true; info(); }
    function city(c, copy) { var lv = level(c, data.wbgt);
      return '<li data-t="' + c.t + '"><a href="' + o.href + c.id + '"' + (o.attr ? o.attr(c.id) : "") + (copy ? ' tabindex="-1"' : "") + '><span class="ticker__pin" style="background:' + color(c.t) + '" aria-hidden="true"></span><b>' + esc(c.name) + "</b><span>" + deg(c.t) +
        (c.feels === null ? "" : '<span class="ticker__f">, feels like ' + deg(c.feels) + "</span>") + "</span>" +
        (lv ? '<span class="ticker__lv ticker__lv--' + Math.min(lv.rank, 2) + '">' + esc(lv.agency) + ": " + esc(lv.name) + '<span class="visually-hidden csn-vh"> (our estimate from ' + esc(lv.what) + ", not an official warning)</span></span>" : "") + "</a></li>"; }
    function set(copy) {
      var n = shown.length, enough = n * 2 >= LIVE.length, count = (enough ? "" : "Only ") + (n === LIVE.length ? "All " + n : n + " of " + LIVE.length) + W.said + (enough ? W.ordered : W.few), one = function (c) { return city(c, copy); };
      var said = '<li class="ticker__n">' + esc(count) + "</li>";
      return '<ul class="ticker__set"' + (copy ? ' aria-hidden="true"' : "") + ">" +
        (enough ? '<li class="ticker__lead"><span class="ticker__hot">' + W.lead + '</span><span class="visually-hidden csn-vh"> ' + W.by + "</span></li>" + shown.slice(0, TOP).map(one).join("") + said + shown.slice(TOP).map(one).join("")
          : said + shown.map(one).join("")) +
        '<li class="ticker__more"><a href="' + o.week + '"' + (copy ? ' tabindex="-1"' : "") + ">" + esc(W.week) + "</a></li></ul>";
    }
    // draws from one snapshot: the same list gives the order, the temperatures and the count. first: an old saved reading
    // with nothing fresh enough is not a failure, so the line keeps "Loading" until the new one answers
    function paint(first) {
      shown = rank(readings(data, LIVE, Date.now()));
      if (!shown.length) { if (!first) down(); return; }
      var key = data.at + "|" + shown.map(function (c) { return c.id + c.t; }).join(); if (key === drawn) return; drawn = key;
      var had = rail.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
      rail.innerHTML = set(false) + set(true); wait.hidden = true; pause.hidden = bar.hidden = false;
      if (had) { var a = rail.querySelector('a[href="' + had + '"]'); if (a) a.focus(); }
      rail.style.setProperty("--ticker-dur", Math.max(30, Math.round(rail.scrollWidth / 2 / (reduce ? 22 : 45))) + "s");
      info();
    }
    function draw(again) { if (Date.now() < busy) return; busy = Date.now() + 45000;
      var slow = setTimeout(down, 15000);
      // a request that never answers holds the next one back for 45 seconds only
      o.get(again).then(function (d) { clearTimeout(slow); busy = 0; fails = 0; next = 0; data = d; paint(); }, function (e) { clearTimeout(slow); busy = 0;
        // asked too often, or five tries gone: leave the service alone for ten minutes
        var pauseFor = e && e.status === 429 ? 6e5 : [1500, 5000, 60000, 60000, 60000][fails] || 6e5; fails++; next = Date.now() + pauseFor;
        if (data) paint(fails < 3); else if (fails > 2 || pauseFor === 6e5) down();
        if (pauseFor < 60000) setTimeout(function () { draw(); }, pauseFor); }); }
    // once a minute, and when the reader comes back to the page: drop what has passed an hour, and ask again when it is due
    function tick() { if (document.hidden) return; if (data && drawn) paint(); if (Date.now() >= next && (!data || Date.now() - data.at >= TTL)) draw(!!data && !fails); }

    // "About these readings": what is measured, when, and what it leaves out
    function info() { if (!about) {
        about = document.createElement("button"); about.type = "button"; about.className = "ticker__about"; about.setAttribute("aria-expanded", "false"); about.setAttribute("aria-label", W.about); about.title = W.about; about.textContent = "i";
        bar.insertBefore(about, pause); about.addEventListener("click", open); }
      if (window.CSTicker.panel) window.CSTicker.panel.fill(); }
    function open() { if (window.CSTicker.panel) return window.CSTicker.panel.toggle();
      if (loading) return; loading = document.createElement("script"); loading.src = "/ticker-about.js?v=${V}";
      loading.onload = function () { window.CSTicker.panel = window.CSTickerAbout(about, function () { return { shown: shown, all: LIVE.length, at: data && data.at }; }); window.CSTicker.panel.toggle(); };
      loading.onerror = function () { loading.remove(); loading = null; }; document.head.appendChild(loading); }
    data = saved(); if (data) paint(true);
    draw();
    setInterval(tick, 60000); document.addEventListener("visibilitychange", tick);
    pause.addEventListener("click", function () { var on = pause.getAttribute("aria-pressed") !== "true";
      pause.setAttribute("aria-pressed", String(on)); pause.textContent = on ? "Play" : "Pause"; bar.classList.toggle("is-paused", on); });
    // the reading a city shows on the strip now, or null: the homepage's city snapshot reads this, never its own copy
    window.CSTicker.now = function (id) { var c = shown.filter(function (x) { return x.id === id; })[0]; if (c) c.measured = data.wbgt; return c || null; };
  }
  // fresh(d): one stored reading by the strip's own rule (numbers read, an hour's limit), or null: /story/ asks this for its cards
  window.CSTicker = { mount: mount, now: function () { return null; }, fresh: function (d) { return readings({ cities: { x: d } }, [{ id: "x" }], Date.now())[0] || null; } };
  var bar = document.getElementById("cs-ticker"), rail = document.getElementById("cs-ticker-track");
  if (bar && rail) mount({ bar: bar, rail: rail, pause: document.getElementById("cs-ticker-pause"), href: "/story/#city-", week: "/story/#heat-now", get: get });
})();
`;
const aboutJs = `/* Common Shade: "About these readings", the live ticker's panel, loaded when a reader opens it. Generated by tools/build-ticker.js; edit there. */
window.CSTickerAbout = function (button, now) {
  "use strict";
  var W = ${JSON.stringify({ about: WORDS.about, ...ABOUT })}, SOURCE = ${JSON.stringify(ctx.S.model)}, panel = null;
  var st = document.createElement("style"); st.textContent = ${JSON.stringify(PANEL_CSS)}; document.head.appendChild(st);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function put(s, o) { return esc(s.replace(/\\{(\\w+)\\}/g, function (m, k) { return o[k]; })); }
  function clock(ms) { return new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  function row(k, v) { return "<div><dt>" + esc(k) + "</dt><dd>" + v + "</dd></div>"; }
  function fill() { if (!panel) return; var o = now(), n = o.shown.length, last = n ? Math.max.apply(null, o.shown.map(function (c) { return c.at; })) : 0;
    panel.innerHTML = '<p class="ticker__pt">' + esc(W.about) + '</p><button type="button" class="ticker__x" aria-label="' + esc(W.close) + '">×</button><dl>' +
      row(W.cover, put(W.coverOf, { n: n, all: o.all })) + row(W.time, n ? put(W.timeOf, { t: clock(last) }) : esc(W.none)) + (o.at ? row(W.got, put(W.gotOf, { t: clock(o.at) })) : "") + W.rows.map(function (r) { return row(r[0], esc(r[1])); }).join("") +
      row(W.source, '<a href="' + esc(SOURCE.url) + '" target="_blank" rel="noopener">' + esc(SOURCE.label) + '<span class="visually-hidden csn-vh"> (opens in a new tab)</span></a> (' + esc(SOURCE.licence) + ")") + "</dl>"; }
  function open() { panel = document.createElement("div"); panel.className = "ticker__panel"; panel.id = "ticker-about"; panel.setAttribute("role", "region"); panel.setAttribute("aria-label", W.about); panel.tabIndex = -1;
    fill(); button.insertAdjacentElement("afterend", panel); button.setAttribute("aria-expanded", "true"); button.setAttribute("aria-controls", panel.id);
    panel.addEventListener("click", function (e) { if (e.target.closest(".ticker__x")) shut(true); }); document.addEventListener("keydown", key); document.addEventListener("click", away); panel.focus({ preventScroll: true }); }
  function shut(back) { if (!panel) return; panel.remove(); panel = null; button.setAttribute("aria-expanded", "false"); button.removeAttribute("aria-controls"); document.removeEventListener("keydown", key); document.removeEventListener("click", away); if (back) button.focus({ preventScroll: true }); }
  function key(e) { if (e.key === "Escape") { e.preventDefault(); shut(true); } }
  function away(e) { if (panel && !panel.contains(e.target) && e.target !== button && document.contains(e.target)) shut(); }
  return { fill: fill, toggle: function () { panel ? shut() : open(); } };
};
`;
fs.writeFileSync(path.join(ROOT, "ticker-about.js"), aboutJs);
// comments, indents and the spaces around punctuation stay here (strings and patterns are left whole): every page loads this
// file, on slow phones too
const LEAN = s => s.replace(/^\s*\/\/.*\n/gm, "").replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/(?![*\/ ])(?:[^\/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[gimuy]*(?=[.,)]))|[ \n]*([{}()\[\],;:?=<>|&!*%])[ \n]*| ([+-]) (?![+-])/g, (m, keep, mark, sum) => keep || mark || sum || m);
fs.writeFileSync(path.join(ROOT, "ticker.js"), LEAN(js));   // the comments stay here: every page loads this file
console.log("ticker.js:", cities.length, "cities");
module.exports = { LEAN };
