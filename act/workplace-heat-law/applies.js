// Common Shade: "What applies to my workplace" (/act/workplace-heat-law/#what-applies). Binds the form to the matching in
// applies-core.js and writes the result beside it, from the checked lines the build passes in (window.WLAW). Choices are
// kept in the address only (?c=&where=&who=), so a result can be shared or printed; nothing is sent anywhere. Without
// JavaScript the section says so, and every line is listed by country below it.
(function () {
  "use strict";
  const K = window.WLCORE, D = window.WLAW, box = document.querySelector("[data-wl]");
  if (!K || !D || !box) return;
  const W = D.words, form = box.querySelector("form"), out = box.querySelector("[data-wl-out]");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const label = (list, v) => (list.find(x => x[0] === v) || [, v])[1];
  const ext = l => l.src ? ` <span class="sol-note"><a href="${esc(l.src.url)}" target="_blank" rel="noopener">${esc(l.src.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : "";
  const list = ls => `<ul class="br-ex">${ls.map(l => `<li>${esc(l.text)}${ext(l)}</li>`).join("")}</ul>`;
  const links = ls => ls.map(([u, t]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(" · ");
  const codes = Object.keys(W.countries);

  function read() { const p = new URLSearchParams(location.search); return K.clean({ c: p.get("c"), where: p.get("where"), who: p.get("who") }, codes); }
  function write(q) {
    const p = new URLSearchParams(location.search);
    ["c", "where", "who"].forEach(k => { if (q[k]) p.set(k, q[k]); else p.delete(k); });
    const s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#" + W.id); } catch (e) { /* a sandboxed frame: the result still shows */ }
  }
  function render(q) {
    const r = K.match(D.lines, q);
    if (!r.ok) { out.innerHTML = `<p>${esc(W.empty)}</p>`; return; }
    const who = q.who, qs = W.questions.all.concat(W.questions[who] ? [W.questions[who]] : []);
    out.innerHTML = `<div class="cs-card wl-res">
      <h3 class="wbh-h3">${esc(W.countries[q.c])} · ${esc(label(W.where, q.where))} · ${esc(label(W.who, who))}</h3>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">Not legal advice</p><p>${esc(D.note)}</p></div>
      <h4 class="wl-h">${esc(W.hitH)}</h4>${r.hit.length ? list(r.hit) : `<p>${esc(W.noneHit)}</p>`}
      ${r.across.length ? `<h4 class="wl-h">${esc(W.acrossH)}</h4>${list(r.across)}` : ""}
      ${r.gaps.length ? `<h4 class="wl-h">${esc(W.gapH)}</h4><div class="cs-note cs-note--watch"><p class="cs-note__label">${esc(W.gapLabel)}</p><ul>${r.gaps.map(g => `<li>${esc(W.gaps[g][0])} <span class="sol-note">${links(W.gaps[g][1])}</span></li>`).join("")}</ul></div>` : ""}
      <h4 class="wl-h">${esc(W.qH)}</h4><div class="cs-note cs-note--example"><p class="cs-note__label">${esc(W.qLabel)}</p><ul>${qs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      ${r.other.length ? `<details class="wl-other"${r.hit.length ? "" : " open"}><summary>${esc(W.otherH)} (${r.other.length})</summary>${list(r.other)}</details>` : ""}
      <p class="sol-note">${esc(W.how)}</p>
    </div>
    <div class="wl-acts"><button type="button" class="btn btn--ghost" data-wl-print>${esc(W.print)}</button> <button type="button" class="btn btn--ghost" data-wl-copy>${esc(W.copy)}</button> <span class="sol-note" data-wl-said aria-live="polite"></span></div>`;
    out.querySelector("[data-wl-print]").addEventListener("click", () => {
      const h = document.documentElement; h.classList.add("wl-print");
      const done = () => { h.classList.remove("wl-print"); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1500);
    });
    out.querySelector("[data-wl-copy]").addEventListener("click", () => {
      const said = out.querySelector("[data-wl-said]");
      if (!navigator.clipboard) { said.textContent = location.href; return; }
      navigator.clipboard.writeText(location.href).then(() => { said.textContent = W.copied; }, () => { said.textContent = location.href; });
    });
  }
  const now = () => K.clean({ c: form.c.value, where: form.where.value, who: form.who.value }, codes);
  const start = read();
  ["c", "where", "who"].forEach(k => { if (start[k]) form[k].value = start[k]; });
  form.addEventListener("change", () => { const q = now(); write(q); render(q); });
  form.addEventListener("submit", e => { e.preventDefault(); const q = now(); write(q); render(q); });
  box.hidden = false;
  const nj = document.querySelector("[data-wl-nojs]"); if (nj) nj.remove();
  out.setAttribute("aria-live", "polite");
  render(now());
})();
