// Common Shade: "Work it through" (/heat-economy/work-it-through/). Binds each [data-tool] form to the arithmetic in
// heat-economy/tools-core.js and writes the result beside it. Entries stay in this browser (localStorage, wrapped in
// try/catch) and nothing is sent anywhere. Without JavaScript the forms are a printable worksheet.
(function () {
  "use strict";
  const H = window.HXTOOLS; if (!H) return;
  const KEY = "cs-hx-tools-v1", W = window.HXTOOLSTEXT || {};
  const fmt = n => n == null ? "-" : Number(n).toLocaleString("en-GB", { maximumFractionDigits: 2 });
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private mode: entries simply are not kept */ } };
  const vals = form => Object.fromEntries([...form.querySelectorAll("[name]")].filter(el => !el.closest("[data-row]")).map(el => [el.name, el.value]));
  const rows = form => [...form.querySelectorAll("[data-row]")].map(r => Object.fromEntries([...r.querySelectorAll("[name]")].map(el => [el.name, el.value])));
  const T = (k, d) => (W[k] || d);

  const render = {
    rest(form, out) {
      const r = H.rest(vals(form));
      if (!r.ok) { out.innerHTML = `<p>${T("restEmpty", "Enter pay, hours worked and minutes of rest an hour to see who carries the cost.")}</p>`; return; }
      out.innerHTML = `<p><b>${fmt(r.share)}%</b> of each working hour is rest: about <b>${fmt(r.restHours)}</b> hours a day, worth <b>${fmt(r.perDay)}</b> of a day's pay${r.season != null ? `, or <b>${fmt(r.season)}</b> over the days entered` : ""}.</p>
        <div class="fo-tablewrap" role="region" aria-label="Result" tabindex="0"><table class="fo-table"><thead><tr><th scope="col">How rest is treated</th><th scope="col">The worker carries</th><th scope="col">The employer carries</th></tr></thead><tbody>
        ${r.arrangements.map(a => `<tr><th scope="row">${T("arr_" + a.id, a.id)}</th><td>${fmt(a.worker)}</td><td>${fmt(a.employer)}</td></tr>`).join("")}</tbody></table></div>
        <p class="sol-caveat">${T("restNote", "Per day, in the currency you entered. A comparison of arrangements, not a recommendation.")}</p>`;
    },
    household(form, out) {
      const r = H.household(vals(form));
      if (!r.ok) { out.innerHTML = `<p>${T("houseEmpty", "Enter how many months the hot season lasts, then any costs you know.")}</p>`; return; }
      out.innerHTML = `<p>About <b>${fmt(r.monthly)}</b> a month, <b>${fmt(r.season)}</b> across the season${r.share != null ? `: <b>${fmt(r.share)}%</b> of the monthly income entered` : ""}. Lost earnings make up <b>${fmt(r.lostEarnings)}</b> of each month.</p>
        <p class="sol-caveat">${T("houseNote", "Your own figures, added up. Illustrative: it predicts nothing and stores nothing beyond this browser.")}</p>`;
    },
    plan(form, out) {
      const r = H.plan(rows(form));
      if (!r.ok) { out.innerHTML = `<p>${T("planEmpty", "Add a measure, its one-time cost, its yearly running cost and who pays.")}</p>`; return; }
      out.innerHTML = `<p>${r.rows} ${r.rows === 1 ? "measure" : "measures"}: <b>${fmt(r.once)}</b> one-time and <b>${fmt(r.yearly)}</b> a year to run, kept apart.</p>
        ${r.orphans.length ? `<div class="cs-note cs-note--watch"><p class="cs-note__label">No payer named</p><p>${r.orphans.length} ${r.orphans.length === 1 ? "measure has" : "measures have"} a yearly cost with no payer named (${fmt(r.orphanYearly)} a year): ${r.orphans.map(x => x.replace(/[<>&]/g, "")).join(", ")}.</p></div>` : `<p>Every yearly cost has a payer named.</p>`}`;
    },
    employer(form, out) {
      const r = H.employer(vals(form));
      if (!r.ok) { out.innerHTML = `<p>${T("empEmpty", "Enter the costs of heat you already carry, and the costs of the measures you are weighing.")}</p>`; return; }
      out.innerHTML = `<div class="fo-tablewrap" role="region" aria-label="Result" tabindex="0"><table class="fo-table"><thead><tr><th scope="col">Costs of heat already carried, a year</th><th scope="col">Amount</th></tr></thead><tbody>
        <tr><th scope="row">Absence</th><td>${fmt(r.carried.absence)}</td></tr><tr><th scope="row">Replacing workers who leave</th><td>${fmt(r.carried.turnover)}</td></tr>
        <tr><th scope="row">Defects and rework</th><td>${fmt(r.carried.defects)}</td></tr><tr><th scope="row">Overtime to catch up</th><td>${fmt(r.carried.overtime)}</td></tr>
        <tr><th scope="row"><b>In all</b></th><td><b>${fmt(r.carriedYear)}</b></td></tr></tbody></table></div>
        <p>Measures: <b>${fmt(r.measures.once)}</b> one-time and <b>${fmt(r.measures.yearly)}</b> a year.</p>
        <p class="sol-caveat">${T("empNote", "Your own figures side by side. No return is calculated, and costs workers carry outside the workplace are not counted here.")}</p>`;
    }
  };

  document.querySelectorAll("[data-tool]").forEach(form => {
    const id = form.getAttribute("data-tool"), out = form.parentNode.querySelector(`[data-out="${id}"]`); if (!out || !render[id]) return;
    const st = saved[id] || {};
    if (id === "plan" && Array.isArray(st.rows)) st.rows.forEach((r, i) => { const row = form.querySelectorAll("[data-row]")[i]; if (row) Object.entries(r).forEach(([k, v]) => { const el = row.querySelector(`[name="${k}"]`); if (el) el.value = v; }); });
    Object.entries(st).forEach(([k, v]) => { if (k === "rows") return; const el = form.querySelector(`[name="${k}"]`); if (el && !el.closest("[data-row]")) el.value = v; });
    const run = () => { saved[id] = id === "plan" ? { rows: rows(form) } : vals(form); save(); render[id](form, out); };
    form.addEventListener("input", run); form.addEventListener("submit", e => { e.preventDefault(); run(); });
    const clear = form.querySelector("[data-clear]"); if (clear) clear.addEventListener("click", () => { form.querySelectorAll("input").forEach(el => { el.value = ""; }); delete saved[id]; save(); render[id](form, out); });
    const add = form.querySelector("[data-addrow]"); if (add) add.addEventListener("click", () => { const last = [...form.querySelectorAll("[data-row]")].pop(); if (!last) return; const n = last.cloneNode(true); n.querySelectorAll("input").forEach(el => { el.value = ""; }); last.after(n); n.querySelector("input").focus(); });
    out.setAttribute("aria-live", "polite"); render[id](form, out);
  });
  document.querySelectorAll("[data-print]").forEach(b => { b.hidden = false; b.addEventListener("click", () => window.print()); });
})();
