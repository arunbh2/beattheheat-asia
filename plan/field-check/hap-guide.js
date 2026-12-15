/* Common Shade: "Read one action in a plan" on the India heat action plan archive (tools/build-field-check.js). One action
   at a time, every field starting as not assessed; the reading stays in memory while the page is open and is never sent.
   Silence is "not found in the material reviewed", never a failure, and nothing is ranked. Rules: plan/field-check/core.js. */
(function () {
  "use strict";
  var F = window.CS_FC, box = document.getElementById("fc-hap"); if (!F || !box) return;
  var J = function (k) { try { return JSON.parse(box.getAttribute(k)); } catch (e) { return {}; } };
  var FL = J("data-fields"), SL = J("data-states"), ML = J("data-meaning"), EXT = box.getAttribute("data-external");
  var r = F.cleanReading({ id: "r1" }), esc = F.esc;
  function render() {
    var probs = F.readingProblems(r);
    box.innerHTML = "<form class=\"fc-hapform\"><p class=\"fc-sub\"><label>Plan <input name=\"plan\" maxlength=\"160\" value=\"" + esc(r.plan) + "\" autocomplete=\"off\"></label> <label>Action <input name=\"action\" maxlength=\"160\" value=\"" + esc(r.action) + "\" autocomplete=\"off\"></label></p>" +
      "<div class=\"br-tablewrap\" role=\"region\" aria-label=\"Reading one action\" tabindex=\"0\"><table class=\"br-table\"><thead><tr><th scope=\"col\">Field</th><th scope=\"col\">State</th><th scope=\"col\">Source read, page, year, date read</th><th scope=\"col\">Reason</th></tr></thead><tbody>" +
      F.HAP_FIELDS.map(function (f) { var x = r.fields[f]; return "<tr><th scope=\"row\">" + esc(FL[f]) + "</th><td><select data-f=\"" + f + "\" data-k=\"state\" aria-label=\"" + esc(FL[f]) + ": state\">" + F.HAP_STATES.map(function (s) { return "<option value=\"" + s + "\"" + (x.state === s ? " selected" : "") + ">" + esc(SL[s]) + "</option>"; }).join("") + "</select>" + (ML[x.state] ? "<br><span class=\"fc-src\">" + esc(ML[x.state]) + "</span>" : "") + "</td>" +
        "<td><input data-f=\"" + f + "\" data-k=\"source\" maxlength=\"160\" value=\"" + esc(x.source) + "\" aria-label=\"" + esc(FL[f]) + ": source\"> <input data-f=\"" + f + "\" data-k=\"page\" maxlength=\"20\" size=\"5\" value=\"" + esc(x.page) + "\" aria-label=\"page\"> <input data-f=\"" + f + "\" data-k=\"year\" maxlength=\"4\" size=\"5\" inputmode=\"numeric\" value=\"" + esc(x.year) + "\" aria-label=\"year\"> <input type=\"date\" data-f=\"" + f + "\" data-k=\"reviewed\" value=\"" + esc(x.reviewed) + "\" aria-label=\"date read\">" +
        "<br><label class=\"fc-opt\"><input type=\"checkbox\" data-f=\"" + f + "\" data-k=\"external\"" + (x.external ? " checked" : "") + "> " + esc(EXT) + "</label></td><td><input data-f=\"" + f + "\" data-k=\"reason\" maxlength=\"600\" value=\"" + esc(x.reason) + "\" aria-label=\"" + esc(FL[f]) + ": reason\"></td></tr>"; }).join("") + "</tbody></table></div>" +
      "<p class=\"fc-status\" role=\"status\">" + (probs.length ? "Still to complete: " + esc(probs.map(function (p) { return FL[p.field] + " " + p.why; }).join("; ")) + "." : "Every field is complete for what was read.") + "</p>" +
      "<p><button type=\"button\" class=\"btn\" data-print>Print this reading</button></p></form>";
  }
  box.addEventListener("change", function (e) {
    var t = e.target, f = t.getAttribute("data-f"), k = t.getAttribute("data-k");
    if (t.name === "plan" || t.name === "action") r[t.name] = t.value;
    else if (f && k) r.fields[f][k] = k === "external" ? t.checked : t.value;
    r = F.cleanReading(r); render();
  });
  box.addEventListener("click", function (e) { if (e.target.hasAttribute && e.target.hasAttribute("data-print")) window.print(); });
  render();
}());
