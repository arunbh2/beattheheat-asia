// Common Shade, the heat economy 1000x brief, Phase 0: an inventory of the economic content the site already holds,
// read from the built Markdown twins and the data blocks (never from memory). Writes audit.json beside it. No claims.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const R = p => fs.readFileSync(path.join(ROOT, p), "utf8"), J = p => JSON.parse(R(p)), has = p => fs.existsSync(path.join(ROOT, p));
const PAGES = ["heat-economy", "heat-economy/flows", "heat-economy/conditions", "heat-economy/businesses", "heat-economy/opportunities", "heat-economy/money",
  "heat-economy/money/opportunities", "heat-economy/money/careers", "paying-for-protection", "paying-when-heat-strikes", "social-protection",
  "rest-without-losing-income", "home-is-also-the-workplace", "care-through-heat", "factory-heat", "market-heat", "cotton-and-heat", "finance", "fund",
  "who-holds-it", "cooling-options", "worked-plans"].filter(p => has(`${p}/index.md`));
// a figure: money with a currency, a percentage, or work time lost
const FIG = /(?:US\$|\$|₹|Rs\.?|INR|BDT|Tk|USD|PKR|NPR|LKR|IDR|PHP|THB|VND|MYR|SGD)\s?[\d.,]+(?:\s?(?:million|billion|trillion|crore|lakh|bn|m|k))?|[\d.,]+\s?(?:million|billion|trillion|crore|lakh)\s?(?:US dollars|dollars|rupees|taka|workdays|work hours|hours|jobs)?|\b\d+(?:\.\d+)?\s?(?:%|per cent)|\b[\d.,]+\s?(?:workdays|work hours|hours of work|labour hours|working hours)/gi;
const MONEY = /US\$|\$|₹|\bRs\b|\b(?:INR|BDT|Tk|USD|PKR|NPR|LKR|IDR|PHP|THB|VND|MYR|SGD)\b|rupee|taka|dollar|crore|lakh/;
const YEAR = /\b(19|20)\d{2}\b/;
const out = { pages: [], figures: [], blocks: {}, solutions: {}, notes: [] };
for (const p of PAGES) {
  const md = R(`${p}/index.md`), lines = md.split("\n");
  let n = 0;
  lines.forEach((ln, i) => { const m = ln.match(FIG); if (!m) return; m.forEach(f => { n++;
    const money = MONEY.test(f), sent = ln.replace(/\s+/g, " ").trim().slice(0, 300);
    out.figures.push({ page: `/${p}/`, figure: f.trim(), money, year_in_line: YEAR.test(ln), source_in_line: /https?:\/\/|Source|\(|,\s?20\d\d\)/.test(ln), line: i + 1, text: sent }); }); });
  out.pages.push({ page: `/${p}/`, bytes: md.length, headings: lines.filter(l => /^#{1,3} /.test(l)).length, figures: n });
}
// data blocks that carry economic content
const LS = J("data/core/LOOP_STAKES.json");
out.blocks.LOOP_STAKES = Object.entries(LS).map(([k, v]) => ({ loop: k, kind: v.kind, n: v.n, where: v.where, by: v.by, has_url: !!v.url }));
const FX = J("data/core/COOL_FX.json"); out.blocks.COOL_FX = FX;
const CR = J("data/core/COOL_REGION.json"); out.blocks.COOL_REGION = { prices: (CR.prices || []).length, returns: (CR.returns || []).length };
const FIN = J("data/core/FINANCE.json"); out.blocks.FINANCE = Object.fromEntries(Object.entries(FIN).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v]));
out.blocks.PLAN_PAYERS = J("data/core/PLAN_PAYERS.json");
const CP = J("data/core/CITY_PROFILES.json");
out.blocks.CITY_COST = CP.map(c => ({ city: c.id, cost: c.cost || null }));
// solutions library: which economic and role fields are filled
const SOL = ["active", "passive", "policy_and_finance"].flatMap(k => { const d = J(`research/2026-10/${k}_solutions.json`); return (d[`${k}_solutions`] || []).map(s => Object.assign({ file: k }, s)); });
const filled = v => v != null && !(typeof v === "string" && /^\s*(not stated|unknown|n\/a|)\s*$/i.test(v)) && !(Array.isArray(v) && !v.length);
const F = ["cost", "lifespan_and_upkeep", "who_acts", "who_pays", "affordability_for_poorest", "energy", "cooling_trap"];
out.solutions = { total: SOL.length, fields: Object.fromEntries(F.map(f => [f, SOL.filter(s => filled(s[f])).length])),
  role_ledger_missing: ["decides", "maintains", "benefits"].map(f => [f, SOL.filter(s => filled(s[f])).length]),
  sample_who_pays: SOL.slice(0, 5).map(s => ({ id: s.id, who_pays: JSON.stringify(s.who_pays).slice(0, 200), upkeep: JSON.stringify(s.lifespan_and_upkeep).slice(0, 200), cost: JSON.stringify(s.cost).slice(0, 200) })) };
// the same figure on more than one page
const byFig = {}; out.figures.filter(f => f.money || /%/.test(f.figure)).forEach(f => { (byFig[f.figure] = byFig[f.figure] || new Set()).add(f.page); });
out.repeated = Object.entries(byFig).filter(([, s]) => s.size > 1).map(([f, s]) => ({ figure: f, pages: [...s] }));
fs.writeFileSync(path.join(__dirname, "audit.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`pages ${out.pages.length}; figures ${out.figures.length} (money ${out.figures.filter(f => f.money).length}; without a year in the line ${out.figures.filter(f => !f.year_in_line).length}); repeated across pages ${out.repeated.length}; solutions ${out.solutions.total}`);
// ---- second pass: cost completeness, a channel by country grid, repeated money in context
const A = JSON.parse(fs.readFileSync(path.join(__dirname, "audit.json"), "utf8"));
const part = k => SOL.filter(s => s.cost && s.cost[k] && (s.cost[k].value != null || s.cost[k].min != null || typeof s.cost[k] === "string")).length;
A.solutions.cost_parts = { upfront: part("upfront"), running: part("running"), upkeep: part("upkeep"), with_year: SOL.filter(s => s.cost && s.cost.year).length, converted_to_usd: SOL.filter(s => s.cost && s.cost.usd).length };
A.solutions.who_pays_commits = SOL.filter(s => s.who_pays && !/no commitment inferred|possible/i.test(s.who_pays.text || "")).length;
const CH = { "work and earnings": /wage|earning|income|productiv|work ?hours|workday|piece|labou?r/i, "health and care": /health|clinic|hospital|illness|care|out-of-pocket/i,
  "household budgets": /household|bill|afford|debt|borrow|spend/i, energy: /electric|power|grid|tariff|outage|peak demand|energy/i, water: /water|tanker/i,
  "food and farming": /crop|farm|livestock|food|harvest|yield/i, "firms and value chains": /factor|supplier|buyer|brand|value chain|garment/i, markets: /market|vendor|vending|trader/i,
  infrastructure: /road|rail|building stock|infrastructure|asset/i, "public finance": /budget|fiscal|ministry|public spending|allocation/i,
  "finance and insurance": /insur|loan|lender|credit|microfinance|bond|payout|parametric/i, macro: /GDP|growth|inflation|migration|remittance/i, "protection economy": /market for|businesses|providers|jobs in/i };
const C = { India: /India|Delhi|Mumbai|Ahmedabad|Kolkata|Chennai|Hyderabad|Bengaluru|Gujarat|Rajasthan|Odisha/, Bangladesh: /Bangladesh|Dhaka/, Pakistan: /Pakistan|Karachi|Sindh|Jacobabad/, Nepal: /Nepal|Kathmandu/, "Sri Lanka": /Sri Lanka|Colombo/,
  Indonesia: /Indonesia|Jakarta/, Philippines: /Philippines|Manila/, Thailand: /Thailand|Bangkok/, "Viet Nam": /Viet ?Nam|Hanoi|Ho Chi Minh/, Malaysia: /Malaysia|Kuala Lumpur/, Singapore: /Singapore/, Cambodia: /Cambodia|Phnom Penh/ };
const grid = {}; Object.keys(CH).forEach(c => { grid[c] = {}; Object.keys(C).forEach(k => grid[c][k] = 0); });
A.figures.forEach(f => Object.entries(CH).forEach(([c, re]) => { if (!re.test(f.text)) return; Object.entries(C).forEach(([k, rc]) => { if (rc.test(f.text)) grid[c][k]++; }); }));
A.channel_grid = grid;
A.repeated_money = A.repeated.filter(r => MONEY.test(r.figure)).map(r => ({ figure: r.figure, uses: A.figures.filter(f => f.figure === r.figure).map(f => ({ page: f.page, text: f.text.slice(0, 220) })) }));
fs.writeFileSync(path.join(__dirname, "audit.json"), JSON.stringify(A, null, 1) + "\n");
console.log("cost parts", JSON.stringify(A.solutions.cost_parts), "who_pays names a committed payer:", A.solutions.who_pays_commits);
