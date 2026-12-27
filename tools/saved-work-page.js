"use strict";
// Common Shade: the one page the earlier address keeps after the move, /saved-work/. A browser never shows one address's
// storage to another, so a reader's saved work can only be read there. The page is complete in itself (no stylesheet, font,
// image or request), reads only the stores named in my/backup-core.js, makes the file in the browser and links to where it
// is restored. The Worker serves it at the earlier address only (workers/api/src/index.ts); every other path redirects.
//   node tools/saved-work-page.js out.html    writes it for a local look
const fs = require("fs"), path = require("path"), O = require("./site-origin.js"), ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
function html(to = O.SITE, was = O.ID_HOST) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<title>Your saved work at the earlier address | Common Shade</title>
<style>
:root{--ink:#16202B;--canvas:#FAF7F2;--orange:#F26430;--line:#D9D3C7}*{box-sizing:border-box}
body{margin:0;background:var(--canvas);color:var(--ink);font:400 16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:640px;margin:0 auto;padding:32px 20px 56px}h1{font-size:28px;line-height:1.15;margin:0 0 12px}h2{font-size:18px;line-height:1.3;margin:28px 0 6px}
a{color:inherit;text-decoration-color:var(--orange);text-underline-offset:3px}ul{padding-left:1.2em}li{margin-block:6px}.brand{font-weight:800;letter-spacing:.04em;margin:0 0 24px}
.my-btn{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border:1px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);font:inherit;font-weight:650;cursor:pointer;text-decoration:none}
.my-btn--go{background:var(--orange);border-color:var(--orange)}.my-btn:disabled{opacity:.45;cursor:default}:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.my-status{min-height:1.5em}.quiet{font-size:14px}
</style></head>
<body><main>
<p class="brand">COMMON SHADE</p>
<h1>Your saved work at the earlier address</h1>
<p>Common Shade moved to <a href="${to}/">${to.slice(8)}</a>. A browser keeps what you saved at each address apart, so plans and lists saved at ${was} are still here, in this browser only.</p>
<h2>1. Download it</h2>
<div data-backup><div data-backup-found></div>
<p><button type="button" class="my-btn my-btn--go" data-backup-make>Download a backup</button></p>
<div data-backup-preview hidden></div><p class="my-status" role="status" data-backup-status></p></div>
<p class="quiet" data-other hidden></p>
<h2>2. Restore it at the new address</h2>
<p><a class="my-btn" href="${to}/my/#backup">Open My Common Shade</a></p>
<p class="quiet">Choose "Restore from a backup" there and pick the file. You see what would change before anything does. The file is made in this browser and sent nowhere. It holds what you wrote, so treat it as private. What is saved here stays until you clear it.</p>
<noscript><p><strong>This page needs JavaScript to read what this browser saved.</strong></p></noscript>
</main>
<script>${read("my/backup-core.js").replace(/<\/script/gi, "<\\/script")}</script>
<script>${read("my/backup-ui.js").replace(/<\/script/gi, "<\\/script")}</script>
<script>(function(){var b=document.querySelector("[data-backup]"),o=document.querySelector("[data-other]");if(b.getAttribute("data-backup-n")!=="0")return;var h=location.protocol==="https:"?"http:":"https:";o.innerHTML='Nothing here? The '+(h==="http:"?"unsecured (http)":"secure (https)")+' form of the address keeps its own saves: <a href="'+h+"//"+location.host+location.pathname+'">look there</a>. A different browser or device keeps its own too.';o.hidden=false}())</script>
</body></html>
`;
}
module.exports = { html };
if (require.main === module) { fs.writeFileSync(process.argv[2], html(...process.argv.slice(3))); console.log("written"); }
