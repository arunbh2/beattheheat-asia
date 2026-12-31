// Common Shade: the shared rules for small controls, used by tools/build-ui.js (which writes the button block into the stylesheets),
// tools/check-ui.js (rules in the code) and tools/check-ui-browser.js (what a reader's phone gets). docs/design-system.md,
// "Buttons, copying and motion", says why. A new button uses the class cs-btn; the older class names below are the same button.
"use strict";
// every class that is the shared small button. `go` is the one action that moves the page's task forward.
const BUTTONS = ["cs-btn", "sol-btn", "sol-reset", "hx-btn", "sof-btn", "hr-btn", "my-btn", "dz-btn", "wbw-btn", "hf-btn", "hn-btn", "lk-btn", "c2c-btn", "ce-btn", "ce-reset", "fh-btn", "ct-btn", "ct-view", "wic-btn", "wtr-btn", "lw-btn"];
const GO = ["cs-btn", "sol-btn", "my-btn", "dz-btn", "lk-btn", "wic-btn", "wtr-btn", "lw-btn"].map(c => c + "--go");
// class names ending in "btn" that are something else, each with its reason
const NOT_SHARED = {
  "btn": "the large button (.btn), with its own sizes in styles.css", "fo-btn": "used on /opportunities/, whose design is frozen", "ht-btn": "the Heat Tool Finder's filled button, with a dark bar version",
  "invite__btn": "the pop-up cards", "watch-btn": "a film's play button", "loop-btn": "a row on the systems map", "lever-btn": "a row on the systems map", "pkg-btn": "a two-line choice on /story/",
  "menu-btn": "an earlier header", "sol-linkbtn": "a text link", "hub-btn": "a filled link on hub pages", "gw-btn": "a filled link on /growing/", "csn__btn": "the menu" };
// what one shape means: a page's own stylesheet may place a shared button (margin, align) but not redraw it
const SHAPE = /(?:^|[;{\s])(border-radius|min-height|height|font-family|font-weight|background(?:-color)?|color|border(?:-color|-width)?|transition|padding|outline)\s*:/;
const REDRAW_OK = { ".sol-btn--pick[aria-pressed=\"true\"]": "a saved solution keeps its tick on a light ground", ".wic-bar .wic-btn": "the quieter row of tools under a conversation" };
// movement: one curve and three lengths, in :root of styles.css. Drawn scenes and films keep their own timing
const MOTION = { "--ease-out": "cubic-bezier(.16,1,.3,1)", "--t-press": ".1s", "--t-quick": ".16s", "--t-open": ".24s" };
const OWN_MOTION = ["home.css", "home-clock.css", "home-lively.css", "story/essay.css", "tools/explainers/explainer.css", "tools/shorts/film.css"];
// copying: CSCopy(text) in /menu.js. These files keep their own, each with its reason
const OWN_COPY = {
  "script.js": "/story/ keeps its own copy of every script beside the systems map", "heatweek.js": "/story/", "story/essay.js": "/story/", "opportunities/hub.js": "/opportunities/ design is frozen",
  "share.js": "the share panel selects its own visible text when copying is refused", "menu.js": "the helper itself", "evidence/heat-taxonomy/assets/ui.js": "the taxonomy's own interface",
  "lens-tool/numbers.js": "\"In short\" says in words when the browser refuses, and its own check holds it to that",
  "cities/land-water-and-heat/guide.js": "shows the brief in a field to copy by hand", "what-is-changing/guide.js": "shows the summary in a field to copy by hand",
  "when-the-rains-fail/guide.js": "a household conversation, with its own words when copying is refused", "plan/will-it-work-here/tool.js": "a household conversation, with its own words when copying is refused" };

// the helper. Resolves only when the text is really on the clipboard; rejects when it is not, so a page never says "Copied"
// without it. Where a browser offers no clipboard (many in-app browsers) it copies from a hidden field and gives focus back.
const COPY_JS = `window.CSCopy=function(t){t+="";function old(){var d=document,f=d.activeElement,b=d.querySelector("dialog[open]")||d.body,a=b.appendChild(d.createElement("textarea")),ok;a.value=t;a.readOnly=true;a.style.cssText="position:fixed;top:0;opacity:0;font-size:16px";a.select();try{ok=d.execCommand("copy")}catch(e){}a.remove();if(f)f.focus({preventScroll:true});if(!ok)throw Error("copy refused")}var c=navigator.clipboard;return c&&c.writeText?c.writeText(t).catch(old):Promise.resolve().then(old)};`;

const list = a => a.map(c => "." + c).join(", "), any = a => (a.length > 1 ? `:is(${list(a)})` : list(a));
// the button as CSS, for the class names given. styles.css holds all of them; a page that loads its own sheet without
// styles.css (its base styles are inline) gets the names it uses written into that sheet, from this same text
const css = (B, G) => `${list(B)} {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-sizing: border-box; max-width: 100%; min-height: 44px; padding: 8px 16px; border: 1px solid var(--ink); border-radius: var(--r-lg); background: var(--white); color: var(--ink);
  font-family: inherit; font-size: var(--fs-14); font-weight: 700; line-height: 1.4; text-decoration: none; overflow-wrap: break-word; cursor: pointer; touch-action: manipulation;
}
${any(B)}[aria-pressed="true"] { background: var(--ink); color: var(--white); }
${any(B)}:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
${any(B)}:disabled { opacity: .5; cursor: not-allowed; }
${any(B)}[hidden] { display: none !important; }
${list(G)} { background: var(--orange); border-color: var(--orange); }
@media (hover: hover) and (pointer: fine) {
  ${any(B)}:not([aria-pressed="true"], :disabled):hover { background: var(--sand-50); }
  ${any(G)}:not(:disabled):hover { background: var(--ink); border-color: var(--ink); color: var(--canvas); }
}
@media (prefers-reduced-motion: no-preference) {
  ${list(B)} { transition: background-color var(--t-quick) var(--ease-out), color var(--t-quick) var(--ease-out), transform var(--t-press) var(--ease-out); }
  ${any(B)}:active:not(:disabled) { transform: scale(.97); }
}`;
const PLAIN = { ink: "#16202B", white: "#FFFFFF", canvas: "#FAF7F2", orange: "#F26430", "sand-50": "#F7F0E6", "r-lg": "22px", "fs-14": ".875rem", ...Object.fromEntries(Object.entries(MOTION).map(([k, v]) => [k.slice(2), v])) };
const alone = s => s.replace(/var\(--([\w-]+)\)/g, (m, k) => { if (!PLAIN[k]) throw new Error(`ui-rules: no plain value for --${k}`); return `var(--${k}, ${PLAIN[k]})`; });   // these pages do not define every token
const SHEETS = { "styles.css": css(BUTTONS, GO), "cities/dossier.css": css(["dz-btn"], ["dz-btn--go"]), "heat-network/network.css": alone(css(["hn-btn"], ["hn-btn--go"])) };
module.exports = { BUTTONS, GO, NOT_SHARED, SHAPE, REDRAW_OK, MOTION, OWN_MOTION, OWN_COPY, COPY_JS, SHEETS };
