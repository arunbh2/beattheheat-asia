// Common Shade: the visit counter that runs on every page, as a function. tools/build-visits.js writes it into /visits.js with
// its settings (data/site/analytics.json); tools/check-visits.js runs the same rules on synthetic addresses.
//
// It is the site's own small script and loads no other. What it says is cleaned once and then sent to each account it belongs
// to (settings.to): the first record keeps its seven pages and its earlier events, the growth record has every page. It asks
// the counter (GoatCounter) for one tiny picture per page
// opened and per action used, with no cookie. What it can say is limited here, before anything leaves the browser:
//   the page      its address as the builder wrote it (data-visit-page), never the one in the address bar, so words typed into a
//                 search, a saved choice or a mistyped address cannot travel with it
//   the title     the page's own published title
//   the screen    its width
//   the referrer  the name of the site the reader came from, never the page or the words on it
//   the campaign  utm_source and utm_campaign, and only when both the word and the form are on the list
//   an action     a name on the list, once per page opened; names that would tell what a reader chose become one name
"use strict";

// every rule that decides what may be said, with no browser needed
function rules(C) {
  var HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]*[a-z]$/;
  return {
    // "https://www.example.org/a/page?q=words" becomes "https://www.example.org/"; the site's own pages become its name
    referrer: function (ref) {
      var m = /^(https?|android-app):\/\/([^\/?#:@]+)(?::\d+)?(?:[\/?#]|$)/i.exec(String(ref || ""));
      if (!m) return "";
      var host = m[2].toLowerCase(), own = C.own.some(function (o) { return host === o || host.slice(-o.length - 1) === "." + o; });
      if (own) return "https://" + C.host + "/";
      return HOST.test(host) ? m[1].toLowerCase() + "://" + host + "/" : "";
    },
    // only a listed source and a listed theme, with an optional month; anything else in the address is not read
    campaign: function (search) {
      var get = function (k) { var m = new RegExp("[?&]" + k + "=([A-Za-z0-9-]{1,40})(?=&|$)").exec(String(search || "")); return m ? m[1].toLowerCase() : ""; };
      var s = get("utm_source"), c = get("utm_campaign"), out = [];
      s = Object.prototype.hasOwnProperty.call(C.sources, s) ? C.sources[s] : "";
      if (s) out.push("utm_source=" + s);
      if (new RegExp("^(?:" + C.themes.join("|") + ")(?:-20\\d\\d-(?:0[1-9]|1[0-2]))?$").test(c)) out.push("utm_campaign=" + c);
      return out.join("&");
    },
    // the listed name for an action, or nothing
    action: function (name) {
      name = String(name || "");
      if (!/^[a-z0-9][a-z0-9_.\/-]{0,120}$/i.test(name)) return "";
      if (C.names.indexOf(name) > -1) return name;
      for (var i = 0; i < C.folds.length; i++) if (name.indexOf(C.folds[i][0]) === 0) return C.folds[i][1] || name;
      return "";
    },
    // does this account hold this page, and this event on it? With no list of pages it holds everything
    holds: function (a, page, name) {
      return !a.pages || a.pages.indexOf(page) > -1 && (!name || (C.names.indexOf(name) > -1 && C.names.indexOf(name) < a.early) || a.starts.some(function (s) { return name.indexOf(s) === 0; }));
    },
    // one of the site's own published files, by its public address; a file made on the reader's device has none
    file: function (host, path) {
      return C.own.indexOf(host) > -1 && /\.(csv|json|jsonld|ttl|xlsx|docx|pptx|pdf|zip|txt|md|xml|ics)$/i.test(path) ? "file-" + path.replace(/^\/+/, "") : "";
    }
  };
}

function run(C, R) {
  var w = window, d = document, n = navigator, me = d.currentScript, page = me && me.getAttribute("data-visit-page"), done = {}, quiet, seen = 0;
  if (w.CS_VISITS) return;
  w.CS_VISITS = 1;
  function off(set) { try { if (set !== undefined) set ? localStorage.setItem("skipgc", "t") : localStorage.removeItem("skipgc"); return localStorage.getItem("skipgc") === "t"; } catch (e) { return false; } }
  // the owner's own switch, kept from the counter's earlier script: open any page with #toggle-goatcounter
  if (location.hash === "#toggle-goatcounter") { off(!off()); w.alert(off() ? "Visits from this browser are not counted." : "Visits from this browser are counted."); }
  // counted only on the published address, for a person's own browser, when nobody has asked not to be
  function may() {
    return !!page && C.on && location.protocol === "https:" && location.hostname === C.host && w.top === w.self && !n.webdriver && !/headless|lighthouse|phantom/i.test(n.userAgent) &&
      !(C.signals && (n.globalPrivacyControl === true || n.doNotTrack === "1")) && !off();
  }
  function send(o) {
    if (!may()) return;
    var q = "?" + Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return k + "=" + encodeURIComponent(o[k]); }).join("&") + "&rnd=" + Math.random().toString(36).slice(2, 8);
    C.to.forEach(function (a) {
      if (!R.holds(a, page, o.e && o.p)) return;
      var u = a.url + q, img = function () { var i = new Image(); i.referrerPolicy = "origin"; i.src = u; };
      // keepalive lets a press that opens another page still be counted; no cookie goes, and only the site's name as sender
      try { "keepalive" in Request.prototype ? fetch(u, { mode: "no-cors", credentials: "omit", referrerPolicy: "origin", keepalive: true }).catch(function () {}) : img(); } catch (e) { img(); }
    });
  }
  function view() {
    if (seen || d.visibilityState === "hidden" || d.prerendering) return;
    seen = 1;
    send({ p: page, t: d.title.slice(0, 200), r: R.referrer(d.referrer), q: R.campaign(location.search), s: screen.width });
  }
  function act(name) {
    name = R.action(name);
    if (!name || quiet || done[name]) return;
    done[name] = 1;
    view();
    send({ p: name, t: name, e: "true", r: R.referrer(d.referrer), s: screen.width });
  }
  quiet = C.quiet.some(function (q) { return (page || "").indexOf(q) === 0; });
  // the page scripts' own calls keep their form and pass through the same list
  w.goatcounter = { count: function (v) { if (v && v.event) act(v.path); } };
  view();
  if (!seen) { d.addEventListener("visibilitychange", view); d.addEventListener("prerenderingchange", view); }
  if (quiet) return;
  // what to listen for on this page: the few rules for every page, and this page's own, which its tag carries (data-visit-acts)
  var mine = C.rules.concat(JSON.parse(me.getAttribute("data-visit-acts") || "[]"));
  function hear(kind, t) {
    if (!t || !t.closest) return;
    mine.forEach(function (r) { if (r[0] === kind && t.closest(r[1])) act(r[2]); });
    if (kind !== "click") return;
    var a = t.closest("[data-goatcounter-click]"); if (a) act(a.getAttribute("data-goatcounter-click"));
    a = page.indexOf("/heat-tools/") === 0 && t.closest("[data-ev]"); if (a) act("heat-tools-" + a.getAttribute("data-ev"));
    a = t.closest("a[href]");
    if (a && /^https?:$/.test(a.protocol)) { var f = R.file(a.hostname === location.hostname ? C.host : a.hostname, a.pathname); if (f) act(f); else if (C.own.indexOf(a.hostname) < 0 && a.hostname !== location.hostname && a.closest("main") && !a.closest("[data-ev]")) act("source-open"); }
  }
  ["click", "change", "submit"].forEach(function (k) { d.addEventListener(k, function (e) { hear(k, e.target); }, true); });
  // a drawn button (the map's topics) answers Enter and Space without a click of its own
  d.addEventListener("keydown", function (e) { var t = e.target; if ((e.key === "Enter" || e.key === " ") && t.getAttribute && t.getAttribute("role") === "button" && !/^(A|BUTTON|SUMMARY)$/i.test(t.tagName)) hear("click", t); }, true);
}
module.exports = { rules, run };
