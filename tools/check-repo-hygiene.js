#!/usr/bin/env node
"use strict";
// Common Shade: what must never be in this public repository. Its history is public too, and a Pages exclusion or an ignored
// folder is not private storage, so this runs on every push and pull request (check-all --fast).
//   1 internal working files (prompts, briefs, plans, progress and completion reports, screenshots of tests, key files)
//   2 kinds of credential with a known shape; a finding names the file and line and never prints the value
//   3 personal contact details copied from a source (tools/contact-details.js)
//   4 account and domain set-up notes in the files written for people who maintain the site
//   5 the short documents: present, linked to files that exist, no typed counts in the README
//   6 the workflows: read-only by default, actions pinned to a commit, no secret that is not on the list
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), ROOT = path.join(__dirname, "..");
const contact = require("./contact-details.js");
let bad = 0;
const ok = (c, what, fix, list) => { if (c) return console.log("  ok    " + what); bad++; console.log(`  FAIL  ${what}\n        ${fix}`); (list || []).slice(0, 12).forEach(l => console.log("        " + l)); if (list && list.length > 12) console.log(`        and ${list.length - 12} more`); };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const files = execFileSync("git", ["-c", "core.quotePath=false", "ls-files"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(f => f && fs.existsSync(path.join(ROOT, f)) && fs.statSync(path.join(ROOT, f)).isFile());

// ---- 1. internal working files, by name
const SKILL = /^\.(claude|agents)\/skills\//;   // installed design skills carry their own documents
const INTERNAL = [
  [/(^|\/)[^/]*(completion-report|build_brief|build-brief|review-route)[^/]*\.(md|txt|docx|pdf)$/i, "a report or brief about a piece of work"],
  [/(^|\/)(progress|handover|plan|prompt|proposal|runbook|todo)\.(md|txt)$/i, "working notes"],
  [/(^|\/)phase-\d[^/]*(report|prompt|recommendations|capabilities)[^/]*\.(md|txt)$/i, "working notes for a phase"],
  [/^briefs\/[^/]+\.(md|txt)$/i, "a prompt or brief", /^briefs\/index\.md$/],
  [/(^|\/)[^/]*(-|_)(prompt|handover)\.(md|txt)$/i, "a prompt or handover"],
  [/(^|\/)[^/]*draft-as-shared\.md$/i, "a draft someone shared"],
  [/^(shots|screenshots?)[^/]*\/|^[^/]+\.(png|jpe?g|pdf)$/i, "a test screenshot"],
  [/(^|\/)(\.env(\.[\w-]+)?|\.dev\.vars|id_(rsa|ed25519)|credentials\.json|settings\.local\.json|\.npmrc|\.netrc)$|\.(pem|p12|pfx|key|kdbx|zone)$/i, "a key, account or zone file", /\.env\.example$/]
];
const internal = f => SKILL.test(f) ? null : (INTERNAL.find(([re, , but]) => re.test(f) && !(but && but.test(f))) || [])[1];

// ---- 2. credentials with a known shape. The names of secrets, and placeholders, are not credentials
const SECRET = [["a private key", /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY(?: BLOCK)?-----\s*[A-Za-z0-9+/=\\]/], ["a GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/],
  ["an Anthropic or OpenAI key", /\bsk-(?:ant-|proj-)?[A-Za-z0-9]{2,}[A-Za-z0-9_-]{28,}\b/], ["an AWS key", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/], ["a Google key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["a Slack token", /\bxox[abprs]-[0-9A-Za-z-]{20,}/], ["a signed token", /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{20,}/], ["a Cloudflare token", /\bcf(?:ut|at|k)_[A-Za-z0-9]{40,}\b/],
  ["a value given to a key, token or password", /\b(?:api[_-]?(?:key|token)|access[_-]?token|auth[_-]?token|client[_-]?secret|password|passwd)["']?\s*[:=]\s*["'](?=[^"']*\d)(?=[^"']*[a-z])[A-Za-z0-9+/_-]{24,}["']/i]];
const secrets = s => SECRET.filter(([, re]) => re.test(s)).map(([n]) => n);

// ---- 4. set-up notes that belong in private storage
const SETUP = /\b(godaddy|registrar|nameservers?|recovery codes?|one-time codes?)\b/i;
const NOTES = f => /^(docs\/|\.github\/|workers\/|[A-Z]+\.md$|_config\.yml$)/.test(f) && /\.(md|yml|toml)$/.test(f);

// ---- the rules, on made-up examples first, put together here so that no example is itself a finding
{
  const j = (...a) => a.join(""), A = "abcdefghij0123456789";
  const wrong = [];
  for (const f of ["PHASE-9-COMPLETION-REPORT.md", "research/x/PLAN.md", "briefs/new-prompt.md", "shots-x/a.png", ".env", "a/server.pem", "research/x/HANDOVER.md"]) if (!internal(f)) wrong.push("missed " + f);
  for (const f of ["briefs/index.md", "briefs/heat-ready-social-security/index.md", "docs/README.md", "plan/index.md", "research/x/README.md", "share/card.png", ".claude/skills/x/PLAN.md"]) if (internal(f)) wrong.push("flagged " + f);
  for (const s of [j("gh", "p_", A, A), j("sk-", "ant-api03-", A, A), j("AK", "IA", "ABCDEFGH12345678"), j("api_key = '", A, A, "'"), j("-----BEGIN ", "PRIVATE KEY-----\nMII")]) if (!secrets(s).length) wrong.push("missed a made-up credential");
  for (const s of ["CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}", "api_key = 'your-api-key-goes-here-please'", "sk-ant-..."]) if (secrets(s).length) wrong.push("flagged " + s);
  const m = j("write to press.officer", "@", "agency.org or Tel: +91 98", "765 43210, 2024");
  if (/agency|765/.test(contact.strip(m)) || !/2024/.test(contact.strip(m))) wrong.push("contact details are not stripped as they were");
  for (const s of ["hello@beattheheat.asia", "a@example.com", "15.59 billion workdays, 1,190 deaths, 2014-2019, 33.12 +2.4"]) if (contact.strip(s) !== s) wrong.push("stripped " + s);
  ok(!wrong.length, "the rules catch the made-up examples and leave ordinary text alone", "a rule in this file or in tools/contact-details.js has changed its meaning", wrong);
}

const found = files.map(f => [f, internal(f)]).filter(x => x[1]);
ok(!found.length, "no internal working file is tracked", "keep it in private storage outside this repository, then `git rm --cached` it here. If it is a public record, give it a name that says so", found.map(([f, w]) => `${f}: ${w}`));

// addresses kept on purpose, with the reason
const KEPT = [[SKILL, "examples in installed skills"], [/^(data\/inbox\/2026-12-heat-reports-2\/(sources|link-check)|research\/2026-12\/heat-reports\/refs-wef)\.json$/, "an institution's own office line, inside a reference exactly as the report prints it"]];
const TEXT = /\.(json|jsonl|txt|md|csv|tsv|js|mjs|cjs|ts|py|sh|html|xml|yml|yaml|toml|css|svg|ics|webmanifest|ttl|jsonld)$|(^|\/)[^./]+$/;
const sec = [], per = [], set = [];
for (const f of files.filter(f => TEXT.test(f))) {
  const s = read(f);
  if (secrets(s).length && !SKILL.test(f)) s.split("\n").forEach((l, i) => secrets(l).forEach(n => sec.push(`${f}:${i + 1}: ${n}`)));
  if (/@|\+\d|[[(]at[\])]|tel|phone|mob|fax|whatsapp/i.test(s) && !KEPT.some(([re]) => re.test(f))) { const c = contact.find(s); if (c.addresses || c.numbers) per.push(`${f}: ${c.addresses} address(es), ${c.numbers} phone number(s)`); }
  if (NOTES(f) && SETUP.test(s)) s.split("\n").forEach((l, i) => { const m = l.match(SETUP); if (m) set.push(`${f}:${i + 1}: "${m[0]}"`); });
}
ok(!sec.length, "nothing looks like a credential", "revoke it first at the service that issued it, then remove it: deleting it here does not take it out of Git history", sec);
ok(!per.length, "no personal contact details", "take them out: `node tools/contact-details.js --write` does it for source excerpts; edit any other file at its source", per);
ok(!set.length, "no account or domain set-up notes in the maintainers' files", "describe what the code needs, not who holds the account; steps for the owner belong in private storage", set);

// ---- 5. the short documents
const DOCS = ["README.md", "CONTRIBUTING.md", "SECURITY.md", "CLAUDE.md", "AGENTS.md", "docs/README.md"], gone = [];
for (const f of [...DOCS, ...files.filter(f => /^docs\/.*\.md$/.test(f) && !DOCS.includes(f))]) {
  if (!files.includes(f)) { gone.push(`${f} is missing`); continue; }
  const s = read(f).replace(/```[\s\S]*?```/g, "");
  for (const m of s.replace(/`[^`\n]*`/g, "").matchAll(/\]\((?!https?:|mailto:|#|\/)([^)\s#]+)/g)) if (!fs.existsSync(path.join(ROOT, path.dirname(f), m[1]))) gone.push(`${f} links to ${m[1]}`);
  for (const m of s.matchAll(/`((?:docs|research|tools|data|scripts|workers)\/[\w./-]+\.(?:md|js|mjs|json|py|css|csv))`/g)) if (!fs.existsSync(path.join(ROOT, m[1])) && !/YYYY|XXXX/.test(m[1])) gone.push(`${f} names ${m[1]}`);
}
ok(!gone.length, "every document is there, and every file it names exists", "correct the name or the link in the document", gone);
const readme = read("README.md"), words = readme.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
const typed = [...readme.matchAll(/\b\d[\d,]*\+?\s+(?:solutions?|cities|studies|sources|countries|pages|records|organisations|cycles|actions|tools)\b/gi)].map(m => m[0]);
ok(!typed.length && words <= 900, "the README gives no typed counts and stays short", `counts go out of date: link to the page that calculates them. The README has ${words} words (at most 900)`, typed);

// ---- 6. workflows
const SECRETS = new Set(["GITHUB_TOKEN", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", "OPENALEX_API_KEY", "RELIEFWEB_APPNAME"]), wf = [];
for (const f of files.filter(f => /^\.github\/workflows\/.*\.ya?ml$/.test(f))) {
  const s = read(f);
  if (!/^permissions:/m.test(s)) wf.push(`${f}: no top-level permissions`);
  if (/permissions:\s*write-all/.test(s)) wf.push(`${f}: write-all`);
  if (/pull_request_target/.test(s)) wf.push(`${f}: pull_request_target runs with write access on code from a fork`);
  for (const m of s.matchAll(/uses:\s*([^\s#]+)/g)) if (!m[1].startsWith("./") && !/@[0-9a-f]{40}$/.test(m[1])) wf.push(`${f}: ${m[1]} is not pinned to a commit`);
  for (const m of s.matchAll(/secrets\.(\w+)/g)) if (!SECRETS.has(m[1])) wf.push(`${f}: secret ${m[1]} is not on the list in this file`);
}
ok(!wf.length, "workflows name their permissions, pin their actions and use only the listed secrets", "see the first lines of .github/workflows/check-data.yml for the pattern", wf);
console.log(bad ? `\nrepository hygiene: ${bad} problem(s)` : "\nrepository hygiene: all good"); process.exit(bad ? 1 : 0);
