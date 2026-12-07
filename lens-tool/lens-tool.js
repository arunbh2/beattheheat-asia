// Common Shade: binds a page's tool (window.LTOOL, written by tools/build-lens-tools.js) to the choosing in
// lens-tool-core.js and writes the result beside the form: each suggestion with the checked line it rests on and where
// Common Shade covers it, under the tool's note. The choice is kept in the address only; nothing is sent anywhere.
// Without JavaScript the section says so, and every line stays listed on the page.
(function () {
  "use strict";
  const K = window.LTCORE, D = window.LTOOL, box = document.querySelector("[data-lt]");
  if (!K || !D || !box) return;
  const W = D.words, form = box.querySelector("form"), out = box.querySelector("[data-lt-out]");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ext = s => s ? ` <span class="sol-note"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : "";
  const go = l => l && l.length ? `<p class="sol-note lt-go">${esc(W.go)}: ${l.map(([u, t]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(" · ")}</p>` : "";
  const item = x => x.q
    ? `<li><p class="ask-q">${esc(x.q)}</p><p class="sol-note"><b>${esc(W.why)}:</b> ${esc(x.basis.text)}${ext(x.basis.src)}</p>${go(x.go)}</li>`
    : `<li><p class="lt-seen"><span class="visually-hidden">${esc(W.seen)}: </span>${esc(x.basis.text)}${ext(x.basis.src)}</p>${go(x.go)}</li>`;
  const names = D.dims.map(d => d.name);

  function read() { const p = new URLSearchParams(location.search), q = {}; names.forEach(n => { q[n] = p.get(n); }); return K.clean(q, D.dims); }
  function write(q) {
    const p = new URLSearchParams(location.search);
    names.forEach(n => { if (q[n]) p.set(n, q[n]); else p.delete(n); });
    const s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#" + D.id); } catch (e) { /* a sandboxed frame: the result still shows */ }
  }
  function say(t) { const el = out.querySelector("[data-lt-said]"); if (el) el.textContent = t; }
  function copy(text, done) {
    if (!navigator.clipboard) { say(text.length > 200 ? text.slice(0, 200) + "..." : text); return; }
    navigator.clipboard.writeText(text).then(() => say(done), () => say(""));
  }
  function render(q) {
    const r = K.pick(D, q);
    if (!r.ok) { out.innerHTML = `<p>${esc(W.empty)}</p>`; return; }
    const head = K.heading(D, q);
    out.innerHTML = `<div class="cs-card wl-res lt-res">
      <h3 class="wbh-h3">${esc(D.h)}: ${esc(head)}</h3>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">${esc(W.noteLabel)}</p><p>${esc(D.note)}</p></div>
      <p class="cs-note__label wl-lab">${esc(W.label)}</p>
      ${r.groups.map(g => `<div class="lt-group"><h4 class="wl-h">${esc(g.h)}</h4><ul class="ask-list">${g.items.map(item).join("")}</ul></div>`).join("")}
      ${go(D.more)}
      <p class="sol-note">${esc(W.how)}</p>
    </div>
    <div class="wl-acts"><button type="button" class="btn btn--ghost" data-lt-print>${esc(W.print)}</button> <button type="button" class="btn btn--ghost" data-lt-copy>${esc(W.copy)}</button> <button type="button" class="btn btn--ghost" data-lt-link>${esc(W.link)}</button> <span class="sol-note" data-lt-said aria-live="polite"></span></div>`;
    out.querySelector("[data-lt-print]").addEventListener("click", () => {
      const h = document.documentElement; h.classList.add("lt-print");
      const done = () => { h.classList.remove("lt-print"); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1500);
    });
    out.querySelector("[data-lt-copy]").addEventListener("click", () => copy(K.plain(r, `${D.h}: ${head}\n${D.note}`, W) + "\n\n" + location.href, W.copied));
    out.querySelector("[data-lt-link]").addEventListener("click", () => copy(location.href, W.linked));
  }
  const now = () => { const q = {}; names.forEach(n => { q[n] = form[n].value; }); return K.clean(q, D.dims); };
  const start = read();
  names.forEach(n => { if (start[n]) form[n].value = start[n]; });
  form.addEventListener("change", () => { const q = now(); write(q); render(q); });
  form.addEventListener("submit", e => { e.preventDefault(); const q = now(); write(q); render(q); });
  box.hidden = false;
  const nj = document.querySelector("[data-lt-nojs]"); if (nj) nj.remove();
  render(now());
})();
