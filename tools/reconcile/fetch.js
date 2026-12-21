// Common Shade: one careful reader of public addresses for evidence reconciliation. Public http(s) hosts only, redirects checked
// one by one, a size and a time limit, a pause between requests to one host, and the site's own Retry-After honoured. What comes
// back is data: nothing in it is run or followed.
"use strict";
const dns = require("dns").promises, net = require("net"), R = require("../source-read.js"), C = require("./core.js");
const sleep = ms => new Promise(r => setTimeout(r, ms)), last = {};
const PRIV = ip => { ip = ip.replace(/^::ffff:/i, ""); return net.isIPv4(ip) ? /^(0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^(22[4-9]|2[3-5]\d)\./.test(ip) : /^(::1?$|f[cd]|fe[89ab]|ff)/i.test(ip); };
async function publicUrl(u) {
  let x; try { x = new URL(u); } catch (e) { return "not an address"; } if (!/^https?:$/.test(x.protocol)) return "not http or https"; if (x.username || x.password) return "carries a sign-in";
  const h = x.hostname.replace(/^\[|\]$/g, ""); if (net.isIP(h)) return PRIV(h) ? "a private address" : ""; if (!h.includes(".") || /(^|\.)(localhost|local|internal|lan|home|corp|test|invalid)$/i.test(h)) return "not a public host";
  try { const a = await dns.lookup(h, { all: true }); if (a.some(z => PRIV(z.address))) return "resolves to a private address"; } catch (e) { if (!process.env.HTTPS_PROXY && !process.env.https_proxy) return "does not resolve"; } return "";
}
async function read(url, lim, cond) {
  let u = url, moved = false;
  for (let hop = 0; hop < 7; hop++) {
    const bad = await publicUrl(u); if (bad) return { ok: false, status: "refused here: " + bad, url: u };
    const host = new URL(u).host, wait = (last[host] || 0) + lim.host_delay_ms - Date.now(); if (wait > 0) await sleep(wait); last[host] = Date.now();
    let r; try { r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(lim.timeout_ms), headers: Object.assign({ "User-Agent": R.UA, Accept: "text/html,application/pdf,application/json,*/*" }, cond && cond.etag ? { "If-None-Match": cond.etag } : {}, cond && cond.modified ? { "If-Modified-Since": cond.modified } : {}) }); }
    catch (e) { return { ok: false, status: e.name === "TimeoutError" ? "timeout" : (e.cause && e.cause.code) || e.message, url: u }; }
    if (r.status >= 300 && r.status < 400 && r.status !== 304 && r.headers.get("location")) { u = new URL(r.headers.get("location"), u).href; moved = moved || C.normUrl(u) !== C.normUrl(url); continue; }
    if (!r.ok) return { ok: false, status: r.status, url: u, after: Number(r.headers.get("retry-after")) || 0 };
    if (Number(r.headers.get("content-length") || 0) > lim.max_bytes) return { ok: false, status: "over the size limit", url: u };
    const parts = []; let n = 0; try { for await (const c of r.body) { n += c.length; if (n > lim.max_bytes) return { ok: false, status: "over the size limit", url: u }; parts.push(c); } } catch (e) { return { ok: false, status: "cut off", url: u }; }
    const raw = R.bodyText(Buffer.concat(parts), r.headers.get("content-type") || ""); return { ok: true, status: r.status, url: u, moved, raw, etag: r.headers.get("etag") || "", modified: r.headers.get("last-modified") || "" };
  } return { ok: false, status: "too many redirects", url: u };
}
async function readTwice(url, lim, cond) { let g; for (let i = 0; i <= lim.retries; i++) { g = await read(url, lim, cond); if (g.ok || ![429, 500, 502, 503, 504, "timeout", "cut off", "ECONNRESET"].includes(g.status)) return g; if (i < lim.retries) await sleep(Math.min(60000, g.after ? g.after * 1000 : lim.retry_wait_ms * 2 ** i)); } return g; }
async function json(url, lim) { const g = await readTwice(url, lim); if (!g.ok) throw new Error(`${new URL(url).host} answered ${g.status}`); try { return JSON.parse(g.raw); } catch (e) { throw new Error(`${new URL(url).host} did not answer in JSON`); } }
module.exports = { read: readTwice, json, publicUrl, sleep };
