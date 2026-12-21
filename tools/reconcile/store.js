// Common Shade: the small files that evidence reconciliation keeps (data/reconcile/, committed, publication-safe metadata only).
// Every write is atomic, stably ordered and made under one lock, so a run that stops half-way leaves the last whole state.
"use strict";
const fs = require("fs"), path = require("path"), C = require("./core.js");
const ROOT = path.join(__dirname, "..", ".."), LOCK_MS = 45 * 60000;
function open(root) {
  const base = root || process.env.RECONCILE_ROOT || ROOT, DIR = path.join(base, "data", "reconcile"), f = n => path.join(DIR, n);
  const read = (n, d) => { try { return JSON.parse(fs.readFileSync(f(n), "utf8")); } catch (e) { if (e.code === "ENOENT") return d; throw new Error(`${n} is not readable JSON (${e.message}); restore it with git checkout -- data/reconcile/${n}`); } };
  const write = (n, x) => { const t = typeof x === "string" ? x : JSON.stringify(JSON.parse(C.stable(x)), null, 1) + "\n", p = f(n); fs.mkdirSync(path.dirname(p), { recursive: true }); if (fs.existsSync(p) && fs.readFileSync(p, "utf8") === t) return false; fs.writeFileSync(p + ".tmp", t); fs.renameSync(p + ".tmp", p); return true; };
  function lock() { const p = f(".lock"); fs.mkdirSync(DIR, { recursive: true });
    try { fs.writeFileSync(p, JSON.stringify({ pid: process.pid, at: Date.now() }), { flag: "wx" }); }
    catch (e) { let o = {}; try { o = JSON.parse(fs.readFileSync(p, "utf8")); } catch (x) {} let alive = false; try { process.kill(o.pid, 0); alive = true; } catch (x) {}
      if (alive && o.pid !== process.pid && Date.now() - o.at < LOCK_MS) throw new Error(`another reconciliation is writing (process ${o.pid}); wait for it, one writer at a time`);
      fs.writeFileSync(p, JSON.stringify({ pid: process.pid, at: Date.now() })); }
    const off = () => { try { if (JSON.parse(fs.readFileSync(p, "utf8")).pid === process.pid) fs.unlinkSync(p); } catch (e) {} }; process.once("exit", off); return off; }
  return { root: base, DIR, f, read, write, lock };
}
module.exports = { open, ROOT };
