// The words of "Can the money reach the right people in time?" (/when-the-rains-fail/money-in-time/) and its sheet; "Who can
// act?" has its own words in tools/who-can-act-text.js. The family, dates and amounts are made up. F is the scenario that
// core.js family() turns into dated entries; F.v changes when an amount does, and D's downloads can name what they were made with.
"use strict";
const URL = "/when-the-rains-fail/money-in-time/", ACT = "/when-the-rains-fail/who-can-act/";
const PAGE = {
  title: "Can the money reach the right people in time?",
  desc: "A made-up family’s money, month by month, through two dry seasons: what came in, what was owed on which day, and what help changes when it’s late.",
  lede: "Enough money in the year can still be too little on the day the bill falls due.",
  not: "The family and every amount here are made up. Nothing on this page is advice to borrow, sell or wait, and it can’t tell anyone what they’re owed.",
  priv: "What you type stays on this page and goes when you leave. Please don’t enter a real family’s figures.",
  startH: "Where would you like to start?",
  start: [["A family’s money", "Follow one made-up family through two dry seasons and the planting between them.", "#one-bill", "See what one late payment does"], ["A village’s bill", "A committee has a leaking tank, a feed order, a food business or a pump to pay for. Which part is missing, and who could provide it?", ACT, "Find out who can act"]]
};
const TIME = {
  h: "One bill, one late payment", lede: "The family has ₹5,000. A bill of ₹12,000 is due on 10 April. ₹8,000 of milk and wage money comes on 5 May.",
  ex: { open: "5000", bill: "12000", billOn: "2027-04-10", money: "8000", moneyOn: "2027-05-05" }, early: "2027-04-05",
  f: [["open", "Money in hand (₹)"], ["bill", "The bill (₹)"], ["billOn", "Bill due on"], ["money", "Money coming in (₹)"], ["moneyOn", "It arrives on"]],
  cols: ["", "The money comes after the bill", "The money comes first"], now: "Your dates",
  rows: { short: "Missing on the day the bill is due", days: "How long until the money comes", close: "Left at the end, if both are paid in full" },
  none: "Nothing", daysN: "{n} days", noWait: "No wait",
  why: "The same money and the same bill leave ₹1,000 in both. Only the dates differ, and one of them leaves the family ₹7,000 short on the day.",
  owedH: "Short isn’t the same as minus", owed: "Nobody can pay with money they don’t have. A sum of −₹7,000 only says how much would have to come from somewhere else. If nothing does, the family still holds ₹{cash} and owes ₹{owed}. When the ₹{money} arrives they have ₹{later}, and can pay then, if the shopkeeper waits and adds nothing.",
  owedNo: "If nothing else comes, the bill can’t be paid in full even then: ₹{still} would still be owed.",
  ways: "The gap might be met by a shop that waits, a relative, savings, a loan or an earlier payment. Each has its own cost, and we don’t say which to choose.",
  early1: "Bring the payment forward", back: "Back to the example", swap: "Money and a bill on the same day count as in time."
};
const PRESS = {
  h: "What stopped, what cost more, what arrived", lede: "Four dry months, February to May 2027. Three kinds of money that didn’t come in, two that went out, and help that may or may not have reached the family.",
  ex: { from: "2027-02-01", to: "2027-05-31", crop: "35000", milk: "12000", wages: "15000", fodder: "8000", water: "4000", net: "no", same: "yes", aid: "25000", aidIs: "promised", aidOn: "2027-04-15" },
  less: "Less came in than in an ordinary year", more: "More went out than in an ordinary year",
  f: { crop: "Crop money (₹ less)", milk: "Milk money (₹ less)", wages: "Wages, earned apart from these (₹ less)", fodder: "Animal feed (₹ more)", water: "Water (₹ more)" }, from: "From", to: "To",
  net: "Does the milk figure already take off the extra feed?", netO: [["no", "No, it’s only milk money"], ["yes", "Yes, the feed is already in it"], ["unknown", "Nobody is sure"]],
  same: "Are all five about these same months, with nothing else counted twice?", sameO: [["yes", "Yes"], ["unknown", "Nobody is sure"]],
  aid: "Help (₹)", aidIs: "The help is", aidO: [["promised", "Promised"], ["received", "In the family’s hands"], ["none", "None"], ["unknown", "Nobody is sure"]], aidOn: "It arrived on",
  out: { less: "Less came in", more: "More went out", gross: "Pressure on the family’s cash", aid: "Help that arrived", left: "Still not covered" },
  aidSay: { promised: "The help is a promise. Until it arrives it covers nothing, so the figure stays where it was.", outside: "The help arrived outside these months, so it isn’t counted in them.", amount: "Give the amount of the help, or choose “None”.", date: "Give the day the help arrived.", unknown: "Nobody is sure the help arrived, so it isn’t counted.", received: "", none: "" },
  twice: "The feed was already inside the milk figure, so it’s counted once.", extra: "The help came to {n} more than this gap. That doesn’t make it wrong: these five lines aren’t everything a family lives on.",
  why: { blank: "No total yet: {k} is blank. Write 0 only if there really was none.", number: "No total: {k} isn’t a plain amount. Write a fall as an ordinary number, without a minus.", dates: "No total: check the two dates.", net: "No total. If the feed may be inside the milk figure, adding both could count it twice. Ask how the milk figure was worked out.", same: "No total. These may be about different months, or the same money twice. Settle that first." },
  tab: ["What we know", "Pressure on cash", "Not covered"], tabRows: [["No help", { aidIs: "none" }], ["₹25,000 promised", { aidIs: "promised" }], ["₹25,000 in hand by 15 April", { aidIs: "received" }], ["The same, with the feed already inside the milk figure", { net: "yes", aidIs: "received" }], ["Nobody knows how the milk figure was made", { net: "unknown" }]], held: "No total",
  not: "It isn’t a measured loss, a return or a claim. It doesn’t say that heat or drought caused the difference: a price, an illness or a planned sale could be part of it."
};
// 15 months from March 2027. Index 0 is March 2027; dry = the months the "dry months" choices change
const F = { v: "family-1", from: "2027-03-01", months: 15, open: 6000, dry: [0, 1, 2, 3, 11, 12, 13, 14], usualMilk: 5000,
  living: 9000, wages: [5000, 4000, 3000, 6000, 6000, 5000, 4000, 7000, 8000, 5000, 5000, 4500, 4000, 3000, 3000], milk: [4000, 3000, 2500, 3000, 4000, 5000, 5000, 5000, 5000, 5000, 4500, 4000, 3500, 2500, 2000],
  fodder: [1500, 3000, 3000, 1000, 0, 0, 0, 0, 0, 0, 500, 1000, 2000, 3000, 3000], water: [0, 1000, 1500, 500, 0, 0, 0, 0, 0, 0, 0, 0, 500, 1000, 1500], grown: [0, 0, 0, 0, 0, 0, 0, 2000, 3000, 2000, 1000, 1000, 0, 0, 0],
  hours: [40, 60, 75, 45, 15, 15, 15, 15, 15, 15, 20, 30, 45, 65, 80], animal: 25000,
  once: [{ id: "seed", kind: "extra", at: 3, d: 8, n: 9000 }, { id: "crop", kind: "earned", at: 8, d: 20, n: 34000 }],
  plans: [
    { id: "none", t: "No help", say: "The family sells the milk animal at the end of May 2027 and borrows ₹10,000 for seed in June. It pays back ₹10,000 and ₹1,500 in charges after the harvest.", sells: 2, cash: 0, once: [{ id: "lent", kind: "loan", at: 3, d: 6, n: 10000 }, { id: "back", kind: "repay", at: 8, d: 25, n: 10000 }, { id: "fee", kind: "fee", at: 8, d: 25, n: 1500 }], who: "Whoever in the family can sell the animal. Ask who that is.", goes: "Milk money stops for good. A sold animal and a loan bring cash once; neither is earnings.", pays: "Nothing to run. Buying an animal back isn’t in the figures.", alt: "Ask whether the sale can wait, and what that would cost." },
    { id: "cash", t: "Money now", say: "₹25,000 is due in April 2027. The family keeps the animal.", cash: 25000, cashAt: 1, who: "The person whose account it reaches. That may not be the person who buys the feed.", goes: "It’s paid once. Nothing repeats in the second dry season.", pays: "No running cost for the family.", alt: "Half now and half at planting." },
    { id: "asset", t: "Keep the animal fed", say: "Feed arrives in April and May 2027, and no money changes hands. The family pays ₹300 a month to carry it home.", cash: 0, feed: [1, 2], carry: 300, who: "Whoever runs the feed store decides who gets how much.", goes: "The feed isn’t repeated in the second dry season unless someone pays for it again.", pays: "The store, transport and spoiled feed. Someone has to pay for these each year.", alt: "Fewer animals fed for longer, if the family and a veterinary officer agree." },
    { id: "both", t: "Some money, some feed", say: "₹12,000 is due in April 2027, and feed arrives in May.", cash: 12000, cashAt: 1, feed: [2], carry: 300, who: "Two offices, perhaps two people in the family.", goes: "Two things can each be late. The money is paid once.", pays: "The store and transport, as with feed alone.", alt: "Whichever of the two can come sooner." } ]
};
const YEAR = {
  h: "Two dry seasons and the planting between", lede: "The same made-up family from March 2027 to May 2028. Choose what happens, and see which months can’t be paid for.",
  plan: "What happens", late: "The help comes", lateO: [["0", "On time"], ["1", "A month late"], ["2", "Two months late"], ["3", "Three months late"]], milk: "Milk money in the dry months", milkO: [["0.5", "Half of the example"], ["1", "As in the example"], ["1.25", "A quarter more"]], crop: "Crop money in November", cropO: [["0", "The crop fails"], ["0.5", "Half of the example"], ["1", "As in the example"]],
  chart: "Money at the end of each month", chartNote: "Each letter is a month, from March 2027 to May 2028. Below the line is money the family doesn’t have. It’s the running total of what couldn’t be paid, if nobody adds a charge for waiting.", tableH: "Every month, in rupees",
  cols: ["Month", "Start", "Earned", "Help received", "Sold or borrowed", "Living costs", "Extra costs", "Paid back, with charges", "End", "Couldn’t be paid"], hoursH: "And what isn’t money",
  hours: "Fetching water and feed took {a} hours in April and May 2027 and {b} hours in April and May 2028. Those hours aren’t given a price, and neither is a missed school day, an illness or a night without sleep.",
  grown: "The family also ate about ₹{n} worth of its own grain over the fifteen months. It’s worth having and it isn’t cash, so it’s left out of the totals.", kept: "Milk money was ₹{n} less than in ordinary months. That’s already in the smaller “Earned” figures, so it isn’t taken off again.", fed: "Feed worth ₹{n} arrived. It’s a cost the family didn’t have, not money it received.",
  head: { ok: "In this version every month can be paid for.", short: "{n} of the 15 months can’t be paid for. The hardest is {m}, short by {x}." }, end: "At the end of May 2028: {x}.", endShort: "At the end of May 2028 the family still owes {x}.",
  cmpH: "The four side by side", cmpLede: "With the choices made above. No row wins: they cost different people different things.", cmp: ["", "Months that can’t be paid for", "Hardest month", "End of May 2028", "What stops", "Who decides", "Who keeps paying", "Another way to try"],
  second: "None of the four is paid again in the second dry season, so look at April and May 2028 in each. A plan that carries a family through one dry season hasn’t shown it can do the same twice.",
  not: "No plan here is given credit for working. Help changes only the money or feed that arrives; it never raises what the family earns."
};
const WORDS = { h: "What each word means here", lede: "The same rules are in the download.", rows: [
  ["earned", "Earned", "Money for milk, crops or work, on the day it arrives.", "in"], ["aid", "Help received", "A payment that has reached the family. A smaller cost isn’t a payment.", "in"], ["promise", "Promised", "Said or approved, not yet received. Shown, never counted.", "not counted"], ["sale", "An animal sold", "Cash once. The milk stops, so it isn’t an improvement.", "in, kept apart from earnings"], ["loan", "Borrowed", "Money to give back. It fills a gap and isn’t income.", "in, kept apart from earnings"], ["repay", "Loan paid back", "The part that lowers what is owed.", "out, not a cost"], ["fee", "Interest and charges", "The price of borrowing, counted apart from the loan itself.", "out, a cost"], ["draw", "Taken from or put into savings", "The family’s own money, moved.", "in or out, neither earned nor spent"], ["living", "Living costs", "What an ordinary month costs.", "out"], ["extra", "Extra costs", "Feed, water and seed beyond that.", "out"], ["lost", "Money not earned", "Less than an ordinary month. Already inside a smaller “Earned”.", "not counted again"], ["grown", "Grown and eaten", "Food from the family’s own field.", "not cash"], ["kind", "Feed or goods received", "A cost the family didn’t have.", "not cash"], ["hours", "Hours", "Time, in hours a month. Never turned into rupees.", "not money"] ],
  sums: [["Money at the end of a month", "money at the start + everything in − everything out"], ["Couldn’t be paid", "how far the end of the month is below zero"], ["Missing on the day", "the bill − money in hand − money that came on or before that day; never below zero"], ["Pressure on cash", "less came in + more went out − anything counted twice"], ["Not covered", "pressure on cash − help that arrived in those months; never below zero"]],
  round: "Whole rupees. A blank stops the sum; it’s never read as zero." };
const UI = { print: "Print what’s on screen", csv: "Download these figures (CSV)", reset: "Clear my changes", made: "Made-up example", yours: "Your own what-if figures, not a record", csvNote: "The file says which figures are made up and lists the rules.", bad: { blank: "Fill in all five boxes. A blank isn’t a zero.", number: "Use plain amounts, zero or more.", dates: "Check the two dates." }, cleared: "Back to the made-up example.", file: "made-up-family-money.csv" };
const LIMIT = { h: "What this page can’t do", p: ["It’s built from one invented family. It doesn’t say what families in any place earn, owe or lose.", "It doesn’t say what caused a shortfall. Drought, heat, a price or an illness can all be in the same figure.", "It isn’t a debt check, a loan offer or a test for any scheme.", "No family, bank or field worker has tried it yet."] };
const EV = { h: "What public sources say about late money", keys: ["work:nrega", "work:insure", "campBills", "feedSilage", "loans", "rain:debt"] };
const SHEET = { slug: "money-by-the-month", title: "Money by the month", for: "A blank page for a family’s own use, or a training exercise with made-up figures", lede: "It stays with whoever fills it in. Nobody needs to see it, and leaving a box empty is fine.",
  cols: ["Month", "In hand at the start", "Earned", "Help that arrived", "Borrowed, or something sold", "Everyday costs", "Extra costs", "Loan and interest paid", "In hand at the end"],
  asks: ["Which bill comes first, and on what day?", "What has been promised but hasn’t come? Who could say when?", "What is owed, to whom, and does waiting add to it?", "What did it take that isn’t money: hours, sleep, school, health?"] };
module.exports = { URL, ACT, PAGE, TIME, PRESS, F, YEAR, WORDS, UI, LIMIT, EV, SHEET };
