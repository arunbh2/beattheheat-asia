// Common Shade: binds "Design a cool-hours experiment" (window.CCS, written by tools/build-cooling-spaces.js) to the
// thinking in cool-core.js. The reader chooses who, when, climate and up to four ideas; the sketch shows beside the form.
// Choices live in the address only; nothing is sent anywhere. Without JavaScript the tool stays hidden and every idea
// below still lists its principles, risks and what to measure.
(function () {
  "use strict";
  const K = window.CCSCORE, D = window.CCS, box = document.querySelector("[data-ccs]");
  if (!K || !D || !box) return;
  const W = D.words, form = box.querySelector("form"), out = box.querySelector("[data-ccs-out]"), count = box.querySelector("[data-ccs-count]");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ul = (items, f) => `<ul>${items.map(x => `<li>${f(x)}</li>`).join("")}</ul>`;

  function read() { const p = new URLSearchParams(location.search); return K.clean({ who: p.get("who"), when: p.get("when"), climate: p.get("climate"), ideas: p.get("ideas") }, D); }
  function now() {
    const all = n => [...form.querySelectorAll(`[name="${n}"]:checked`)].map(x => x.value);
    return K.clean({ who: all("who"), when: all("when")[0], climate: all("climate")[0], ideas: all("ideas") }, D);
  }
  function write(q) {
    const p = new URLSearchParams(location.search);
    [["who", q.who.join(",")], ["when", q.when], ["climate", q.climate], ["ideas", q.ideas.join(",")]].forEach(([k, v]) => { if (v) p.set(k, v); else p.delete(k); });
    const s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#experiment"); } catch (e) { /* a sandboxed frame: the sketch still shows */ }
  }
  // no more than four ideas: the rest wait, disabled, until one is cleared
  function limit(q) {
    const full = q.ideas.length >= W.max;
    form.querySelectorAll('[name="ideas"]').forEach(x => { x.disabled = full && !x.checked; });
    if (count) count.textContent = `${q.ideas.length} of ${W.max} ideas chosen`;
  }
  function say(t) { const el = out.querySelector("[data-ccs-said]"); if (el) el.textContent = t; }
  function render(q) {
    limit(q);
    const r = K.design(D, q);
    if (!r.ok) { out.innerHTML = `<p class="sol-note">${esc(W.empty)}</p>`; return; }
    const head = K.heading(D, q);
    out.innerHTML = `<div class="cs-card ccs-res">
      <h3 class="ccs-h3">${esc(W.h)}${head ? `: ${esc(head)}` : ""}</h3>
      <p class="cs-note__label">Ideas to test</p>${ul(r.ideas, x => `<a href="#idea-${x.n}">${x.n}. ${esc(x.h)}</a>`)}
      ${r.gaps.length || r.fit.length || r.climate.length ? `<div class="cs-note cs-note--watch"><p class="cs-note__label">Before you test</p>${ul([...r.gaps.map(esc), ...r.fit.map(x => `${x.n}. ${esc(x.h)} ${esc(W.fitNote)}`), ...r.climate.map(c => `${c.n}. ${esc(c.h)}: ${esc(c.note)}`)], x => x)}</div>` : ""}
      <p class="cs-note__label">${esc(W.touched)}</p>${ul(r.touched, p => `<a href="#p-${p.id}">${esc(p.h)}</a>`)}
      ${r.open.length ? `<p class="cs-note__label">${esc(W.open)}</p>${ul(r.open, p => `<a href="#p-${p.id}">${esc(p.h)}</a>: <span class="ccs-ask">${esc(p.ask)}</span>`)}` : ""}
      ${r.risks.length ? `<p class="cs-note__label">${esc(W.watch)}</p>${ul(r.risks, x => `<a href="#r-${x.id}">${esc(x.h)}</a>. ${esc(x.text)}`)}` : ""}
      ${r.conditions.length ? `<p class="cs-note__label">${esc(W.conditions)}</p>${ul(r.conditions, esc)}<p class="sol-note"><a href="/living-knowledge/conditions/">What lets people use a practice</a></p>` : ""}
      <p class="cs-note__label">${esc(W.measure)}</p>${ul(r.measure, m => `${m.n ? m.n + ". " : ""}${esc(m.m)}`)}
    </div>
    <div class="ccs-acts"><button type="button" class="btn btn--ghost" data-ccs-print>${esc(W.print)}</button> <button type="button" class="btn btn--ghost" data-ccs-copy>${esc(W.copy)}</button> <span class="sol-note" data-ccs-said aria-live="polite"></span></div>`;
    out.querySelector("[data-ccs-print]").addEventListener("click", () => {
      const h = document.documentElement; h.classList.add("ccs-print");
      const done = () => { h.classList.remove("ccs-print"); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1500);
    });
    out.querySelector("[data-ccs-copy]").addEventListener("click", () => {
      const text = K.plain(D, q, r) + "\n\n" + location.href;
      if (!navigator.clipboard) { say(W.copyFail); return; }
      navigator.clipboard.writeText(text).then(() => say(W.copied), () => say(W.copyFail));
    });
  }
  const start = read();
  form.querySelectorAll("input").forEach(x => {
    if (x.name === "who") x.checked = start.who.includes(x.value);
    if (x.name === "when") x.checked = start.when === x.value;
    if (x.name === "climate") x.checked = start.climate === x.value;
    if (x.name === "ideas") x.checked = start.ideas.includes(Number(x.value));
  });
  const update = () => { const q = now(); write(q); render(q); };
  form.addEventListener("change", update);
  form.addEventListener("submit", e => { e.preventDefault(); update(); });
  form.addEventListener("reset", () => setTimeout(update, 0));
  box.hidden = false;
  const nj = document.querySelector("[data-ccs-nojs]"); if (nj) nj.remove();
  render(start);
})();
