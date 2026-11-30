// Common Shade: the formal, rights-based terms for disability used in the site's own words (the owner's decision,
// 30 November 2026, following usage in the UN Convention on the Rights of Persons with Disabilities and in policy,
// legal and disability-inclusive development work). One list, used by:
//   node tools/disability-terms.js --apply <files...>   rewrite the site's own words in those files
//   tools/check-disability.js                            fail if an older term returns in the site's own words
// Study titles, the exact terms a source check matched, and quoted passages from documents keep their original words.
"use strict";
// [pattern, replacement], applied in order; replacements keep a leading capital
const MAP = [
  [/\bDeaf and hard of hearing people\b/g, "persons with hearing disabilities"],
  [/\bDeaf, blind and intellectually disabled people\b/g, "persons with hearing, visual and intellectual disabilities"],
  [/\b[Dd]eaf and non-literate vendors\b/g, "vendors with hearing disabilities and vendors who cannot read"],
  [/\b[Dd]eaf and disabled vendors\b/g, "vendors with hearing disabilities or other disabilities"],
  [/\b[Dd]eaf, disabled, migrant and transgender vendors\b/g, "vendors with hearing disabilities or other disabilities, migrant vendors and transgender vendors"],
  [/\bA street vendor who is deaf\b/g, "A street vendor with a hearing disability"],
  [/\b[Dd]eaf people\b/g, "persons with hearing disabilities"],
  [/\bare deaf\b/g, "have hearing disabilities"],
  [/\bis deaf\b/g, "has a hearing disability"],
  [/\bblind and low-vision people\b/g, "persons with visual disabilities"],
  [/\bmany blind people\b/g, "many persons with visual disabilities"],
  [/\bblind people\b/g, "persons with visual disabilities"],
  [/\b[Pp]eople with physical and mobility impairments\b/g, "persons with physical disabilities"],
  [/\b[Pp]eople with mobility impairments\b/g, "persons with physical disabilities"],
  [/\b[Pp]eople with mobility disabilities\b/g, "persons with physical disabilities"],
  [/\bpeople with limited mobility\b/g, "persons with physical disabilities"],
  [/\b[Pp]eople who use wheelchairs\b/g, "persons who use wheelchairs"],
  [/\bwheelchair users\b/g, "persons who use wheelchairs"],
  [/\b[Pp]eople with intellectual and developmental disabilities\b/g, "persons with intellectual and developmental disabilities"],
  [/\b[Pp]eople with intellectual disabilities\b/g, "persons with intellectual disabilities"],
  [/\b[Pp]eople with psychosocial disabilities\b/g, "persons with psychosocial disabilities"],
  [/\bolder, ill and disabled people\b/g, "older persons, people who are ill and persons with disabilities"],
  [/\bolder and disabled people\b/g, "older persons and persons with disabilities"],
  [/\bolder disabled people\b/g, "older persons with disabilities"],
  [/\bwomen, older and disabled people\b/g, "women, older persons, persons with disabilities"],
  [/\bdisabled and housebound older people\b/g, "persons with disabilities and housebound older persons"],
  [/\bdisabled informal workers\b/g, "informal workers with disabilities"],
  [/\b[Dd]isabled (workers|children|tenants|readers|residents|reviewers?|vendors)\b/g, (m, n) => `${n} with disabilities`],
  [/\b[Dd]isabled people's\b/g, "persons with disabilities'"],
  [/\b[Dd]isabled people’s\b/g, "persons with disabilities’"],
  [/\b[Dd]isabled people\b/g, "persons with disabilities"],
  [/\ba disabled person\b/g, "a person with a disability"],
  [/\b[Dd]isabled person\b/g, "person with a disability"],
  [/\b[Pp]eople with a disability\b/g, "persons with a disability"],
  [/\b[Pp]eople with disabilities\b/g, "persons with disabilities"],
];
// what the check refuses in the site's own words
const OLD = /\b([Dd]eaf people|blind people|[Dd]isabled people|disabled (workers|children|tenants|vendors)|wheelchair users|[Pp]eople with (a )?disabilit(y|ies)|people with (physical and )?mobility impairments)\b/;
const cap = (orig, rep) => /^[A-Z]/.test(orig) && /^[a-z]/.test(rep) ? rep[0].toUpperCase() + rep.slice(1) : rep;
const apply = s => MAP.reduce((t, [re, r]) => t.replace(new RegExp(re.source, "gi"), (m, ...g) => cap(m, typeof r === "function" ? r(m, ...g) : r)), s);
// study titles, source-check terms and quoted passages keep their words: they are masked before the rewrite
const KEEP = /(\b(?:title|expect|terms|journal)\s*:\s*|"(?:title|expect|terms|quote|excerpt|passage|label)"\s*:\s*)("(?:[^"\\]|\\.)*"|\[[^\]]*\])/g;
const applyFile = text => { const held = []; const masked = text.replace(KEEP, (m) => { held.push(m); return `\u0000${held.length - 1}\u0000`; });
  return apply(masked).replace(/\u0000(\d+)\u0000/g, (m, i) => held[+i]); };
module.exports = { MAP, OLD, apply, applyFile };
if (require.main === module && process.argv[2] === "--apply") {
  const fs = require("fs");
  for (const f of process.argv.slice(3)) { const a = fs.readFileSync(f, "utf8"), b = applyFile(a); if (a !== b) { fs.writeFileSync(f, b); console.log("rewrote", f); } }
}
