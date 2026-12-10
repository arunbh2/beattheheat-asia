// Common Shade: "Prepare a CSR proposal for heat" (/understand/csr/#prepare). Binds the form to csr-core.js and writes,
// for the chosen country, heat protection and implementer: the checked lines that speak to it, Common Shade's labelled
// reading of where it could sit, the questions a CSR committee tends to ask, a concept note and a checklist (print, copy,
// download), a plan for the years after the first, which pot pays for what and, for a company's CSR team (?r=read), the
// questions to read a proposal by. The choice is kept in the address only (?r=&c=&a=&i=); the running-cost figures stay in
// this browser (localStorage, cs-csr-plan); nothing is sent anywhere. Without JavaScript the
// section says so, and the country rules stay listed below.
(function () {
  "use strict";
  const K = window.CSRCORE, D = window.CSRDATA, box = document.querySelector("[data-csr]");
  if (!K || !D || !box) return;
  const W = D.words, form = box.querySelector("form"), out = box.querySelector("[data-csr-out]");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ext = s => s ? ` <span class="sol-note"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : "";

  function read() { const p = new URLSearchParams(location.search); return K.clean({ r: p.get("r"), c: p.get("c"), a: p.get("a"), i: p.get("i") }, D); }
  function write(q) {
    const p = new URLSearchParams(location.search);
    ["r", "c", "a", "i"].forEach(k => { if (q[k] && !(k === "r" && q[k] === "seek")) p.set(k, q[k]); else p.delete(k); });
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
  // ---------- the workbook (Phase 2): year two, which pot, the implementer, and the committee's reading ----------
  const KEY = "cs-csr-plan";
  const loadPlan = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
  const savePlan = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch (e) { return false; } };
  const opts = (list, v) => `<option value="">${esc(W.plan.choose)}</option>${list.map(([k, t]) => `<option value="${esc(k)}"${k === v ? " selected" : ""}>${esc(t)}</option>`).join("")}`;
  function planForm(p) {
    const P = W.plan, sel = (name, lab) => `<label>${esc(lab)}<select name="${name}">${opts(P.payers, p[name])}</select></label>`;
    const val = x => x == null || Number.isNaN(x) ? "" : String(x);
    return `<div class="cs-card wl-res csr-plan" data-part="plan" data-print="note"><h3 class="wl-h">${esc(P.h)}</h3><p>${esc(P.lede)}</p>
      <form class="wl-form" data-plan action="#${W.id}">
        <label>${esc(P.cap)}<input name="cap" inputmode="decimal" autocomplete="off" value="${esc(val(p.cap))}"></label>
        ${sel("capBy", P.capBy)}
        <label>${esc(P.run)}<input name="run" inputmode="decimal" autocomplete="off" value="${esc(val(p.run))}"></label>
        <label>${esc(P.cur)}<input name="cur" autocomplete="off" maxlength="12" value="${esc(p.cur || "")}"></label>
        ${sel("y1", K.fill(P.year, { n: 1 }))}${sel("y2", K.fill(P.year, { n: 2 }))}${sel("y3", K.fill(P.year, { n: 3 }))}${sel("after", P.after)}
      </form><div data-plan-out aria-live="polite"></div></div>`;
  }
  // what was entered and what follows from it, as the same lines the note carries (so print shows the entries too)
  function planOut(pl) {
    const li = K.planText(D, pl, false).split("\n").slice(1).map(t => t.replace(/^- /, ""));
    if (pl.bad) li.push(W.plan.bad); else if (pl.total == null) li.push(W.plan.nofig);
    return `<ul>${li.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  }
  const lineList = (ls, none) => ls.length ? `<ul>${ls.map(l => `<li>${esc(l.text)}${ext(l.src)}</li>`).join("")}</ul>` : `<p>${esc(none)}</p>`;
  const acts = (b, extra) => `<div class="wl-acts">${b.map(([k, t]) => `<button type="button" class="btn btn--ghost" data-do="${k}">${esc(t)}</button>`).join(" ")}${extra || ""}</div>`;
  function potsCard(r) {
    const Pt = W.pots, x = K.pots(D, r);
    return `<div class="cs-card wl-res" data-part="pots" data-print="note committee"><h3 class="wl-h">${esc(Pt.h)}</h3>
      <div class="cs-note cs-note--example"><p class="cs-note__label">${esc(Pt.label)}</p><p>${esc(Pt.lede)}</p>${x.reading.length ? `<ul>${x.reading.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div>
      <h4 class="wl-h">${esc(Pt.public)}</h4>${lineList(x.lines, Pt.none)}
      <p class="sol-note">${Pt.links.map(([u, t]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(" · ")}</p></div>`;
  }
  function commonCard(r) {
    const Cw = W.common, C = D.countries[r.q.c];
    return `<div class="cs-card wl-res" data-part="common" data-print="note committee"><h3 class="wl-h">${esc(Cw.h)}: ${esc(r.country)}</h3>
      <dl class="csr-q">${C.common.map(a => `<dt>${esc(a.q)}</dt><dd>${a.lines.length ? a.lines.map(esc).join("<br>") : `<span class="csr-nf">${esc(Cw.none)}</span>`}</dd>`).join("")}</dl>
      <p class="sol-note">${esc(Cw.note)}</p></div>`;
  }
  function implCard(r) {
    return `<div class="cs-card wl-res" data-part="impl" data-print="note"><h3 class="wl-h">${esc(W.implH)}: ${esc(r.impl)}</h3>${lineList(K.implLines(D, r), W.none)}</div>`;
  }
  function committeeCard(r) {
    const C = W.committee, qs = [...C.all, ...(D.countries[r.q.c].questions || [])];
    return `<div class="cs-card wl-res" data-part="committee" data-print="committee"><h3 class="wl-h">${esc(C.h)}: ${esc(r.action)}, ${esc(r.country)}</h3>
      <p>${esc(C.lede)}</p>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">${esc(W.noteLabel)}</p><p>${esc(D.note)}</p></div>
      <h4 class="wl-h">${esc(W.note.rule)}</h4><p><b>${esc(r.country)}:</b> ${esc(r.kind)}</p>${lineList(r.rules, W.none)}
      ${r.fit ? `<div class="cs-note cs-note--example"><p class="cs-note__label">${esc(W.note.reading)}</p><p>${esc(r.fit)}</p></div>` : ""}
      <h4 class="wl-h">${esc(C.h)}</h4><ol class="ask-list">${qs.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
      <h4 class="wl-h">${esc(C.look)}</h4><ul>${C.lookFor.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
  }
  function render(q) {
    const r = K.pick(D, q);
    if (!r.ok) { out.innerHTML = `<p>${esc(W.empty)}</p>`; return; }
    const N = W.note, slug = `${q.c}-${q.a}-${q.i}`, said = ` <span class="sol-note" data-csr-said aria-live="polite"></span>`;
    let pl = K.plan(loadPlan(), D);
    const noteMd = md => K.note(D, r, md) + "\n\n" + K.planText(D, pl, md);
    const lines = lineList(r.rules, W.none);
    const noteCard = `<div class="cs-card wl-res" data-part="note" data-print="note">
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
    </div>`;
    const checkCard = `<div class="cs-card wl-res" data-part="check" data-print="check">
      <h3 class="wl-h">${esc(W.checklist.title)}: ${esc(r.action)}, ${esc(r.country)}</h3>
      <ul class="csr-check">${r.checks.map((t, n) => `<li><input type="checkbox" id="csr-k${n}"> <label for="csr-k${n}">${esc(t)}</label></li>`).join("")}</ul>
    </div>`;
    const B = W.btn, CB = W.committee.btn;
    if (r.q.r === "read") {
      out.innerHTML = committeeCard(r) + acts([["pc", CB.print], ["cc", CB.copy], ["dc", CB.save], ["ln", B.link]], said) + commonCard(r) + potsCard(r);
    } else {
      out.innerHTML = noteCard + commonCard(r) + planForm(pl.p) + potsCard(r) + implCard(r)
        + acts([["pn", B.printNote], ["cn", B.copyNote], ["dn", B.saveNote]]) + checkCard
        + acts([["pk", B.printCheck], ["ck", B.copyCheck], ["dk", B.saveCheck], ["ln", B.link]], said);
      const pf = out.querySelector("[data-plan]"), po = out.querySelector("[data-plan-out]");
      const upd = () => {
        const raw = {}; ["cap", "run", "cur", "capBy", "y1", "y2", "y3", "after"].forEach(k => { raw[k] = pf[k].value; });
        pl = K.plan(raw, D); po.innerHTML = planOut(pl);
        savePlan(raw);
      };
      pf.addEventListener("input", upd); pf.addEventListener("change", e => { e.stopPropagation(); upd(); });
      pf.addEventListener("submit", e => { e.preventDefault(); upd(); });
      po.innerHTML = planOut(pl);
    }
    const act = {
      pn: () => printPart("note"), pk: () => printPart("check"), pc: () => printPart("committee"),
      cn: () => copy(noteMd(false), W.copied), ck: () => copy(K.checklist(D, r, false), W.copied), cc: () => copy(K.committee(D, r, false), W.copied),
      dn: () => save(`csr-concept-note-${slug}.md`, noteMd(true)), dk: () => save(`csr-checklist-${slug}.md`, K.checklist(D, r, true)),
      dc: () => save(`csr-committee-questions-${slug}.md`, K.committee(D, r, true)),
      ln: () => copy(location.href, W.linked),
    };
    out.querySelectorAll("[data-do]").forEach(b => b.addEventListener("click", () => act[b.dataset.do]()));
  }
  const now = () => K.clean({ r: form.r.value, c: form.c.value, a: form.a.value, i: form.i.value }, D);
  const start = read();
  ["r", "c", "a", "i"].forEach(k => { if (start[k]) form[k].value = start[k]; });
  form.addEventListener("change", () => { const q = now(); write(q); render(q); });
  form.addEventListener("submit", e => { e.preventDefault(); const q = now(); write(q); render(q); });
  box.hidden = false;
  const nj = document.querySelector("[data-csr-nojs]"); if (nj) nj.remove();
  render(now());
})();
