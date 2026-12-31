"use strict";
// Common Shade: takes personal contact details out of text copied from a source. A source page or report often ends with
// a press officer's address or an officer's mobile number. None is evidence, and this repository is public, so
// tools/verify-inbox.js passes every excerpt through strip() before it is saved, and tools/check-repo-hygiene.js uses
// find() to fail when one is committed.
//   node tools/contact-details.js            count what is left, by file        --write   strip it where it is found
const EMAIL = /[A-Za-z0-9][A-Za-z0-9._%+-]*(?:@|(?:\s?@\s?|\s?[[(]at[\])]\s?)(?=[\w.-]+\.(?:com|org|net|edu|gov|int|in|bd|np|pk|lk|th|vn|id|ph|sg|my|uk|ch|fr|de|eu)\b))[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/gi;
// a number is a phone number only with a country code, or after a word that says so; other runs of digits are data
const PHONE = /(?<![\w./=%-])\+\d{1,3}[\s().-]{0,2}\d(?:[\s().-]{0,2}\d){6,11}(?![\w%])/g;
const SAID = /(?<![\w/-])((?:mob(?:ile)?|cell|tel(?:ephone)?|phone|ph|contact(?: no)?|whatsapp|fax)\b\.?\s*(?:no|number|nos)?\.?\s*[:\-–]?\s*)(\(?0?\d(?:[\s()/.-]{0,2}\d){7,12})(?![\w%])/gi;
// addresses that belong to no person: the site's own, and the placeholders reserved for examples
const FINE = /@(?:[\w-]+\.)*(?:beattheheat\.asia|commonshade\.asia|example\.(?:com|org|net|edu)|users\.noreply\.github\.com|noreply\.github\.com|anthropic\.com|github\.com)$/i;
const MARK = "[address removed]", NUM = "[number removed]";
// the name of a press contact goes with the address it stood beside
const NAMED = /\b((?:media|press) (?:contact|enquiries)s?:?\s*)\p{Lu}[\p{L}'’-]+(?:\s\p{Lu}[\p{L}.'’-]*){1,3}(?=,?\s*\[(?:address|number) removed\])/giu;
const strip = s => String(s).replace(EMAIL, m => FINE.test(m) ? m : MARK).replace(PHONE, NUM).replace(SAID, (m, a) => a + NUM).replace(NAMED, "$1[name removed]");
const find = s => ({ addresses: (s.match(EMAIL) || []).filter(m => !FINE.test(m)).length, numbers: (s.match(PHONE) || []).length + (s.match(SAID) || []).length });
module.exports = { strip, find, MARK, NUM };

if (require.main === module) {
  const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), ROOT = path.join(__dirname, "..");
  const files = execFileSync("git", ["-c", "core.quotePath=false", "ls-files"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(f => /\.(json|txt|md|csv|js|ts|html|xml|yml)$/.test(f) && fs.existsSync(path.join(ROOT, f)));
  const WRITE = process.argv.includes("--write");
  let a = 0, n = 0;
  for (const f of files) {
    const s = fs.readFileSync(path.join(ROOT, f), "utf8"), c = find(s); if (!c.addresses && !c.numbers && !(WRITE && strip(s) !== s)) continue;
    a += c.addresses; n += c.numbers; console.log(`${c.addresses} address(es), ${c.numbers} number(s)  ${f}`);
    if (WRITE && /^(data\/inbox\/.*_excerpts\.json|research\/.*(excerpts?.*\.json|hap-text\/.*\.txt))$/.test(f)) fs.writeFileSync(path.join(ROOT, f), strip(s));
  }
  console.log(`${a} address(es) and ${n} number(s)`);
}
