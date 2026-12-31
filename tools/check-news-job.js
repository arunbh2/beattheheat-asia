"use strict";
// Common Shade: guards the scheduled news job (.github/workflows/heat-news.yml), which rebuilds /sources/ and commits by
// itself. Commits a job pushes start no other workflow, so the job runs this check before it commits, and stops if it fails.
//   1 every block on /sources/ has its builder in the job's rebuild step, and the page keeps each block
//   2 an error message from a news source is saved without the contact details it may quote
//   3 no file in feeds/ holds a contact address or a phone number
// node tools/check-news-job.js
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const { find } = require("./contact-details.js"), news = require("./fetch-news.js"), DW = require("./doorways.js");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let bad = 0, n = 0; const ok = (c, what, fix) => { n++; if (c) console.log("  ok    " + what); else { bad++; console.log("  FAIL  " + what + "\n        " + fix); } };

// 1. the marker each builder leaves on a page, and the builder
const BUILDER = { csn: "tools/build-nav.js", explainer: "tools/explainers/embed.js", "explainer-slot": "tools/build-sources.js", short: "tools/shorts/embed.js", dw: "tools/build-doorways.js", ec: "tools/build-evidence-connects.js", agent: "tools/build-agent-files.js" };
const marks = html => [...new Set([...html.matchAll(/<!--([a-z]+(?:-[a-z]+)*)-->/g)].map(m => m[1]))];
const steps = yml => { const l = yml.split("\n").find(x => /run: node tools\/build-sources\.js/.test(x)) || ""; return [...l.matchAll(/node (tools\/[\w/-]+\.js)/g)].map(m => m[1]); };
const lacking = (html, run) => marks(html).filter(m => !BUILDER[m] || !run.includes(BUILDER[m]));
const yml = read(".github/workflows/heat-news.yml"), page = read("sources/index.html"), run = steps(yml);
const doorways = DW.manifest(), planned = doorways.on && !!DW.plan(doorways).for("sources");   // the switch off, or no entry for the page: no block expected
ok(run[0] === "tools/build-sources.js" && !lacking(page, run).length, `the job runs the builder of each block on /sources/ (${marks(page).join(", ")})`, `no builder in the job's rebuild step, or none named in BUILDER here, for: ${lacking(page, run).join(", ")}. Add it to .github/workflows/heat-news.yml in the order of tools/build-static.js`);
ok(!planned || page.includes("<!--dw-->"), "/sources/ keeps its \"Where to go next\" block", "run node tools/build-static.js; in the job, node tools/build-doorways.js comes after the page's other builders");
ok(["csn", "agent"].every(m => page.includes(`<!--${m}-->`)), "/sources/ keeps its navigation and head block", "run node tools/build-static.js");
ok(lacking("<!--dw-->x<!--/dw-->", run.filter(x => x !== "tools/build-doorways.js")).join() === "dw" && lacking("<!--new-->", run).join() === "new", "a job without a block's builder, and a block nobody has named, are both caught", "lacking() no longer finds a missing builder");
const at = yml.indexOf("run: node tools/check-news-job.js");
ok(at > yml.indexOf("run: node tools/build-sources.js") && at < yml.indexOf("git commit"), "the job runs this check after its last rebuild and before it commits", "put `run: node tools/check-news-job.js` just before the commit step");

// 2. a refusal and a notice sent as an ordinary reply, both with a made-up address put together here
(async () => {
  const real = global.fetch, said = console.error, addr = ["some.person5", "mail-example.com"].join("@"), text = `Please limit requests to one every 5 seconds or contact ${addr} for larger queries.`;
  console.error = () => {};
  for (const [name, status] of [["a refusal (HTTP 429)", 429], ["a notice sent as an ordinary reply", 200]]) {
    global.fetch = async () => ({ ok: status === 200, status, text: async () => text });
    const r = await news.attempt("made-up source", news.gdelt, 1, 0), saved = JSON.stringify(news.build([], null, [{ name: r.name, ok: r.ok, error: r.error }]));
    ok(!r.ok && /limit requests/.test(saved) && !find(saved).addresses && !saved.includes("some.person5"), `${name} is saved with its reason and without the address it quotes`, "pass the message through strip() of tools/contact-details.js before it is shortened (tools/fetch-news.js)");
  }
  global.fetch = real; console.error = said;
  ok(find(text).addresses === 1, "the made-up message does hold an address before it is cleaned", "tools/contact-details.js no longer recognises an address");

  // 3. what the job is about to publish
  const files = []; const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(json|xml|txt|md|csv|jsonl)$/.test(e.name) && files.push(`${d}/${e.name}`)); walk("feeds");
  const held = files.filter(f => { const c = find(read(f)); return c.addresses || c.numbers; });
  ok(files.length > 0 && !held.length, `no contact details in ${files.length} feed files`, "clean the text where it is fetched, then the file: " + held.join(", "));
  console.log(`check-news-job: ${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
})();
