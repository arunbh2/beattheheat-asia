#!/usr/bin/env python3
# Writes city-heat/heat-indices-core.js: the hand-written head and tail (in this folder) around the UTCI polynomial,
# copied term by term from thermofeel 2.3.0's calculate_utci_polynomial (ECMWF, Apache License 2.0) so no coefficient
# is retyped. Usage: python3 make-core.py <path to thermofeel/thermofeel.py>
import re, sys, os
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, "..", "..", "..", "..")
src = open(sys.argv[1]).read().split("\n")
a = next(i for i, l in enumerate(src) if l.startswith("def calculate_utci_polynomial"))
body, on = [], False
for l in src[a:]:
    s = l.strip()
    if s.startswith("e_mrt = np.subtract"):
        body.append("    var e_mrt = mrt - t2m;"); on = True; continue
    if not on or not s or s.startswith("#"): continue
    if s.startswith("return"): break
    m = re.match(r"^(\w+) = (.*)$", s)
    if m and m.group(2) == "(": body.append(f"    var {m.group(1)} = (")
    elif m: body.append(f"    var {m.group(1)} = {m.group(2)};")
    elif s == ")": body.append("    );")
    else: body.append("      " + s)
head = open(os.path.join(here, "core-head.js")).read()
tail = open(os.path.join(here, "core-tail.js")).read()
open(os.path.join(root, "city-heat", "heat-indices-core.js"), "w").write(head + "\n".join(body) + "\n" + tail)
print("coefficients copied:", sum(1 for b in body if re.search(r"\de[-+]\d", b)))
