// "What is changing for you?" (/what-is-changing/): every word the page, the sheets and llms-full.txt share, kept as
// plain strings so a speaker can translate them later. The questions and connections are in what-is-changing-rules.js.
"use strict";
const URL = "/what-is-changing/";
const PAGE = {
  title: "What is changing for you?",
  desc: "Start with something you’ve noticed: water, work, sleep, study, food or a bill. Leave with one good question to ask. Nothing you write is saved or sent.",
  eyebrow: "A conversation, not a form",
  lede: "Maybe water takes longer to collect. Work feels harder. Or your child has less time to study. You can start with what you’ve noticed, even if you’re unsure why.",
  go: "Help me make sense of it", direct: "I know what I need help with", together: "Explore this together",
  urgentLink: "Someone needs help now", blank: "Print a blank sheet", example: "See a made-up example",
  keep: "What you choose and write stays on this page. It goes when you clear it, close the page or leave.",
  nojs: "This page can also be read aloud, with nothing to fill in.", nojsLink: "Open the conversation guide",
  loading: "Getting the questions ready.", failed: "The questions couldn’t load on this connection. The guide to read aloud is on this page."
};
const PRIVACY = { h: "What happens to what I write?", lines: [
  "It stays in this open page. It isn’t saved in the browser, sent to us or added to My Common Shade.",
  "It goes when you press “Clear this conversation”, close or reload the page, or go to another page. The Back button doesn’t bring it back.",
  "Links open in a new tab, so this page stays as you left it. No answer is put in a link.",
  "Your own words are shown back to you. They are not read for meaning.",
  "What you copy or print is yours to look after. On a shared phone or computer, clear the page when you finish, and check the downloads and the clipboard.",
  "The site counts visits to this page without cookies. It doesn’t count your answers."] };
const URGENT = {
  h: "If someone needs help now",
  p: ["If someone is confused, faints, can’t be woken or is getting worse quickly, call your local emergency service or go to the nearest hospital now. You don’t need to answer anything here first.",
    "This page can’t tell whether someone is ill or in danger. If you’re worried, ask a health worker."],
  // for someone who isn't safe at home: no number is offered, since none was checked
  safe: "If you’re not safe where you are, contact someone you trust or a local support service, from a phone or place that nobody else can check.",
  nums: "Ambulance or emergency numbers", numsNote: "Read on the page named beside each one. A number can change or not reach every area.",
  none: "For any other place, no number has been checked here. A clinic, a pharmacy or a neighbour may know it."
};
const TALK = {
  h: "Read it aloud", lede: "For a community worker, a teacher, a relative or a friend. Nothing needs to be written down.",
  open: "Would you like to talk through what has changed? You can skip anything. We can also do this without writing anything down.",
  rules: ["Sit where others can’t overhear. In a group, talk about “people here”, and don’t ask one person to share something private.",
    "Say it back in their words before you suggest anything.", "If they say “That doesn’t fit”, leave it and ask what else changed.",
    "Two people in one family may see it differently. Keep both views.", "It’s fine to stop, with no explanation and nothing to do."],
  steps: [["Listen", "What has changed? Which part matters most today?"], ["When", "Has it always been like this? Does it come and go? When is it noticed most?"], ["What they already do", "What helps? What does it cost, in money, time or rest? Who carries the extra work?"], ["Say it back", "“Here is what I heard. Is that right? What would you change?”"], ["One question", "“What is one thing worth checking? Who could answer it?”"]],
  by: "Questions for each kind of change", say: "If they mention", could: "you could check", who: "Who could answer"
};
const DRY = {
  h: "Explore a difficult season", lede: "For after a dry season, or during one. Start with the one thing the person noticed. Ask two questions at most before you say it back, and leave the rest.",
  first: "Compared with an ordinary year, what’s different? What did you try, and did it help?",
  rows: [["Water", "Who collects it now, and how long does it take?"], ["Crops", "What did you sow, and what did you decide not to?"], ["Animals and feed", "How is feed found now? If an animal was sold, was that planned?"], ["Work", "How many days of work were there, and who set the pay?"], ["Money owed", "Is anything due soon that worries you? No amounts needed."], ["Food", "Has anyone started eating less, or later?"], ["Health", "Did anyone put off seeing a health worker?"], ["School and learning", "Has anything changed about school? What do the children say it is?"], ["Going away for work", "Did anyone leave, or not leave as they usually do?"], ["Care", "Who has less time or rest than before?"], ["Things that earn a living", "Was anything sold, pawned or left unrepaired?"]],
  end: "What became harder because of what you tried? Whose worry comes first?", note: "The answer may have nothing to do with drought or heat. A bus, a buyer, a wedding or a locked gate can explain it just as well."
};
const EX = {
  h: "Six made-up conversations", lede: "Invented to show how the page works. No real person or place is described. In each one, a correction changes what is suggested.",
  first: "At first", then: "Then they say", after: "Now", ask: "A question to take away", none: "No connection is offered. The page asks what else changed.", tryit: "What could happen next"
};
const EV = { h: "What the studies say, and don’t say", lede: "These lines sit behind “Why this came up”. Each one describes the place it was studied, not yours.", limit: "Keep in mind", turns: "These point somewhere other than heat, on purpose.",
  gaps: "Not found in the sources read: electricity charges when several homes share a meter, rooms used for study, and how heat affects household debt. The questions on these are plain possibilities to check." };
const STEPS = [["see", "What you’ve noticed"], ["when", "What changed, and when"], ["do", "What you already do"], ["mean", "What it might mean"], ["next", "What next"]];
// words the page script shows, passed to it as data
const UI = {
  steps: STEPS, step: "Step", of: "of", back: "Back", next: "Next", skip: "Skip this", undo: "Undo", clear: "Clear this conversation", clearAsk: "Clear everything? It can’t be brought back.", clearYes: "Yes, clear it", clearNo: "Keep it", cleared: "Cleared. Nothing is kept.", undone: "Last change undone.",
  seeH: "What have you noticed?", directH: "What do you need help with?", seeP: "Choose any that fit. One is enough.", closest: "Which comes closest to what matters most today?", own: "In your own words", ownP: "Optional. It is shown back to you, not interpreted.",
  whenH: "A little more, if you like", whenP: "Every question can be skipped. “I don’t know” is a real answer.", also: "Also about", more: "When it happens", before: "What was it like before?",
  doH: "What are you already doing?", doP: "People often know what helps. These answers shape what is suggested.", helps: "What helps already?", protect: "What matters most to protect?", better: "What would a better day look like?",
  costH: "Write down a cost or some time", costP: "These are changes you report. They are listed one by one and never added up. A blank stays unknown, not zero.", kind: "What kind of change?", kinds: [["more", "It costs more"], ["less", "It brings in less"], ["time", "It takes more time"], ["loan", "I borrowed for it"]], what: "What is it?", low: "From", high: "To", unit: "Unit, such as rupees or minutes", per: "How often, such as each week", costAdd: "Add this line", costErr: { what: "Say what the line is about.", number: "Use numbers, with the smaller one first.", unit: "Add a unit, such as rupees or minutes." }, overlap: "Lower pay and lost time can be the same loss, seen twice. Check before you use both.", remove: "Remove",
  meanH: "What you told us", meanP: "Untick any line you don’t want to copy or print. Notes start unticked.", kindsOf: { reported: "You said", unknown: "Not known", words: "Your words" },
  linkH: "What might connect them?", linkP: "These are possibilities, not findings. They may be unrelated. Tell us what fits.", possible: "Possible", disputed: "Not agreed yet", alt: "Or", why: "Why this came up", whyP: "You said", noev: "No study we read covers this. It is a plain possibility to check.", fit: "When it may not fit", limit: "Keep in mind", from: "Studied in",
  verdicts: [["fits", "That fits"], ["partly", "Only partly"], ["no", "That doesn’t fit"], ["unsure", "I’m unsure"], ["other", "Something else matters more"]], after: { fits: "Kept.", partly: "Kept, as a part of it.", no: "Taken out, with everything that rested on it.", unsure: "Kept as a question.", other: "Taken out. What matters more?" },
  aside: "set aside", bring: "Bring back", others: "Show other possibilities", nolinks: "Nothing here suggests a connection. That’s fine. One question may still help.", askElse: "What else changed? You can change your answers above, or say it in your own words.", change: "Change my answers",
  checkH: "What would help us check?", checkP: "Add any question you’d like to take with you.", add: "Take this question", who: "Who could answer", myq: "Or write your own question", myqP: "Yours comes first on the sheet.", suggested: "A question you could ask",
  nextH: "What would help now?", nextP: "You can also stop here. A clearer question is enough.", tabs: [["check", "Help me check this"], ["options", "Show my options"], ["help", "I’d like someone to help"], ["finish", "Finish here"]],
  kindsNext: { try: "I can try", other: "For someone else to act on", together: "We could raise this together" }, pick: "Choose this", picked: "Chosen", burden: "Who may carry more", water: "This uses water. Check that there is enough first.", read: "Read more", moreOpts: "Show the others", left: "Left out, and why", leftP: "You said this is hard at the moment", nofit: "Nothing in this collection fits what you’ve said. That says something about the collection, not about you.", three: "Three is the most you can choose. Take one out first.", responsibility: "Ask too: whose job is it to change this, and have they been asked?",
  helpH: "Who could help?", helpP: "These are kinds of people and offices, not a referral. We haven’t contacted anyone, and can’t say who is available near you.", helpAsk: "You could start with: “I’d like help with one question.”", yours: "For your question", links: [["/social-protection/", "Who could help a household through a hot season"], ["/act/workplace-heat-law/", "Workplace heat law, by country"]],
  finH: "What I want to understand", finP: "This is what will be copied or printed. Go back to change it.", whoAsk: "Who will ask?", whoAskP: "A role is enough, such as “my sister” or “the school group”.", review: "When will you look again?", copy: "Copy the sheet", copyQ: "Copy just the question", print: "Print the sheet", printQ: "Print just the question", copied: "Copied. Clear the clipboard if you share this device.", byhand: "Copying is blocked here. Select the text and copy it.", follow: "Later, tick what happened", followL: ["Request made", "Contact reached", "Service received", "Easy enough to use", "It helped", "Still not solved"], empty: "Choose something you’ve noticed first.",
  consentH: "Before you start", consent: TALK.open, yes: "Yes, let’s talk", noWrite: "Don’t write anything down", shared: "Is this a shared phone or computer? Clear the page when you finish.", role: "Read each question aloud. Let the person answer, skip or stop.", sealedH: "Your notes are hidden", sealedP: "You changed how this page is used, so what was written is hidden. It won’t be copied or printed.", show: "Show them", drop: "Delete them", other: "Does someone at home see it differently?", otherP: "Keep both views. It is left off the sheet unless you tick it.", group: "In a group, talk about “people here”. Don’t ask one person to share something private.",
  landH: "Is there a map that could help?", landP: "Only if you’d like one. A map can’t tell you why one well, field or tap changed.", place: "Choose a place", none: "Not in this list, or I’d rather not say", landscape: "A public map shows the wider area around {p}. It doesn’t show your well, field or tap.", field: "No map has been checked for {p} itself, and a neighbouring district can’t stand in for it. Ask locally instead.", local: "A local question will help more than a map here. Ask who looks after the source, and who can use it.", open: "Open the land and water guide", blankNew: "Opens in a new tab. Your answers stay in this one and are not passed on. Come back here to carry on.", together: "We’re doing this together"
};
const SHEETS = {
  blank: { slug: "what-i-want-to-understand", title: "What I want to understand", for: "One page, to fill in by hand", lede: "For a conversation about something that has changed. Fill in as little as you like. Leave out names and addresses." },
  example: { slug: "what-i-want-to-understand-example", title: "What I want to understand: a made-up example", for: "One page, an invented example", lede: "An invented conversation about homework, filled in to show how the sheet can be used. No real person is described." },
  guide: { slug: "what-is-changing-conversation-guide", title: "A conversation about what has changed", for: "Two pages, to read aloud", lede: "For anyone helping someone think through a change. Nothing needs to be written down." }
};
module.exports = { URL, PAGE, PRIVACY, URGENT, TALK, DRY, EX, EV, UI, SHEETS };
