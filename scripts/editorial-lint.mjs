#!/usr/bin/env node
// Editorial neutrality lint (Common Shade). Reads the COMPILED output, not the sources: every built page's visible
// text, its title, meta description, Open Graph and Twitter text and JSON-LD; /llms.txt and /llms-full.txt; the
// open JSON files (data/static/*.json, v1/**/*.json, signals/*.json); and the partner API bundle
// (workers/api/src/data/bundle.json) whose strings the /v1/* answers and MCP tools return.
// It flags four failure modes in the site's own voice:
//   harsh        verbs and adjectives that impugn intent or scold (failed, ignored, neglected, toothless ...)
//   advocacy     deontic modality and calls to action (must, should, needs to, act now, only way ...)
//   loaded       campaigning metaphors and presupposition (deadly trap, war on, ticking time bomb, merely ...)
//   unattributed strong evaluative or causal claims with no named study, institution, dataset or year in the sentence
// Other people's words are skipped: <q>, <blockquote>, <cite>, external link text (document titles), and JSON fields
// that hold titles, headlines or passages from checked pages. What remains and is still a deliberate exception (a
// verbatim title, a law stated as it is) goes in scripts/editorial-allowlist.json with the reason.
//   node scripts/editorial-lint.mjs            fail on any unapproved hit
//   node scripts/editorial-lint.mjs --report   counts by category and every hit, never fails
//   node scripts/editorial-lint.mjs --json     the hits as JSON (for the audit report)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), REPORT = args.includes("--report"), JSON_OUT = args.includes("--json");
const ALLOW = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/editorial-allowlist.json"), "utf8")).allow;

const W = a => new RegExp(`\\b(${a.join("|")})\\b`, "i");
// actors whose intent the site never impugns and never instructs
const ACTOR = "(?:governments?|ministr(?:y|ies)|states?|authorit(?:y|ies)|officials?|agenc(?:y|ies)|departments?|councils?|municipal(?:ity|ities)?|corporations?|regulators?|banks?|lenders?|insurers?|investors?|compan(?:y|ies)|employers?|funders?|donors?|cities|city|planners?|politicians?|leaders?|institutions?|policymakers|policy-makers|the financial system|we|you)";
export const RULES = {
  harsh: new RegExp(`\\b(${ACTOR} (?:has |have |had )?(?:failed|ignored|neglected|abandoned|overlooked)|(?:failed|fail|fails|failing|failure) to (?:act|protect|implement|enforce|deliver|respond|prepare|plan|invest|fund|address|consider|recogni[sz]e|include|reach|help)|ignor(?:es|ed|ing)|neglect(?:ed|s|ful)?|negligent|toothless|lip service|grossly|woefully|unacceptable|shameful|abysmal|dismal|inexcusable|callous|reckless|blind to|sitting on|broken promises?|abandoned by)\\b`, "i"),
  advocacy: new RegExp(`\\b(must|should|ought to|${ACTOR} (?:needs?|need) to|(?:needs?|need) to (?:act|stop|start|invest|fund|prioriti[sz]e|step up|scale up)|have to act|imperative|urgent call|act now|stop funding|the only way (?:forward|to (?:solve|fix|end|beat|stop))|the only answer|it is (?:critical|essential|vital|crucial) that|critical that ${ACTOR}|we urge|we call on|we demand)\\b`, "i"),
  loaded: W(["deadly trap", "death trap", "war on", "battle against", "battles? (?:heat|the heat)", "fight against heat", "crisis demands", "ticking time ?bomb", "time bomb",
    "merely", "clearly proves?", "proves that", "silent killer", "invisible killer", "onslaught", "assault on", "catastrophic failure", "scourge", "doomed"]),
  unattributed: /\b(proves?|proven|clearly shows?|undeniabl[ey]|undoubtedly|without (?:a )?doubt|is the (?:main|biggest|leading|single largest) cause|always works|never works|the most effective|the best way|guarantees? (?:that|safety|protection|survival|results))\b/i
};
const NEG = /\b(not|no|never|cannot|can't|does not|do not|did not|neither|nor|without|is not|are not|isn't|aren't|whether)\b/i;
// a law, a standard or a physical limit stated as it is (data/schema/tone.json voice.allow, shared with tools/check-voice.js)
const TONE_ALLOW = JSON.parse(fs.readFileSync(path.join(ROOT, "data/schema/tone.json"), "utf8")).voice.allow;
// attribution inside the sentence: a named study, institution, dataset or year, or Common Shade's own labelled reading
const ATTRIB = /\b(1[89]\d\d|20\d\d)\b|according to|\b(found|finds|reports?|reported|estimates?|estimated|modell?ed|measured|records?|recorded|observed|describes?|described|states?|notes?|says|say|said|writes|argues|cites?|authors?|researchers?)\b|\b(study|studies|review|survey|trial|dataset|data|report|paper|analysis|evaluation|assessment|bulletin|guidance|guideline|standard)\b|Common Shade's reading|\b[A-Z]{2,}\b/;

const decode = s => s.replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&[a-z#0-9]+;/gi, " ");
const sentences = t => t.replace(/\s+/g, " ").split(/(?<=[.?!;:])\s+/).map(s => s.trim()).filter(s => s.length > 3);

// visible own-voice text of a page, plus its metadata
function pageText(html) {
  const meta = [];
  html.replace(/<title>([\s\S]*?)<\/title>/i, (_, t) => { meta.push(t); return ""; });
  html.replace(/<meta\s+(?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)"\s+content="([^"]*)"/gi, (_, t) => { meta.push(t); return ""; });
  html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (_, j) => { try { walk(JSON.parse(j), (k, v) => { if (/^(name|headline|description|text|abstract)$/.test(k)) meta.push(v); }); } catch {} return ""; });
  const body = html.replace(/<(script|style|template|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(q|blockquote|cite)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<a\b[^>]*href="https?:\/\/[^"]*"[^>]*>[\s\S]*?<\/a>/gi, " ")   // external link text: document titles
    .replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>/g, " ");
  return decode(meta.join(". ") + ". " + body);
}
// JSON: own-voice string fields only; titles, headlines, passages and quotes are other people's words
const SKIP_KEY = /^(title|titles|headline|headlines|passage|passages|quote|quotes|excerpt|excerpts|around|opening|label|publisher|url|href|doi|id|source_title|name_local|original|as_published|verbatim|term|terms|expect)$/i;
function walk(o, f, k = "") { if (typeof o === "string") f(k, o); else if (Array.isArray(o)) o.forEach(x => walk(x, f, k)); else if (o && typeof o === "object") for (const [kk, v] of Object.entries(o)) { if (!SKIP_KEY.test(kk)) walk(v, f, kk); } }
const jsonText = file => { const out = []; walk(JSON.parse(fs.readFileSync(file, "utf8")), (k, v) => { if (/<[a-z][^>]*>/i.test(v)) out.push(pageText(v)); else if (/[a-z]{3,} [a-z]{3,}/i.test(v) && !/^https?:/.test(v)) out.push(v); }); return out.join(". "); };

const git = p => execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", ...p], { cwd: ROOT }).toString().split("\n").filter(Boolean);
const NOT_SITE = /^(media|tools|research|node_modules|scripts|briefs|docs|workers\/api\/(?!src\/data)|kg|\.agents|\.claude|\.github|data\/(?!static\/))/;
const targets = [
  ...git(["*.html"]).filter(f => !NOT_SITE.test(f)).map(f => [f, "html"]),
  ...["llms.txt", "llms-full.txt"].filter(f => fs.existsSync(path.join(ROOT, f))).map(f => [f, "txt"]),
  ...git(["data/static/*.json", "v1/*.json", "v1/**/*.json", "signals/*.json"]).map(f => [f, "json"]),
  ...(fs.existsSync(path.join(ROOT, "workers/api/src/data/bundle.json")) ? [["workers/api/src/data/bundle.json", "json"]] : [])
];

const allowed = (file, s) => ALLOW.find(a => s.includes(a.text) && (!a.files || a.files.some(p => file.startsWith(p))));
const hits = [], used = new Set();
for (const [file, kind] of targets) {
  const raw = fs.readFileSync(path.join(ROOT, file), "utf8");
  const text = kind === "html" ? pageText(raw) : kind === "json" ? jsonText(path.join(ROOT, file)) : raw.replace(/^>.*$/gm, " ").replace(/\[[^\]]*\]\(https?:[^)]*\)/g, " ").replace(/"[^"\n]{3,}"/g, " ").replace(/\u201c[^\u201d\n]{3,}\u201d/g, " ");
  for (const s of sentences(text)) for (const [cat, re] of Object.entries(RULES)) {
    const m = s.match(re); if (!m) continue;
    if (cat === "unattributed" && (ATTRIB.test(s.replace(m[0], "")) || NEG.test(s))) continue;
    if (cat === "advocacy" && TONE_ALLOW.some(a => s.includes(a))) continue;
    const a = allowed(file, s); if (a) { used.add(a.text); continue; }
    hits.push({ cat, file, word: m[0], sentence: s.slice(0, 220) });
  }
}
const by = c => hits.filter(h => h.cat === c).length;
const stale = ALLOW.filter(a => !used.has(a.text));
if (JSON_OUT) { console.log(JSON.stringify({ targets: targets.length, hits, stale_allow: stale.map(a => a.text) }, null, 1)); process.exit(0); }
const summary = `editorial lint: ${targets.length} compiled files; harsh ${by("harsh")}, advocacy ${by("advocacy")}, loaded ${by("loaded")}, unattributed ${by("unattributed")}`;
if (REPORT || hits.length) for (const h of hits) console.log(`${h.cat.padEnd(12)} ${h.file}: "${h.word}" in: ${h.sentence}`);
if (stale.length) console.log(`allowlist entries no longer matched (remove them): ${stale.map(a => JSON.stringify(a.text)).join(", ")}`);
if (REPORT) { console.log(summary); process.exit(0); }
if (hits.length || stale.length) { console.error(`${summary}\nfix: reword in the source file (builder, text module or data), rebuild, rerun; allowlist only a verbatim title or quote, with its reason, in scripts/editorial-allowlist.json`); process.exit(1); }
console.log(`${summary}: no unapproved hits`);
