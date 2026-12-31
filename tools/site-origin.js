"use strict";
// Common Shade: the one setting for the site's own address (data/site/origin.json). Builders and checks read it here, so
// moving domains is one edit and a build. Kept apart on purpose:
//   SITE, HOST    where pages live now: canonical links, sitemap, feeds' links, share links, citations, open files
//   API           where the partner API answers (data/site/api.json says whether it is live)
//   ID, ID_HOST   the namespace of ids already published; it stays when SITE moves (docs/site-origin.md)
//   OWN_RE        every domain that is the site itself, for "never cite the site to itself"
// The files written by hand that name the address are brought into line by tools/site-address.js, which the build runs first.
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const O = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "origin.json"), "utf8"));
const origin = (k, v) => { if (!/^https:\/\/[a-z0-9.-]+$/.test(v || "")) throw new Error(`data/site/origin.json: "${k}" is "${v}"; write it as https://example.org, with no path and no slash at the end`); return v; };
const SITE = origin("canonical", O.canonical), ID = origin("identifiers", O.identifiers), API = origin("api", O.api);
const HOST = SITE.slice(8), ID_HOST = ID.slice(8), re = s => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const HOST_RE = re(HOST), SITE_RE = "https:\\/\\/" + HOST_RE, OWN_RE = `(?:${O.own.map(re).join("|")})`;
// words that change on the day the site moves (the address before the move is the identifiers' namespace)
const MOVED = SITE !== ID;
const BETA = MOVED ? "in beta" : `in beta, currently at ${HOST}`;
const HISTORY = MOVED ? `It was first published as BeatTheHeat.Asia and moved to ${HOST}; links to the earlier address lead here.` : `It is moving from ${HOST} to commonshade.asia, and was first published as BeatTheHeat.Asia.`;
module.exports = { SITE, HOST, API, ID, ID_HOST, HOST_RE, SITE_RE, OWN_RE, OWN: O.own, CONTACT: O.contact, MOVED, BETA, HISTORY };
