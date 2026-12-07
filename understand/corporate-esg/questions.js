// Common Shade: "Questions to ask about heat" (/understand/corporate-esg/#questions). Binds the form to
// questions-core.js and writes the questions beside it, each with the checked line it rests on (window.ASKDATA). The
// choice is kept in the address only (?role=&rule=); nothing is sent anywhere. Without JavaScript the section says so,
// and the lines stay listed below.
(function () {
  "use strict";
  const K = window.ASKCORE, D = window.ASKDATA, box = document.querySelector("[data-ask]");
  if (!K || !D || !box) return;
  const W = D.words, form = box.querySelector("form"), out = box.querySelector("[data-ask-out]");
  const roles = W.role.map(x => x[0]), rules = W.rule.map(x => x[0]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const label = (list, v) => (list.find(x => x[0] === v) || [, v])[1];
  const ext = s => s ? ` <span class="sol-note"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : "";

  function read() { const p = new URLSearchParams(location.search); return K.clean({ role: p.get("role"), rule: p.get("rule") }, roles, rules); }
  function write(q) {
    const p = new URLSearchParams(location.search);
    if (q.role) p.set("role", q.role); else p.delete("role");
    if (q.role && q.rule !== "unknown") p.set("rule", q.rule); else p.delete("rule");
    const s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + "#" + W.id); } catch (e) { /* a sandboxed frame: the questions still show */ }
  }
  function say(t) { const el = out.querySelector("[data-ask-said]"); if (el) el.textContent = t; }
  function copy(text, done) {
    if (!navigator.clipboard) { say(text.length > 200 ? text.slice(0, 200) + "..." : text); return; }
    navigator.clipboard.writeText(text).then(() => say(done), () => say(""));
  }
  function render(q) {
    const r = K.pick(D.list, q);
    if (!r.ok) { out.innerHTML = `<p>${esc(W.empty)}</p>`; return; }
    const head = `${label(W.role, q.role)}${q.rule !== "unknown" ? ` · ${label(W.rule, q.rule)}` : ""}`;
    out.innerHTML = `<div class="cs-card wl-res">
      <h3 class="wbh-h3">${esc(head)}</h3>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">Not investment advice</p><p>${esc(D.note)}</p></div>
      <p class="cs-note__label wl-lab">${esc(W.label)}</p>
      <ol class="ask-list">${r.list.map(x => `<li><p class="ask-q">${esc(x.text)}</p><p class="sol-note"><b>${esc(W.why)}:</b> ${esc(x.basis.text)}${ext(x.basis.src)}</p></li>`).join("")}</ol>
      <p class="sol-note">${esc(W.how)}</p>
    </div>
    <div class="wl-acts"><button type="button" class="btn btn--ghost" data-ask-print>${esc(W.print)}</button> <button type="button" class="btn btn--ghost" data-ask-copy>${esc(W.copy)}</button> <button type="button" class="btn btn--ghost" data-ask-link>${esc(W.link)}</button> <span class="sol-note" data-ask-said aria-live="polite"></span></div>`;
    out.querySelector("[data-ask-print]").addEventListener("click", () => {
      const h = document.documentElement; h.classList.add("wl-print");
      const done = () => { h.classList.remove("wl-print"); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1500);
    });
    out.querySelector("[data-ask-copy]").addEventListener("click", () => copy(K.plain(r.list, `${W.h}: ${head}\n${D.note}`, W.why), W.copied));
    out.querySelector("[data-ask-link]").addEventListener("click", () => copy(location.href, W.linked));
  }
  const now = () => K.clean({ role: form.role.value, rule: form.rule.value }, roles, rules);
  const start = read();
  if (start.role) form.role.value = start.role;
  form.rule.value = start.rule;
  form.addEventListener("change", () => { const q = now(); write(q); render(q); });
  form.addEventListener("submit", e => { e.preventDefault(); const q = now(); write(q); render(q); });
  box.hidden = false;
  const nj = document.querySelector("[data-ask-nojs]"); if (nj) nj.remove();
  render(now());
})();
