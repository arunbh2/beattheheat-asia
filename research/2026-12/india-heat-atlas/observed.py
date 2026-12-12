#!/usr/bin/env python3
"""India, district by district: observed yearly heat series for every district and state, ready for validation.

Reads the compact counts observed_fetch.py wrote on GitHub (branch atlas-india-data, folder obs/, copied to $IHA_OBS)
and the spine's weights, and writes data/atlas-india/series/<state>.json. It does not judge anything: observed.js
applies the fixed rules in atlas/india/atlas-core.js (validation, the unit rule, trends) and writes the published
records, so the rules live in one place.

Weighting (briefs/india-heat-atlas-prompt.md, section 4):
  - a district's value is the mean of its cells, each weighted by the share of the district's area inside it (area),
    and by the share of its 2011 population there (people, WorldPop 2011); both are kept and labelled
  - a state's value comes from the grid cells (each cell weighted by the state's area or people inside it), never from
    averaging district values
  - a district-year counts only when every cell it touches is complete that year (atlas-core RULES.completeness:
    at most 15 missing days in the year and 3 in any month, for the variable the indicator reads)

Validation inputs per state:
  - IMD's own series on its 1-degree grid, weighted the same way (imd100 weights)
  - hits for days over 40 C: summed over IMD cells that lie mostly (half or more of the cell) in the state
  - GSOD stations: each station's yearly counts against its own CPC cell, years complete in both

  IHA_OBS=.../obs python3 observed.py
"""
import json, math, os, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OBS = os.environ.get("IHA_OBS") or sys.exit("set IHA_OBS to the folder holding cpc.npz, imd.npz and gsod.json")
OUT = os.path.join(ROOT, "data", "atlas-india", "series")
# atlas indicator -> the count's name in the fetch, and which variable its completeness reads
IND = {"hot40": ("hot40", "x"), "run": ("run40", "x"), "hottest": ("txx", "x"), "night26": ("tr26", "n"), "night30": ("tr30", "n")}
MAXY, MAXM = 15, 3
KM = 111.32


def load(name):
    z = np.load(os.path.join(OBS, name)); return {k: z[k] for k in z.files}


def ok_mask(g, var):
    """complete cell-years: [year, lat, lon] bool"""
    miss, mmon = (g["mx"], g["mxm"]) if var == "x" else (g["mn"], g["mnm"])
    return (miss >= 0) & (miss <= MAXY) & (mmon <= MAXM)


def value(g, key):
    v = g[key].astype(float)
    if key == "txx": v = np.where(v <= -9000, np.nan, v / 100.0)
    return np.where(v < 0, np.nan, v)


# A cell left empty for a whole year sits outside that grid's own land mask for part of the record (CPC's mask drops
# 108 coastal cells from 2006, and IMD's leaves some border and island cells empty). Such a cell is left out of every
# year, so the series keeps one set of cells and no trend comes from a mask changing. A unit keeps its figures only when
# the cells left hold at least KEEP of its weight (the 0.9 of RULES.conservation.areaShareOfDistricts).
KEEP = 0.9


def in_grid(g):
    if "_in" not in g: g["_in"] = ~((g["mx"] >= 365) | (g["mx"] < 0) | (g["mn"] >= 365) | (g["mn"] < 0)).any(0)
    return g["_in"]


def kept(g, cells):
    """the cells inside the grid's land mask in every year, and the share of the weight they hold"""
    lat, lon, m = g["lat"], g["lon"], in_grid(g)
    out = []
    for c in cells:
        i = int(round((c[0] - lat[0]) / (lat[1] - lat[0]))); j = int(round((c[1] - lon[0]) / (lon[1] - lon[0])))
        if 0 <= i < len(lat) and 0 <= j < len(lon) and m[i, j]: out.append(c)
    tot = sum(c[2] for c in cells)
    return out, (sum(c[2] for c in out) / tot if tot > 0 else 0.0)


def series(g, cells, ind):
    """weighted mean over the cells inside the grid for every year; NaN for a year in which any of them is incomplete,
    and NaN throughout when the cells inside the grid hold less than KEEP of the weight"""
    key, var = IND[ind]
    lat, lon = g["lat"], g["lon"]
    cells, share = kept(g, cells)
    if not cells or share < KEEP: return [None] * len(g["years"])
    ii = [int(round((c[0] - lat[0]) / (lat[1] - lat[0]))) for c in cells]
    jj = [int(round((c[1] - lon[0]) / (lon[1] - lon[0]))) for c in cells]
    w = np.array([c[2] for c in cells], float)
    v, ok = value(g, key)[:, ii, jj], ok_mask(g, var)[:, ii, jj]
    good = ok.all(1) & np.isfinite(v).all(1)
    out = np.where(good, (v * w).sum(1) / w.sum(), np.nan)
    return [None if not math.isfinite(x) else round(float(x), 2) for x in out]


def combine(entries):
    """cells for a whole state from its districts' cells: weight = district share x district total"""
    acc = {}
    for cells, total in entries:
        for la, lo, w in cells:
            acc[(la, lo)] = acc.get((la, lo), 0.0) + w * total
    return [[la, lo, w] for (la, lo), w in sorted(acc.items()) if w > 0]


def main():
    spine = json.load(open(os.path.join(ROOT, "data", "atlas-india", "spine.json")))
    wc = json.load(open(os.path.join(ROOT, "data", "atlas-india", "weights", "cpc050.json")))["districts"]
    wi = json.load(open(os.path.join(ROOT, "data", "atlas-india", "weights", "imd100.json")))["districts"]
    cpc, imd = load("cpc.npz"), load("imd.npz")
    gsod = json.load(open(os.path.join(OBS, "gsod.json")))["stations"]
    years = [int(y) for y in cpc["years"]]
    assert list(imd["years"]) == years, "CPC and IMD years differ"
    imd_missing = set(int(y) for y in imd.get("missing", []))
    os.makedirs(OUT, exist_ok=True)

    # which state each CPC cell mostly belongs to (for stations): the state holding the largest area in the cell
    owner = {}
    for st in spine["states"]:
        for d in st["districts"]:
            for la, lo, aw, _ in wc.get(f"{st['id']}/{d['id']}", []):
                a = aw * d["areaKm2"]
                if a > owner.get((la, lo), (None, 0))[1]: owner[(la, lo)] = (st["id"], a)

    for st in spine["states"]:
        rec = {"state": st["id"], "name": st["name"], "years": years, "imdMissingYears": sorted(imd_missing), "districts": [], "imd": {}, "hits": {}, "stations": []}
        ca, cp, ia = [], [], []
        for d in st["districts"]:
            key = f"{st['id']}/{d['id']}"
            cells = wc.get(key, [])
            if not cells: rec["districts"].append({"id": d["id"], "noCells": True}); continue
            A = [[c[0], c[1], c[2]] for c in cells]; P = [[c[0], c[1], c[3]] for c in cells]
            rec["districts"].append({"id": d["id"], "inGrid": round(kept(cpc, A)[1], 4), "area": {i: series(cpc, A, i) for i in IND},
                                     "people": {i: series(cpc, P, i) for i in IND} if sum(c[3] for c in cells) > 0 else None})
            ca.append((A, d["areaKm2"])); cp.append((P, d["pop2011"]))
            if wi.get(key): ia.append(([[c[0], c[1], c[2]] for c in wi[key]], d["areaKm2"]))
        SA, SP, SI = combine(ca), combine(cp), combine(ia)
        if SI:
            ref = {i: series(imd, SI, i) for i in IND}
            for i in ref: ref[i] = [None if y in imd_missing else v for y, v in zip(years, ref[i])]
            rec["imd"] = ref
            # hits: IMD cells half or more inside the state, MAM days over 40 C, years with both records
            cellkm = lambda la: (KM) * (KM * math.cos(math.radians(la)))
            ih, bh = imd["imdHot"], imd["bothHot"]
            ref_hot = both = 0; used = 0
            for la, lo, a in SI:
                if a / cellkm(la) < 0.5: continue
                i = int(round(la - 7.5)); j = int(round(lo - 67.5)); used += 1
                for k, y in enumerate(years):
                    if y in imd_missing or ih[k, i, j] < 0: continue
                    ref_hot += int(ih[k, i, j]); both += int(bh[k, i, j])
            rec["hits"] = {"hot40": {"refHot": ref_hot, "bothHot": both, "cells": used}}
        # stations: each against its own CPC cell
        for s in gsod:
            la = math.floor(s["lat"] * 2) / 2 + 0.25; lo = math.floor(s["lon"] * 2) / 2 + 0.25
            if owner.get((la, lo), (None,))[0] != st["id"]: continue
            out = {"id": s["id"], "name": s["name"], "lat": s["lat"], "lon": s["lon"], "cell": [la, lo], "ind": {}}
            for ind, (key, var) in IND.items():
                own = series(cpc, [[la, lo, 1.0]], ind); xs, ys = [], []
                for k, y in enumerate(years):
                    r = s["years"].get(str(y))
                    if not r or own[k] is None: continue
                    miss, mm = (r["mx"], r["mxm"]) if var == "x" else (r["mn"], r["mnm"])
                    if miss > MAXY or mm > MAXM: continue
                    v = r[key] / 100.0 if key == "txx" else r[key]
                    if key == "txx" and r[key] <= -9000: continue
                    xs.append(v); ys.append(own[k])
                rr = float(np.corrcoef(xs, ys)[0, 1]) if len(xs) >= 3 and np.std(xs) > 0 and np.std(ys) > 0 else None
                out["ind"][ind] = {"years": len(xs), "r": None if rr is None or not math.isfinite(rr) else round(rr, 4)}
            rec["stations"].append(out)
        rec["stateSeries"] = {"area": {i: series(cpc, SA, i) for i in IND}, "people": {i: series(cpc, SP, i) for i in IND} if SP else None} if SA else None
        with open(os.path.join(OUT, st["id"] + ".json"), "w") as f:
            json.dump(rec, f, separators=(",", ":"), sort_keys=True)
        print(f"{st['id']}: {len(rec['districts'])} districts, {len(rec['stations'])} stations", flush=True)


if __name__ == "__main__":
    main()
