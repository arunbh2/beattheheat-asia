#!/usr/bin/env python3
"""India, district by district: each model's period averages for every district, sub-district and state.

Reads the yearly counts project.py wrote for each NEX-GDDP-CMIP6 model (branch atlas-india-data, folder nex/, copied
to $IHA_NEX), the spine's 0.25-degree weights and the IPCC AR6 Atlas warming-level table ($IHA_RAW/wl.csv), and
writes data/atlas-india/proj-prep/<model>.json (git-ignored; reproduce.js rebuilds it). It judges nothing: ensemble.js
applies the fixed rules in atlas/india/atlas-core.js (ensemble median, 10th and 90th percentiles, sign agreement,
whether absolute values may show) so the rules live in one place.

Weighting is the same as the observed record: each unit's value is the mean of its cells weighted by the share of
its area inside each (and, beside it, by its 2011 people); a state comes from the cells, never from its districts.
A cell with no model value (sea in the model's mask) is left out and the weights of the rest are renormalised.

Windows (inclusive):
  base      historical 1995-2014, the model reference period (CCKP's and the atlas's)
  tcaBase   historical 1985-2014, the Telangana atlas's reference period (benchmark only)
  2021-2040, 2041-2060           ssp245 and ssp585
  cckp:2020-2039, cckp:2040-2059 ssp245 only (the periods the site's CCKP record holds)
  tca:2027-2047                  ssp245 and ssp585 (the Telangana atlas's period, benchmark only)
  gwl:1.5, gwl:2                 20 years centred on the year the model first reaches the warming level in the IPCC
                                 AR6 Atlas table (years c-9 to c+10), one window per scenario the model has, then
                                 averaged over its scenarios, so each model counts once
"""
import csv, json, os, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
NEX = os.environ.get("IHA_NEX") or sys.exit("set IHA_NEX to the folder holding <model>.npz and <model>.json")
RAW = os.environ.get("IHA_RAW") or sys.exit("set IHA_RAW")
OUT = os.path.join(ROOT, "data", "atlas-india", "proj-prep")
IND = {"hot40": "hot40", "run": "run40", "hottest": "txx", "night26": "tr26", "night30": "tr30", "hd35": "hd35"}
WINDOWS = [("base", "historical", 1995, 2014), ("tcaBase", "historical", 1985, 2014)]
for sc in ("ssp245", "ssp585"):
    WINDOWS += [(f"{sc}|2021-2040", sc, 2021, 2040), (f"{sc}|2041-2060", sc, 2041, 2060), (f"{sc}|tca:2027-2047", sc, 2027, 2047)]
WINDOWS += [("ssp245|cckp:2020-2039", "ssp245", 2020, 2039), ("ssp245|cckp:2040-2059", "ssp245", 2040, 2059)]


def warming_levels():
    rows = list(csv.DictReader(open(os.path.join(RAW, "wl.csv"))))
    out = {}
    for r in rows:
        model, run = r["model_run"].split("_", 1)
        out.setdefault(model, {})[run] = r
    return out


def matrix(units, wname, ny, nx, cell):
    """sparse units x cells weights, so one year's field is averaged over every unit at once"""
    from scipy.sparse import csr_matrix
    rows, cols, vals = [], [], []
    for r, (u, W) in enumerate(units):
        for la, lo, w in W.get(wname) or []:
            c = cell(la, lo)
            if 0 <= c < ny * nx and w > 0: rows.append(r); cols.append(c); vals.append(w)
    return csr_matrix((vals, (rows, cols)), shape=(len(units), ny * nx))


def yearly(arr, M, key, scen, years):
    """{year: vector over units} (NaN where a unit has no valid cell); a missing year is absent"""
    out = {}
    for y in years:
        a = arr.get(f"{scen}|{key}|{y}")
        if a is None: continue
        v = a.astype(float); ok = (v > -9000) if key == "txx" else (v >= 0)
        if key == "txx": v = v / 100.0
        num = M @ np.where(ok, v, 0.0); den = M @ ok.astype(float)
        with np.errstate(invalid="ignore", divide="ignore"): out[y] = np.where(den > 0, num / den, np.nan)
    return out


def window(series, a, b, scen):
    """mean over years a..b (historical up to 2014, then the scenario); None if any year is missing"""
    vs = []
    for y in range(a, b + 1):
        s = "historical" if y <= 2014 else scen
        if s not in series or y not in series[s]: return None
        vs.append(series[s][y])
    return np.mean(vs, axis=0)


def main():
    meta0 = json.load(open(os.path.join(ROOT, "data", "atlas-india", "spine.json")))
    wd = json.load(open(os.path.join(ROOT, "data", "atlas-india", "weights", "nex025.json")))["districts"]
    sp = os.path.join(ROOT, "data", "atlas-india", "weights", "nex025-sub.json")
    ws = json.load(open(sp))["subDistricts"] if os.path.exists(sp) else {}
    area = {f"{st['id']}/{d['id']}": (d["areaKm2"], d["pop2011"]) for st in meta0["states"] for d in st["districts"]}
    WL = warming_levels()
    os.makedirs(OUT, exist_ok=True)
    models = sorted(f[:-4] for f in os.listdir(NEX) if f.endswith(".npz"))
    for m in models:
        meta = json.load(open(os.path.join(NEX, m + ".json")))
        z = np.load(os.path.join(NEX, m + ".npz")); arr = {k: z[k] for k in z.files}
        ny, nx = meta["shape"]; lat0, lon0 = meta["lat0"], meta["lon0"]
        cell = lambda la, lo: int(round((la - lat0) / 0.25)) * nx + int(round((lo - lon0) / 0.25))

        units = []
        for k, cells in wd.items(): units.append((k, {"area": [[c[0], c[1], c[2]] for c in cells], "people": [[c[0], c[1], c[3]] for c in cells]}))
        for k, cells in ws.items(): units.append(("sub:" + k, {"area": [[c[0], c[1], c[2]] for c in cells], "people": [[c[0], c[1], c[3]] for c in cells]}))
        by_state = {}
        for k, cells in wd.items():
            st = k.split("/")[0]; km, pop = area[k]
            for la, lo, aw, pw in cells:
                c = by_state.setdefault(st, {}).setdefault((la, lo), [0.0, 0.0]); c[0] += aw * km; c[1] += pw * pop
        nat = {}
        for st, cs in sorted(by_state.items()):
            units.append(("state:" + st, {"area": [[la, lo, v[0]] for (la, lo), v in sorted(cs.items())], "people": [[la, lo, v[1]] for (la, lo), v in sorted(cs.items())]}))
            for (la, lo), v in cs.items(): nat[(la, lo)] = nat.get((la, lo), 0.0) + v[0]
        units.append(("india", {"area": [[la, lo, v] for (la, lo), v in sorted(nat.items())]}))

        # warming-level centre years: the IPCC row for this model and the member NEX used, else the model's first row
        rows = WL.get(m, {}); member = (meta["scenarios"].get("historical") or {}).get("member")
        row = rows.get(member) or (rows[sorted(rows)[0]] if rows else None)
        gwl = {}
        if row:
            for lvl in ("1.5", "2"):
                gwl[lvl] = {sc: int(row[f"{lvl}_{sc}"]) for sc in ("ssp245", "ssp585") if row.get(f"{lvl}_{sc}", "NA") not in ("NA", "9999", "")}
        have = {s: s in meta["scenarios"] and not any((meta["scenarios"][s].get("missing") or {}).values()) for s in ("historical", "ssp245", "ssp585")}
        out = {"model": m, "member": member, "gwlRow": (m + "_" + (member if rows.get(member) else sorted(rows)[0])) if rows else None,
               "gwlCentres": gwl, "scenarios": have, "units": {u: {} for u, _ in units}}
        span = {"historical": range(1985, 2015), "ssp245": range(2015, 2101), "ssp585": range(2015, 2101)}
        for wname in ("area", "people"):
            M = matrix(units, wname, ny, nx, cell)
            for ind, key in IND.items():
                series = {s: yearly(arr, M, key, s, span[s]) for s in span if have[s]}
                res = {}
                for name, scen, a, b in WINDOWS:
                    if have.get(scen): res[name] = window(series, a, b, scen)
                for lvl, cs in gwl.items():
                    wins = [window(series, c - 9, c + 10, sc) for sc, c in cs.items() if have.get(sc) and c + 10 <= 2100]
                    wins = [w for w in wins if w is not None]
                    if wins: res[f"gwl:{lvl}"] = np.mean(wins, axis=0)
                for r, (u, W) in enumerate(units):
                    if wname not in W: continue
                    vals = {n: round(float(v[r]), 3) for n, v in res.items() if v is not None and np.isfinite(v[r])}
                    out["units"][u][f"{ind}|{wname}"] = vals
        with open(os.path.join(OUT, m + ".json"), "w") as f: json.dump(out, f, separators=(",", ":"), sort_keys=True)
        print(f"{m}: {len(units)} units", flush=True)


if __name__ == "__main__":
    main()
