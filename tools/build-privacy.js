// Common Shade: /privacy/, "Privacy and terms". What the site does and does not do with a visitor's data, in plain words,
// and the terms of reuse. Facts here restate what the code does: choices stay in the browser (localStorage, the URL),
// cookieless counts (GoatCounter), live temperature from Open-Meteo and data.gov.sg, fonts served from the site itself (/fonts/), recent papers
// from Europe PMC on /news/ (news.js, a fixed search), city headlines from raw.githubusercontent.com (cities/city-news.js), the Microsoft Forms embed on /join/, and the partner API and MCP
// server on Cloudflare Workers (workers/api/, status in data/site/api.json). If any of those change,
// change this page in the same pull request.
// The same terms are written as /terms-of-use.md by tools/build-agent-files.js. Called by build-pages.js.
"use strict";
const API = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "data/site/api.json"), "utf8"));
module.exports = function privacy({ page, write, esc, hero }) {
  const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
  const body = `${hero("About this site", "Privacy and terms", "Common Shade is free to read, and it asks nothing of you. Here is what it keeps, what it asks other services for, and how its words and data can be reused.")}
  <div class="container">
    <h2 class="hub-h">What stays with you</h2>
    <p class="hub-p">There are no accounts and no sign-up. What you choose on the site, such as a map view, a workbook draft or an answer to a pop-up, stays in your own browser (local storage or the address bar) and is never sent to us. Clearing your browser data removes it. The site sets no cookies of its own.</p>
    <p class="hub-p">A shortlist of solutions is kept for this browser tab only (session storage) and goes when the tab closes. When options move from the solutions library into a plan, the plan page reads the list of options from the site itself and sends nothing; the place, the options and any question or note you write stay in your browser until you save or share them yourself.</p>
    <h2 class="hub-h">What the site asks other services for</h2>
    <dl class="hub-p">
      ${row("Page counts", "A cookieless counter (GoatCounter) records that a page was opened and, in broad terms, the kind of screen and where the visit came from. On some pages it also counts presses on the site's own buttons and filters, each under a name the site gives it; on the homepage, it counts which of its doors are pressed (the map, a collection, a sector, a route, an hour of the day), so the page can be arranged around what readers use. It never records what you type, including in the search box. It uses no cookies, builds no profile and does not follow people between sites.")}
      ${row("Live temperature", "The live temperature strip, the homepage city view, each city page and the wet-bulb wall ask Open-Meteo, and for Singapore data.gov.sg, for the current weather and the next few days’ forecast of a city. Those services see the request, as any website does.")}
      ${row("Fonts", "The fonts are served from Common Shade itself, so no font service sees your visit.")}
      ${row("City headlines", "Each city page asks raw.githubusercontent.com, GitHub's server for the site's own files, for the latest headlines about heat or El Niño that name the city, when you scroll near that section. GitHub sees the request, as any website does. Nothing you type is sent. If it does not reply, the page asks the site itself, and otherwise keeps the copy saved when the page was built.")}
      ${row("Recent research", "Heat in the news asks Europe PMC, an open archive of research papers, for papers on heat in Asia from the last few months. The search is set by the page, so nothing you type is sent. Europe PMC sees the request, as any website does. The answer is kept in your browser for six hours, and if Europe PMC does not reply, the page shows a copy saved on the site.")}
      ${row("Sharing a page", "The Share this page panel loads no WhatsApp, LinkedIn or other social-media code. Only when you press WhatsApp or Open LinkedIn does your browser open that service, with the page link (and, for WhatsApp, your message) for you to send yourself; nothing is posted for you. Copying uses your own clipboard. The message is not stored or sent to Common Shade; if the cookieless counter is on, it records only which share button was pressed and on which page.")}
      ${row("The join form", "The form on the Help build Common Shade page is a Microsoft Forms embed. Anything typed into it goes to Microsoft Forms under its own terms, and nowhere else. General updates go only to people who tick the box in the form that asks for them. The box that asks whether a page feels right for your place sends nothing itself: it copies your note to your clipboard and opens the same form for you to paste it in.")}
    </dl>
    <p class="hub-p">Nothing else is sent anywhere. The site has no advertising, no social-media widgets and no tracking pixels.</p>
    <h2 class="hub-h">Who the site is for</h2>
    <p class="hub-p">Common Shade is written for adults who work on heat, such as officials, health workers, unions, researchers and funders. It is not aimed at children, and the join form is for people aged 18 or over. The site does not knowingly collect anything from children; if a child has sent answers through the form, tell us and we will delete them.</p>
    <h2 class="hub-h">Terms of reuse</h2>
    <p class="hub-p">Text, data and films are shared under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0<span class="visually-hidden"> (opens in a new tab)</span></a>: reuse them freely and credit Common Shade with a link. Code is under the MIT licence. When you quote a figure, cite its original source as well; each is linked where it appears and listed at <a href="/sources/">/sources/</a>. See <a href="/cite/">Cite and reuse</a> for ready citations.</p>
    <p class="hub-p">Common Shade offers evidence to help people think and plan. It is not medical, legal or financial advice, and it is not an emergency service. Where it points to an organisation, that implies no partnership or endorsement. Illustrative numbers are labelled illustrative. The same terms are in plain text at <a href="/terms-of-use.md">/terms-of-use.md</a>.</p>
    <h2 class="hub-h">For AI agents and automated readers</h2>
    <p class="hub-p">Everything on the site may be read, quoted and used for search, answers and training. No key or login is needed, and none is asked for. Please keep to a gentle pace of requests so the site stays quick for the people who rely on it. The files made for machines are listed on <a href="/for-ai/">For AI agents</a>.</p>
    <p class="hub-p">A read-only partner API and MCP server ${API.live ? "answer" : "are prepared, not yet live, to answer"} questions from software over the same data. ${API.live ? "They run" : "Once live, they run"} on Cloudflare Workers, which sees each request as any web host does. They need no key or account, store nothing about what is asked and set no cookies; what a person visits on this site is never passed to them.</p>
    <h2 class="hub-h">Questions, corrections and security</h2>
    <p class="hub-p">If something here is wrong or unclear, or you have found a problem with the site itself, tell us on <a href="/corrections/">Corrections</a> or through <a href="/join/">Help build Common Shade</a>. We will say sorry and put it right in the open.</p>
    <p class="hub-p">If you hold the rights to something shown on the site and have a concern about how it is used, tell us the same way, naming the page and the material. We will look at it promptly and, where the concern holds, remove the material or correct its credit.</p>
  </div>`;
  write("privacy", page("privacy", "Privacy and terms", "What Common Shade keeps, what it asks other services for, and the terms for reusing its text, data and films.", body));
};
