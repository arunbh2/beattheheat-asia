// Common Shade: AIDMI's Southasiadisasters.net heat issues, as indexed by kg/harvest/ingest_aidmi_22_issues.py into
// data/static/aidmi_heat_corpus_kg.json. One module holds the words the Sources page (#aidmi), the Evidence map
// (#aidmi), llms-full.txt and the partner API share, so they never differ. The index is AIDMI's work, credited on
// every record; the issues stay on aidmi.org and are linked, never republished. Quotes and descriptions are AIDMI's
// words and carry no figures; tags are keyword matches, labelled as such; nothing here grades an issue.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const FILE = "data/static/aidmi_heat_corpus_kg.json";
const SITE = require("./site-origin.js").SITE;

const load = () => JSON.parse(fs.readFileSync(path.join(ROOT, FILE), "utf8"));

const TITLE = "Southasiadisasters.net on extreme heat: AIDMI's issues, indexed";
const SHORT = "AIDMI's heat issues";
const CREDIT = "All India Disaster Mitigation Institute (AIDMI), Southasiadisasters.net";
const INTRO = "The All India Disaster Mitigation Institute (AIDMI), in Ahmedabad, publishes Southasiadisasters.net. Its issues on extreme heat gather short articles by many contributors, mostly on South Asia. Common Shade indexes them so they are easier to find: each record links to the issue on AIDMI's site, with AIDMI's own description and two sentences quoted from inside the issue, with the page.";
const LIMITS = "A practitioner newsletter, not peer-reviewed research, and not graded on the Evidence map. Each issue gathers many authors, so a quote describes the issue, not a checked finding. Figures are left out of the quotes on purpose: read them in the issue itself. Topics and groups are matched by keyword in each issue's text, listed when they recur at least three times, and have not been reviewed by a person. Places and themes are an editorial index.";
const RIGHTS = "The issues are copyright AIDMI and stay on aidmi.org. Titles, descriptions and quotes are AIDMI's words, quoted with credit, and are not covered by Common Shade's CC BY licence; the index itself (fields, tags and structure) is shared under CC BY 4.0. Credit AIDMI and link the issue whenever a record is used.";

const INTERVENTIONS = {
  heat_action_plan: "Heat action plans", early_warning_system: "Early warning and heat alerts", cool_roofs: "Cool roofs and passive cooling",
  nature_based_cooling: "Nature-based cooling", cooling_centres: "Cooling centres and shaded spaces", school_heat_guidelines: "Schools and heat",
  parametric_heat_insurance: "Heat insurance (parametric and micro-insurance)", sdrf_heat_finance: "Disaster funds and anticipatory finance"
};
const GROUPS = {
  women_and_care: "Women and care", outdoor_workers: "Outdoor workers", small_businesses: "Small businesses", informal_settlements: "Informal settlements",
  farmers_rural: "Farmers and rural households", children_schools: "Children and schools"
};
const PLACES = { IN: "India", BD: "Bangladesh", LK: "Sri Lanka", SOUTH_ASIA: "South Asia", SE_ASIA: "Southeast Asia", ASIA_PACIFIC: "Asia-Pacific", AFRICA: "Africa", GLOBAL: "Global" };
const WORD = { msmes: "MSMEs", afat: "Afat", vimo: "Vimo", hap: "HAP", hospitals: "hospitals", wet: "wet", bulb: "bulb", ngos: "NGOs", nbs: "NbS" };
const theme = t => { const s = t.split("_").map(w => WORD[w] || w).join(" ").replace("south south", "South-South").replace("wet bulb", "wet-bulb").replace("asia pacific", "Asia-Pacific"); return s.charAt(0).toUpperCase() + s.slice(1); };
const place = p => /^IN:/.test(p) ? p.slice(3).replace(/^\w/, c => c.toUpperCase()) : (PLACES[p] || p);
const MONTH = "January February March April May June July August September October November December".split(" ");
const month = ym => { const [y, m] = String(ym).split("-"); return m ? `${MONTH[+m - 1]} ${y}` : y; };

function issues() {
  const D = load();
  return D.issues.slice().sort((a, b) => b.date.localeCompare(a.date) || b.issue_number - a.issue_number).map(i => ({
    ...i,
    label: `Issue ${i.issue_number}: ${i.title}`,
    when: month(i.date),
    place_names: i.places.map(place),
    theme_names: i.themes.map(theme),
    intervention_names: i.interventions.map(k => INTERVENTIONS[k] || k),
    group_names: i.groups.map(k => GROUPS[k] || k),
    pages: i.common_shade_pages.map(p => `${SITE}${p}`)
  }));
}

// the items the Sources page lists in its own group (build-sources.js renders them with sourcesLi)
function sourcesLi(i, esc) {
  const q = i.attributed_quotes[0];
  const hay = [i.label, i.when, i.summary, ...i.place_names, ...i.theme_names, ...i.intervention_names, ...i.group_names, "aidmi southasiadisasters"].join(" ").toLowerCase();
  return `<li data-q="${esc(hay)}"><a class="refs__t" href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.label)}<span class="visually-hidden"> (opens in a new tab)</span></a>`
    + `<span class="refs__m">${esc(i.when)} · ${esc(i.place_names.join(", "))}${i.pdf_url && i.pdf_url !== i.url ? ` · <a href="${esc(i.pdf_url)}" target="_blank" rel="noopener">PDF${i.pages ? `, ${i.pages} pages` : ""}<span class="visually-hidden"> (opens in a new tab)</span></a>` : ""} · aidmi.org</span>`
    + (i.summary ? `<span class="refs__where">AIDMI's description: <q>${esc(i.summary)}</q></span>` : "")
    + (q ? `<span class="refs__where">From the issue, page ${q.pdf_page}: <q>${esc(q.text)}</q></span>` : "")
    + (i.intervention_names.length ? `<span class="refs__where">Topics it returns to (by keyword): ${esc(i.intervention_names.join(" · "))}</span>` : "")
    + `<span class="refs__where">Credit: ${esc(CREDIT)}</span></li>`;
}

// the Evidence map's short section: what the series is, how it differs from graded studies, newest issues first
function evidenceSection(esc) {
  const L = issues();
  const byTopic = Object.entries(INTERVENTIONS).map(([k, n]) => [n, L.filter(i => i.interventions.includes(k)).length]).filter(x => x[1]);
  return `<h2 class="hub-h" id="aidmi">${esc(SHORT[0].toUpperCase() + SHORT.slice(1))}: a practitioner series beside the studies</h2>
      <p class="hub-p">${esc(INTRO)}</p>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">How to read it</p><p>${esc(LIMITS)}</p></div>
      <p class="hub-p">How often the ${L.length} issues return to each topic, by keyword: ${byTopic.map(([n, c]) => `${esc(n)} (${c})`).join(" · ")}.</p>
      <ul class="evm-live-list">${L.map(i => `<li><b><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></b> <span class="sol-note">${esc(i.when)} · ${esc(i.place_names.join(", "))}${i.group_names.length ? ` · ${esc(i.group_names.slice(0, 3).join(", "))}` : ""}</span></li>`).join("")}</ul>
      <p class="sol-note">Each issue's description and quotes, with pages: <a href="/sources/#aidmi">Sources and references</a> · The index as data: <a href="/${FILE}">${FILE.split("/").pop()}</a> (JSON). ${esc(RIGHTS)}</p>`;
}

// llms-full.txt
function md(site = SITE) {
  const L = issues();
  return [`## ${TITLE}`, `${site}/sources/#aidmi · data: ${site}/${FILE}`, INTRO, `How to read it: ${LIMITS}`, `Rights: ${RIGHTS}`,
    ...L.map(i => [`### ${i.label} (${i.when})`, `Issue: ${i.url}${i.pdf_url && i.pdf_url !== i.url ? ` · PDF: ${i.pdf_url}` : ""}`,
      `Places: ${i.place_names.join(", ")}. Themes (editorial): ${i.theme_names.join(", ")}.`,
      i.summary ? `AIDMI's description: "${i.summary}"` : "",
      ...i.attributed_quotes.map(q => `From the issue, page ${q.pdf_page}: "${q.text}"`),
      i.intervention_names.length ? `Topics it returns to (by keyword): ${i.intervention_names.join(", ")}.` : "",
      i.group_names.length ? `Groups it returns to (by keyword): ${i.group_names.join(", ")}.` : "",
      i.pages.length ? `Related on Common Shade: ${i.pages.join(", ")}` : "",
      `Credit: ${CREDIT}.`].filter(Boolean).join("\n"))].join("\n\n");
}

// the partner API's records (build-api-bundle.js): lean, with the credit on every record
function apiRecords() {
  const D = load();
  return {
    meta: { dataset: D._meta.dataset, publisher: D._meta.publisher, attribution: D._meta.attribution, rights: RIGHTS, limits: LIMITS,
      ingested_at: D._meta.ingested_at, index_url: D._meta.index_url, page: `${SITE}/sources/#aidmi`, data: `${SITE}/${FILE}` },
    vocab: { themes: [...new Set(D.issues.flatMap(i => i.themes))].sort(), interventions: Object.keys(INTERVENTIONS), groups: Object.keys(GROUPS) },
    issues: issues().map(i => ({
      id: i.id, issue_number: i.issue_number, date: i.date, title: i.title, kind: i.kind, url: i.url, pdf_url: i.pdf_url, pages: i.pages,
      places: i.place_names, themes: i.themes, interventions: i.interventions, groups: i.groups, summary: i.summary || null,
      quotes: i.attributed_quotes.map(q => ({ text: q.text, pdf_page: q.pdf_page, source_url: q.source_url })),
      related_on_common_shade: i.pages, credit: CREDIT, index_url: `${SITE}/sources/#aidmi`
    }))
  };
}

module.exports = { FILE, TITLE, SHORT, CREDIT, INTRO, LIMITS, RIGHTS, INTERVENTIONS, GROUPS, issues, sourcesLi, evidenceSection, md, apiRecords };
