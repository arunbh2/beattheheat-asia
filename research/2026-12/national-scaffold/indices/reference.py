#!/usr/bin/env python3
# One-off: reference values for city-heat/heat-indices-core.js from thermofeel 2.3.0 (ECMWF, Apache 2.0), written to
# reference.json beside this file. Needs numpy and an unzipped thermofeel wheel; never run by the build.
#   python3 reference.py <folder holding the thermofeel package>
# The second reference is pythermalcomfort's own test of its UTCI polynomial (tests/test_utci.py, MIT):
# _utci_optimized([25, 27], 1, 1, 1.5) == [24.73, 26.57] (air °C, wind m/s, MRT minus air, vapour kPa).
import json, os, sys, datetime
sys.path.insert(0, sys.argv[1])
import numpy as np
import thermofeel as tf
here = os.path.dirname(os.path.abspath(__file__))
CASES = [  # ta °C, rh %, p hPa, 10 m wind, ssrd W/m², fdir, cos zenith
    (36, 55, 1005, 2.5, 850, 0.7, 0.94), (42, 25, 990, 3.0, 950, 0.8, 0.97), (31, 80, 1008, 1.0, 600, 0.5, 0.70),
    (34, 65, 1010, 4.5, 700, 0.6, 0.80), (29, 85, 1009, 0.3, 300, 0.2, 0.45), (38, 40, 1000, 6.5, 980, 0.85, 0.99),
    (30, 70, 1012, 2.0, 0, 0.0, -0.20), (27, 90, 1011, 1.5, 0, 0.0, -0.50), (45, 15, 985, 2.0, 1000, 0.9, 0.98),
    (33, 75, 1006, 5.5, 450, 0.4, 0.55), (25, 60, 1013, 8.0, 200, 0.3, 0.30), (40, 50, 1002, 1.2, 900, 0.75, 0.92)]
out = {"about": "Reference values for city-heat/heat-indices-core.js, written by reference.py from thermofeel " + tf.__version__ + " (ECMWF, Apache 2.0). Do not edit by hand.",
       "made": datetime.date.today().isoformat(), "units": "°C; wind m/s at 10 m; pressure hPa; ssrd W/m²", "wbgt": [], "utci": [],
       "pythermalcomfort": {"source": "pythermalcomfort tests/test_utci.py (MIT)", "cases": [[25, 1, 1, 1.5, 24.73], [27, 1, 1, 1.5, 26.57]], "rounding": 0.01}}
for ta, rh, p, va, sw, fd, cz in CASES:
    tk = np.array([ta + 273.15])
    w = float(tf.calculate_wbgt_liljegren(tk, np.array([rh]), np.array([p]), np.array([va]), np.array([sw]), np.array([fd]), np.array([cz]))[0]) - 273.15
    out["wbgt"].append({"in": [ta, rh, p, va, sw, fd, cz], "wbgt": round(w, 4)})
for ta, mrt, va, rh in [(36, 55, 2.5, 55), (42, 60, 3.0, 25), (31, 45, 1.0, 80), (30, 30, 2.0, 70), (25, 35, 5.0, 60), (38, 70, 1.5, 40)]:
    tk = np.array([ta + 273.15]); e = tf.calculate_saturation_vapour_pressure(tk) * rh / 100.0
    u = float(tf.calculate_utci(tk, np.array([va]), np.array([mrt + 273.15]), ehPa=e)[0]) - 273.15
    out["utci"].append({"in": [ta, mrt, va, rh], "utci": round(u, 4)})
g = tf.calculate_mrt_from_bgt(np.array([309.15]), np.array([324.15]), np.array([2.5]))
out["mrt"] = [{"in": [36, 51, 2.5], "mrt": round(float(g[0]) - 273.15, 4)}]
json.dump(out, open(os.path.join(here, "reference.json"), "w"), ensure_ascii=False, indent=1)
print("wrote", len(out["wbgt"]), "WBGT,", len(out["utci"]), "UTCI and 1 MRT reference values")
