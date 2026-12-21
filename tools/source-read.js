// Common Shade: how an outside page or PDF is read as text, in one place, so the source check (tools/verify-inbox.js) and
// the evidence reconciliation (tools/reconcile/) compare like with like. Reading only: nothing here writes a file that stays.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";
async function get(u, ms = 30000) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(u, { redirect: "follow", signal: ctl.signal, headers: { "User-Agent": UA, "Accept": "text/html,application/pdf,*/*" } });
    const body = r.ok ? bodyText(Buffer.from(await r.arrayBuffer()), r.headers.get("content-type") || "") : "";
    return { ok: r.ok, status: r.status, url: r.url, body, headers: r.headers };
  } catch (e) { return { ok: false, status: e.name === "AbortError" ? "timeout" : (e.cause && e.cause.code) || e.message, url: u, body: "" }; } finally { clearTimeout(t); }
}
// A page built by scripts arrives without its words. A record marked "render": true is also read through the Chrome that
// GitHub's runners already carry (no package): --dump-dom prints the page once its scripts have run.
function rendered(u) {
  for (const bin of [process.env.CHROME_BIN, "google-chrome", "chromium"].filter(Boolean)) {
    try { return execFileSync(bin, ["--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=30000", "--timeout=45000", ...(process.env.CHROME_BIN && process.env.HTTPS_PROXY ? ["--proxy-server=" + process.env.HTTPS_PROXY] : []), "--dump-dom", u], { maxBuffer: 64 * 1024 * 1024, timeout: 90000, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8"); } catch (e) {}
  }
  return "";
}
// a response as text: a PDF through pdftotext (its text is plain, so it is wrapped to pass through text() unchanged)
function bodyText(buf, type) {
  if (!/pdf/i.test(type) && buf.subarray(0, 5).toString() !== "%PDF-") return buf.toString("utf8");
  const f = path.join(os.tmpdir(), `verify-${process.pid}-${Date.now()}.pdf`);
  try { fs.writeFileSync(f, buf); return execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8").replace(/</g, " "); }
  catch (e) { return ""; } finally { try { fs.unlinkSync(f); } catch (e) {} }
}
const rawArchive = a => a.replace(/(\/web\/\d+)(?:[a-z]{2}_)?\//, "$1id_/");   // an archived copy as it was saved, without the archive's toolbar
const text = html => html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ")
  .replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&#8216;|&lsquo;/g, "‘").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
async function archiveOf(u) {
  const a = await get("https://archive.org/wayback/available?url=" + encodeURIComponent(u), 30000);
  try { const s = JSON.parse(a.body).archived_snapshots.closest; if (s && s.available && s.url) return s.url.replace(/^http:/, "https:"); } catch (e) {}
  const save = await get("https://web.archive.org/save/" + u, 120000);   // asks the archive to capture the page now
  const loc = save.headers && (save.headers.get("content-location") || "");
  if (loc && loc.startsWith("/web/")) return "https://web.archive.org" + loc;
  if (/^https:\/\/web\.archive\.org\/web\/\d+/.test(save.url || "")) return save.url;
  return "";
}

// the DOI inside a journal link (most publishers put it in the path; Nature's article ids are DOIs without the prefix)
function doiOf(u) {
  const d = decodeURIComponent(u), m = d.match(/\b(10\.\d{4,9}\/[^\s?#&]+)/); if (m) return m[1].replace(/\/(full|abstract|pdf)$/i, "");
  const n = d.match(/nature\.com\/articles\/(s\d{5}-\d{3}-\d+-\w+)/); return n ? "10.1038/" + n[1] : "";
}
// the Europe PMC record for a PubMed, PMC or DOI link, as plain text, or "" (publishers that turn robots away are still checked)
async function europePmc(u) {
  const m = u.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/) || u.match(/(PMC\d+)/i), doi = m ? "" : doiOf(u); if (!m && !doi) return "";
  const q = doi ? `DOI:"${doi}"` : /^PMC/i.test(m[1]) ? `PMCID:${m[1].toUpperCase()}` : `EXT_ID:${m[1]} AND SRC:MED`;
  const r = await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=core&format=json`, 30000);
  try { const x = JSON.parse(r.body).resultList.result[0]; if (!x) return "";
    return [x.title, x.authorString, x.journalInfo && x.journalInfo.journal && x.journalInfo.journal.title, x.pubYear, x.firstPublicationDate, x.electronicPublicationDate, x.abstractText].filter(Boolean).join(" ").replace(/<[^>]+>/g, " ");
  } catch (e) { return ""; }
}
// every passage where an expected term appears (past the site's menus), merged where they overlap, up to about 8,000 characters
function around(body, nb, terms) {
  const spans = [];
  terms.forEach(t => { let i = -1; const k = norm(t); while ((i = nb.indexOf(k, i + 1)) > -1) spans.push([Math.max(0, i - 600), Math.min(body.length, i + 900)]); });
  spans.sort((a, b) => a[0] - b[0]);
  const merged = []; spans.forEach(s => { const m = merged[merged.length - 1]; if (m && s[0] <= m[1]) m[1] = Math.max(m[1], s[1]); else merged.push(s.slice()); });
  const out = []; let n = 0; for (const [a, b] of merged.slice(1).concat(merged.slice(0, 1))) { if (n > 8000) break; out.push(body.slice(a, b)); n += b - a; }
  return out;
}
module.exports = { UA, get, rendered, bodyText, rawArchive, text, norm, archiveOf, doiOf, europePmc, around };
