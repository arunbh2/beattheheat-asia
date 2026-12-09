// Common Shade: "Prepare a CSR proposal for heat" (/understand/csr/#prepare). Binds the form to csr-core.js and writes,
// for the chosen country, heat protection and implementer: the checked lines that speak to it, Common Shade's labelled
// reading of where it could sit, the questions a CSR committee tends to ask, a concept note and a checklist (print, copy,
// download). The choice is kept in the address only (?c=&a=&i=); nothing is sent anywhere. Without JavaScript the
// section says so, and the country rules stay listed below.
(function () {
  "use strict";
  const K = window.CSRCORE, D = window.CSRDATA, box = document.querySelector("[data-csr]");
  if (!K || !D || !box) return;
  const W = D.words, form = box.querySelector("form"), out = box.querySelector("[data-csr-out]");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ext = s => s ? ` <span class="sol-note"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : "";

  function read() { const p = new URLSearchParams(location.search); return K.clean({ c: p.get("c"), a: p.get("a"), i: p.get("i") }, D); }
  function write(q) {
    const p = new URLSearchParams(location.search);
    ["c", "a", "i"].forEach(k => { if (q[k]) p.set(k, q[k]); else p.delete(k); });
    const s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#" + W.id); } catch (e) { /* a sandboxed frame: the result still shows */ }
  }
  function say(t) { const el = out.querySelector("[data-csr-said]"); if (el) el.textContent = t; }
  function copy(text, done) {
    if (!navigator.clipboard) { say(W.nocopy); return; }
    navigator.clipboard.writeText(text).then(() => say(done), () => say(W.nocopy));
  }
  function save(name, text) {
    try {
      const a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); say(W.saved);
    } catch (e) { say(W.nosave); }
  }
  function printPart(part) {
    const h = document.documentElement; h.classList.add("csr-print"); h.dataset.csrPart = part;
    const done = () => { h.classList.remove("csr-print"); delete h.dataset.csrPart; window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1500);
  }
  function render(q) {
    const r = K.pick(D, q);
    if (!r.ok) { out.innerHTML = `<p>${esc(W.empty)}</p>`; return; }
    const N = W.note, slug = `${q.c}-${q.a}-${q.i}`;
    const lines = r.rules.length ? `<ul>${r.rules.map(l => `<li>${esc(l.text)}${ext(l.src)}</li>`).join("")}</ul>` : `<p>${esc(W.none)}</p>`;
    out.innerHTML = `<div class="cs-card wl-res" data-part="note">
      <h3 class="wl-h">${esc(N.title)}: ${esc(r.action)}, ${esc(r.country)}</h3>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">${esc(W.noteLabel)}</p><p>${esc(D.note)}</p></div>
      <h4 class="wl-h">${esc(N.rule)}</h4><p><b>${esc(r.country)}:</b> ${esc(r.kind)}</p>${lines}
      ${r.fit ? `<div class="cs-note cs-note--example"><p class="cs-note__label">${esc(N.reading)}</p><p>${esc(r.fit)}</p></div>` : ""}
      <h4 class="wl-h">${esc(N.what)}</h4><ul>${N.what_lines.map(t => `<li>${esc(t.replace("{action}", r.action.toLowerCase()).replace("{impl}", r.impl.toLowerCase()))}</li>`).join("")}</ul>
      <h4 class="wl-h">${esc(N.why)}</h4><ul>${N.why_lines.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <h4 class="wl-h">${esc(N.who)}</h4><ul><li>${esc(r.impl)}</li>${N.who_lines.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <h4 class="wl-h">${esc(N.cost)}</h4><ul>${N.cost_lines.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <h4 class="wl-h">${esc(N.measure)}</h4><ul>${N.measure_lines.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <h4 class="wl-h">${esc(N.asks)}</h4><ol class="ask-list">${r.asks.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
      <p class="sol-note">${esc(N.end)}</p>
    </div>
    <div class="wl-acts"><button type="button" class="btn btn--ghost" data-do="pn">${esc(W.btn.printNote)}</button> <button type="button" class="btn btn--ghost" data-do="cn">${esc(W.btn.copyNote)}</button> <button type="button" class="btn btn--ghost" data-do="dn">${esc(W.btn.saveNote)}</button></div>
    <div class="cs-card wl-res" data-part="check">
      <h3 class="wl-h">${esc(W.checklist.title)}: ${esc(r.action)}, ${esc(r.country)}</h3>
      <ul class="csr-check">${r.checks.map((t, n) => `<li><input type="checkbox" id="csr-k${n}"> <label for="csr-k${n}">${esc(t)}</label></li>`).join("")}</ul>
    </div>
    <div class="wl-acts"><button type="button" class="btn btn--ghost" data-do="pk">${esc(W.btn.printCheck)}</button> <button type="button" class="btn btn--ghost" data-do="ck">${esc(W.btn.copyCheck)}</button> <button type="button" class="btn btn--ghost" data-do="dk">${esc(W.btn.saveCheck)}</button> <button type="button" class="btn btn--ghost" data-do="ln">${esc(W.btn.link)}</button> <span class="sol-note" data-csr-said aria-live="polite"></span></div>`;
    const act = {
      pn: () => printPart("note"), pk: () => printPart("check"),
      cn: () => copy(K.note(D, r, false), W.copied), ck: () => copy(K.checklist(D, r, false), W.copied),
      dn: () => save(`csr-concept-note-${slug}.md`, K.note(D, r, true)), dk: () => save(`csr-checklist-${slug}.md`, K.checklist(D, r, true)),
      ln: () => copy(location.href, W.linked),
    };
    out.querySelectorAll("[data-do]").forEach(b => b.addEventListener("click", () => act[b.dataset.do]()));
  }
  const now = () => K.clean({ c: form.c.value, a: form.a.value, i: form.i.value }, D);
  const start = read();
  ["c", "a", "i"].forEach(k => { if (start[k]) form[k].value = start[k]; });
  form.addEventListener("change", () => { const q = now(); write(q); render(q); });
  form.addEventListener("submit", e => { e.preventDefault(); const q = now(); write(q); render(q); });
  box.hidden = false;
  const nj = document.querySelector("[data-csr-nojs]"); if (nj) nj.remove();
  render(now());
})();
