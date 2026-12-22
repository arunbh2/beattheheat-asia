// Common Shade: the words that sit beside the drawings on /story/. Facts come from the site's checked data (the builder
// reads them by id); what is written here is caption, question or a labelled reading. An illustrative scene says so.
"use strict";
module.exports = {
  street: {
    alt: "An illustrative street in the afternoon. A bus shelter's roof throws its shadow to the right, across a water point, while five people wait for the bus in the sun on its left. A market awning's shadow stops just short of the first of them. A clinic door stands in the sun, with two people waiting outside.",
    control: "Move the sun", label: "Illustrative scene, looking north. The shadows are worked out from the sun's angle and are not measurements.",
    hours: {
      9: ["9 in the morning", "At nine, the roof shades the queue. Anyone checking now would say the shelter works."],
      12: ["Noon", "At noon, the shade sits under the roof. There is room on one bench."],
      15: ["3 in the afternoon", "At three, the same roof shades an empty patch of pavement. The queue is in the sun."]
    }
  },
  // four of the eight moments already in the day (HEATWAVE_DAY), each answering the same three questions
  day: {
    head: ["Where are we?", "What becomes harder?", "What choice is available?"],
    note: "Four moments, four places, each on its own local clock. They are illustrative composites, not one observed day. All eight hours, with their facts and sources, are in the full day.",
    at: {
      "02:00": { art: "room", hour: "2 in the morning", where: "A tin-roofed room in Dhaka", harder: "Sleep. The room is still holding the day's heat.", choice: "Very little: the shift starts at seven, rested or not.", alt: "A person sits up in bed under a glowing tin roof at night, a hand to their head." },
      "13:00": { art: "rider", hour: "1 in the afternoon", where: "A road in Jakarta", harder: "Riding on, with no shade between orders.", choice: "Rest and lose the fee, or keep riding.", alt: "A delivery rider on a motorbike on an open road under a high sun. The only strip of shade is off to one side." },
      "15:00": { art: "ward", hour: "3 in the afternoon", where: "A district clinic as the grid gives way", harder: "Keeping patients cool as heat cases arrive.", choice: "Only what was arranged before the power failed.", alt: "A clinic room with a still ceiling fan and a dead fuse box. A health worker turns from one person lying down to two waiting." },
      "18:00": { art: "vendor", hour: "6 in the evening", where: "A food stall in Bangkok", harder: "Paying for spoiled stock and last week's treatment.", choice: "Work longer tomorrow, in the same heat.", alt: "A street food vendor at a cart at dusk, reading a long bill, with spoiled stock on both sides." }
    }
  },
  loop: {
    id: "poverty", breakAt: "heatrules", title: "One cycle, worked through",
    parts: ["Cause", "Consequence", "Feedback", "Where it could break"],
    cause: "A worker paid by the day keeps going, because stopping loses the day's income.",
    consequence: "Working on through dangerous heat brings heat exhaustion, or worse.",
    feedback: "Illness takes more days of pay. Next time, stopping costs even more.",
    proposal: "A proposed action, not a result: whether it breaks the cycle depends on the breaks being paid and used."
  },
  horizons: [
    ["#heat-now", "Reported now", "Today's readings in each city, with the hour they were taken."],
    ["#city", "Known about a place", "Plans, cycles and who is hit hardest, city by city."],
    ["#heatwaves", "Learned from the past", "Ten heatwaves, and what changed after them."]
  ],
  reading: { city: "colombo", loop: "poverty", question: "wait", k: "One city, read closely", known: "What a source reports", plan: "Heat plan", next: "What to ask there", go: "Read the Colombo page" },
  chron: { note: "Evenly spaced, in order. The marks are all the same size, because the records behind them do not count deaths in the same way." },
  changed: {
    growth: "g-ahmedabad-range", k: "What changed here", title: "A famous number, now with its range.",
    text: "This site used to give one figure for the deaths avoided each year after Ahmedabad's plan: 1,190. The study's own range runs from 162 to 2,218, and it did not rule out other causes. The figure now travels with its range.",
    go: ["Read the correction", "/corrections/"], src: ["Hess and others, 2018", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6236972/"]
  },
  queue: { h: "The shade misses the queue. What would it take to change that?", p: "Take that back to the street. Someone would have to notice it at three in the afternoon, be allowed to act, pay for the change, and come back to see whether anyone stands there.", alt: "The same bus shelter at three in the afternoon. Its shadow falls to the right while five people wait in the sun on the left.", cap: "The street from the opening. An illustrative scene, not a survey of a real stop." },
  stall: { id: "owner", k: "What gets in the way?", ask: "What would you look for here?", question: "Ask at the bus stop: which office can move this roof, and which one answers for the people queuing beside it?", index: "All seven conditions" },
  responses: { k: "Three responses, and what each depends on", dep: "It depends on", pick: [["work", "routes", "A thing put up"], ["work", "breaks", "Time given back"], ["homes", "roofs", "A room changed"]] },
  home: { alt: "A tin-roofed home cut open. Sun strikes the roof, heat comes down from the ceiling onto an older person fanning themself on a bed and another person cooking on the floor. Four numbers mark the outdoor air, the roof, the radiant heat and the indoor air.", cap: "Illustrative cutaway, not a particular home.", k: "What changes the result", changes: "The roof, the air moving through, the hour of the night and who can afford to run the fan. None of these is medical advice, and no single fix suits every home." },
  ledger: {
    k: "One maintenance ledger", up: "Who pays to put it up?", keep: "Who pays to keep it working?",
    note: "An invented market used for teaching in the Heat Finance Lab. The figures are illustrative, in Indian rupees, and describe no real place.",
    go: ["Work through this market", "/fund/heat-finance-lab/workspace/?case=market"]
  },
  field: { k: "A question to take into the field", q: "Can a patient wait in the shade and still hear their name called?", do: "Stand where people wait at the busiest hour. Listen for the next name. Count who is in the sun: a count of people, not of minutes.", go: ["Open the waiting check", "/plan/field-check/#waiting-in-the-sun"], alt: "A clinic. A health worker at the door calls a name. Two people sit on a bench under a tree to one side; one stands in the sun near the wall.", cap: "Illustrative scene." },
  close: {
    q: ["The question", "Who is the roof for at three in the afternoon?"], a: ["One proposal to test", "A fabric screen on the afternoon side, where people already queue."],
    altQ: "The street at three in the afternoon: the shelter's shadow misses the five people waiting.", altA: "The same corner at the same hour, with a green fabric screen on the sunny side. Its shadow falls across the people waiting.",
    note: "Same corner, same hour. The screen is a drawing, not a result. Wind, the width of the footpath, sight lines, who fixes it and whether people stand there are all still to be checked.",
    end: "Where would you stand at three in the afternoon to see whether it worked?", sheet: ["Take the field sheet", "/plan/field-check/"]
  },
  share: { copy: "Copy a link to", done: "Link copied", fail: "Copy this link:" }
};
