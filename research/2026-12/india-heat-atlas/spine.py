#!/usr/bin/env python3
"""India, district by district, Phase 1: the spine. No hazard is computed here.

Reads (cached in IHA_RAW; downloaded by fetch-raw.sh beside this file):
  gb/IND-ADM1.geojson, gb/IND-ADM2.geojson   geoBoundaries gbOpen 2021 (ODbL 1.0): states and current districts
  dm/2011_Dist.shp                           DataMeet Census 2011 districts (CC BY 4.0), with Census codes
  census/A01.xlsx                            Census 2011 table A-01: population and official area by state, district, sub-district
  wp/ind_ppp_2011_1km_Aggregated_UNadj.tif   WorldPop 2011, 1 km, UN-adjusted (CC BY 4.0)

Writes:
  data/atlas-india/spine.json                states, current districts with codes, the 2011-to-current crosswalk with area
                                             shares, populations (Census 2011 apportioned by WorldPop, integers that add up
                                             exactly), and the conservation figures
  data/atlas-india/geometry/<state>.json     district paths, simplified with shared borders kept (mapshaper), quantized to
                                             integers on the state's own viewBox
  data/atlas-india/geometry/india.json       every district, coarser, for the national map (the owner's option (b)), with
                                             the state outlines dissolved from the same districts ("outlines")
  data/atlas-india/weights/<grid>.json       for each district, the grid cells it touches with area and population weights

  python3 spine.py
"""
import json, os, re, subprocess, sys, tempfile, unicodedata
from collections import defaultdict
import numpy as np, pandas as pd, geopandas as gpd
from shapely.geometry import box, mapping, shape
from exactextract import exact_extract

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
RAW = os.environ.get("IHA_RAW", os.path.join(HERE, "raw"))
OUT = os.path.join(ROOT, "data", "atlas-india")
AEA = "+proj=aea +lat_1=12 +lat_2=28 +lat_0=20 +lon_0=80 +datum=WGS84 +units=m +no_defs"
GRIDS = {"cpc050": (0.5, 0.25, 0.25), "nex025": (0.25, 0.125, 0.125), "imd100": (1.0, 7.5, 67.5)}   # res, a lat centre, a lon centre
BOX = (66.0, 5.5, 98.5, 38.0)


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def largest_remainder(total, w):
    w = np.array([x if x > 0 else 0 for x in w], float)
    if w.sum() <= 0: w = np.ones(len(w))
    raw = total * w / w.sum(); base = np.floor(raw).astype(int); left = int(total - base.sum())
    order = sorted(range(len(w)), key=lambda i: (-(raw[i] - base[i]), i))
    for k in range(left): base[order[k]] += 1
    return [int(x) for x in base]


def census():
    x = pd.read_excel(os.path.join(RAW, "census", "A01.xlsx"), header=None, skiprows=4, dtype=str)
    x.columns = ["st", "dt", "sd", "level", "name", "tru", "vin", "vun", "towns", "hh", "pop", "m", "f", "area", "dens"]
    t = x[x.tru == "Total"].copy(); t["pop"] = t["pop"].astype(int); t["area"] = t["area"].astype(float)
    t["name"] = t["name"].str.replace(r"\s*[@&$#*]+\s*$", "", regex=True).str.replace(r"\s*\(\d+\)\s*$", "", regex=True).str.strip()
    st = {int(r["st"]): {"name": r["name"].title(), "pop": int(r["pop"]), "area": float(r["area"])} for _, r in t[t.level == "STATE"].iterrows()}
    dt = {int(r["dt"]): {"st": int(r["st"]), "name": r["name"], "pop": int(r["pop"]), "area": float(r["area"])} for _, r in t[t.level == "DISTRICT"].iterrows()}
    sd = defaultdict(list)
    for _, r in t[t.level == "SUB-DISTRICT"].iterrows(): sd[int(r["st"])].append(float(r["area"]))
    return st, dt, sd


def main():
    os.makedirs(os.path.join(OUT, "geometry"), exist_ok=True); os.makedirs(os.path.join(OUT, "weights"), exist_ok=True)
    a1 = gpd.read_file(os.path.join(RAW, "gb", "IND-ADM1.geojson")).to_crs(4326)
    a2 = gpd.read_file(os.path.join(RAW, "gb", "IND-ADM2.geojson")).to_crs(4326)
    a1["geometry"] = a1.geometry.make_valid(); a2["geometry"] = a2.geometry.make_valid()
    A1, A2 = a1.to_crs(AEA), a2.to_crs(AEA)
    # each current district's state: the state holding the largest share of its area
    ov = gpd.overlay(A2[["shapeID", "geometry"]], A1[["shapeName", "geometry"]].rename(columns={"shapeName": "state"}), how="intersection", keep_geom_type=True)
    ov["a"] = ov.area
    st_of = ov.sort_values("a").groupby("shapeID").last()["state"]
    a2["state"] = a2.shapeID.map(st_of)
    if a2.state.isna().any(): sys.exit("districts with no state: " + ", ".join(a2[a2.state.isna()].shapeName))
    a2["areaKm2"] = A2.area / 1e6
    a2["sslug"] = a2.state.map(slug)
    ids = {}
    for i, r in a2.sort_values(["sslug", "shapeName", "shapeID"]).iterrows():
        base = slug(r.shapeName) or "district"; k = base; n = 2
        while (r.sslug, k) in ids.values(): k = f"{base}-{n}"; n += 1
        ids[i] = (r.sslug, k)
    a2["dslug"] = [ids[i][1] for i in a2.index]

    CST, CDT, CSD = census()
    dm = gpd.read_file(os.path.join(RAW, "dm", "2011_Dist.shp"))
    dm = dm.set_crs(4326) if dm.crs is None else dm.to_crs(4326)
    dm["geometry"] = dm.geometry.make_valid()
    dm["code"] = dm.censuscode.astype(int)
    dm = dm[dm.code.isin(CDT.keys())].dissolve(by="code", as_index=False)
    missing = sorted(set(CDT) - set(dm.code))
    DM = dm.to_crs(AEA)
    dm["polyKm2"] = DM.area / 1e6
    within = [abs(r.polyKm2 - CDT[r.code]["area"]) / CDT[r.code]["area"] <= 0.10 for _, r in dm.iterrows()]
    off = [{"census": int(r.code), "name": CDT[r.code]["name"], "state2011": CDT[r.code]["st"], "polygonKm2": round(r.polyKm2, 1), "censusKm2": CDT[r.code]["area"]}
           for (_, r), w in zip(dm.iterrows(), within) if not w]
    area_check = {"districts": int(len(dm)), "within": int(sum(within)), "shareWithin": round(sum(within) / len(dm), 4), "tolerance": 0.10, "required": 0.9,
                  "pass": sum(within) / len(dm) >= 0.9, "outside": sorted(off, key=lambda o: o["census"]), "notMatched": [CDT[c]["name"] for c in missing]}

    # crosswalk: 2011 districts x current districts, area in an equal-area projection, people by WorldPop 2011
    fr = gpd.overlay(DM[["code", "geometry"]], A2[["shapeID", "geometry"]], how="intersection", keep_geom_type=True)
    fr["km2"] = fr.area / 1e6
    fr = fr[fr.km2 > 0.01].reset_index(drop=True)
    wp = exact_extract(os.path.join(RAW, "wp", "ind_ppp_2011_1km_Aggregated_UNadj.tif"), fr.to_crs(4326), "sum", output="pandas")
    fr["wp"] = wp["sum"].fillna(0).values
    fr["pop"] = 0
    cross = []
    for code, g in fr.groupby("code"):
        c = CDT[code]; shares = largest_remainder(c["pop"], list(g.wp.values) if g.wp.sum() > 0 else list(g.km2.values))
        fr.loc[g.index, "pop"] = shares
        tot = g.km2.sum()
        cross.append({"census": code, "name": c["name"], "state": c["st"], "pop2011": c["pop"], "areaKm2": c["area"],
                      "to": [{"district": r.shapeID, "share": round(r.km2 / tot, 6), "pop": int(p)} for (_, r), p in zip(g.iterrows(), shares)]})
    # make each 2011 district's shares add to exactly 1 at six decimals (rounding goes to the largest part)
    for c in cross:
        d = round(1 - sum(t["share"] for t in c["to"]), 6)
        if d: max(c["to"], key=lambda t: t["share"])["share"] = round(max(c["to"], key=lambda t: t["share"])["share"] + d, 6)
    # districts made from 2011 districts: area share of the current district coming from each
    states = []
    for sname, g in a2.groupby("state"):
        ds = []
        for _, r in g.sort_values("dslug").iterrows():
            f = fr[fr.shapeID == r.shapeID]; km = f.km2.sum()
            frm = [{"census": int(x.code), "name": CDT[int(x.code)]["name"], "share": round(x.km2 / km, 4), "w": round(x.km2 / km, 6)} for _, x in f.sort_values("km2", ascending=False).iterrows()] if km else []
            ds.append({"id": r.dslug, "name": r.shapeName, "shapeID": r.shapeID, "areaKm2": round(r.areaKm2, 1), "pop2011": int(f["pop"].sum()), "from": frm})
        # 2011 states and districts this state is made from (parts over 1% of a 2011 district; smaller ones are boundary slivers)
        main = fr[fr.shapeID.isin(g.shapeID)]
        big = {int(c) for c, gg in main.groupby("code") if gg.km2.sum() / fr[fr.code == c].km2.sum() > 0.01}
        cst = sorted({CDT[c]["st"] for c in big})
        whole = len(cst) == 1 and big == {k for k in CDT if CDT[k]["st"] == cst[0]} and all(fr[(fr.code == c) & fr.shapeID.isin(g.shapeID)].km2.sum() / fr[fr.code == c].km2.sum() > 0.99 for c in big)
        states.append({"id": slug(sname), "name": sname, "iso": str(a1[a1.shapeName == sname].shapeISO.iloc[0]), "districts": ds,
                       "census": {"states2011": [{"code": c, "name": CST[c]["name"], "pop2011": CST[c]["pop"], "areaKm2": CST[c]["area"]} for c in cst],
                                  "pop2011": sum(d["pop2011"] for d in ds), "unchanged": bool(whole),
                                  "areaKm2": CST[cst[0]]["area"] if whole else None,
                                  "subDistrictAreasKm2": CSD[cst[0]] if whole else None,
                                  "areaOutside": sorted(CDT[c]["name"] for c in big if c in {o["census"] for o in off})}})
    # conservation per Census 2011 state: the parts of its districts add up exactly to its total
    by11 = defaultdict(int)
    for c in cross:
        for t in c["to"]: by11[c["state"]] += t["pop"]
    cons = [{"code": k, "name": CST[k]["name"], "census": CST[k]["pop"], "parts": by11[k], "exact": by11[k] == CST[k]["pop"]} for k in sorted(CST) if k in by11]
    spine = {"about": "India, district by district: the spine (research/2026-12/india-heat-atlas/spine.py). Do not edit by hand.",
             "sources": {"districts": "iha-gb-adm2", "states": "iha-gb-adm1", "districts2011": "iha-datameet", "population": "iha-census-a01", "distribution": "iha-worldpop"},
             "boundaries": "Indicative. Districts: geoBoundaries gbOpen IND ADM2 (2021), from Pathways Data Pvt. Ltd. and the Local Government Directory, ODbL 1.0. States and union territories: geoBoundaries gbOpen IND ADM1, from the DataMeet India community, CC BY 2.5 IN.",
             "states": sorted(states, key=lambda s: s["id"]), "crosswalk": sorted(cross, key=lambda c: c["census"]), "areaCheck": area_check, "conservation": cons}
    with open(os.path.join(OUT, "spine.json"), "w") as f: json.dump(spine, f, indent=0, sort_keys=True, ensure_ascii=False)
    geometry(a2)
    weights(a2, A2)
    print(json.dumps({"states": len(states), "districts": int(len(a2)), "census2011": len(cross), "areaCheck": area_check, "exact": all(c["exact"] for c in cons)}))


def quantize(geoms, width=1000, pad=4):
    """geoms: list of (id, shapely geom lon/lat). Equirectangular with cos(mid-lat); integers on a viewBox."""
    minx, miny, maxx, maxy = gpd.GeoSeries([g for _, g in geoms]).total_bounds
    k = np.cos(np.radians((miny + maxy) / 2)); sx = (width - 2 * pad) / ((maxx - minx) * k)
    H = int(round((maxy - miny) * sx)) + 2 * pad
    P = lambda x, y: (int(round((x - minx) * k * sx)) + pad, int(round((maxy - y) * sx)) + pad)
    out = []
    for i, g in geoms:
        parts = []
        polys = [g] if g.geom_type == "Polygon" else list(getattr(g, "geoms", []))
        for p in polys:
            if p.geom_type != "Polygon": continue
            for ring in [p.exterior] + list(p.interiors):
                pts = [P(x, y) for x, y in ring.coords]; q = [pts[0]]
                for pt in pts[1:]:
                    if pt != q[-1]: q.append(pt)
                if len(q) < 4: continue
                s = f"M{q[0][0]} {q[0][1]}" + "l" + " ".join(f"{b[0] - a[0]} {b[1] - a[1]}" for a, b in zip(q[:-1], q[1:])) + "z"
                parts.append(s)
        out.append({"id": i, "d": "".join(parts)})
    return {"viewBox": [0, 0, width, H], "proj": {"minLon": round(minx, 5), "maxLat": round(maxy, 5), "k": round(float(k), 6), "scale": round(float(sx), 6), "pad": pad}, "paths": out}


def simplified(a2, pct):
    with tempfile.TemporaryDirectory() as td:
        src, dst = os.path.join(td, "in.json"), os.path.join(td, "out.json")
        a2[["shapeID", "geometry"]].to_file(src, driver="GeoJSON")
        ms = os.path.join(HERE, "node_modules", ".bin", "mapshaper")
        subprocess.run([ms, "-i", src, "-simplify", f"{pct}%", "weighted", "keep-shapes", "-clean", "-o", "format=geojson", "precision=0.00001", dst], check=True, capture_output=True)
        return gpd.read_file(dst).set_index("shapeID").geometry


def geometry(a2):
    fine, coarse = simplified(a2, 6), simplified(a2, 1.5)
    for sname, g in a2.groupby("state"):
        q = quantize([(r.dslug, fine[r.shapeID]) for _, r in g.sort_values("dslug").iterrows()])
        q["state"] = slug(sname)
        with open(os.path.join(OUT, "geometry", f"{slug(sname)}.json"), "w") as f: json.dump(q, f, separators=(",", ":"))
    q = quantize([(f"{r.sslug}/{r.dslug}", coarse[r.shapeID]) for _, r in a2.sort_values(["sslug", "dslug"]).iterrows()], width=1000)
    # state outlines dissolved from the same simplified districts, so they sit exactly on the district borders
    from shapely.ops import unary_union
    st = [(ss, unary_union([coarse[r.shapeID].buffer(0) for _, r in g.iterrows()])) for ss, g in a2.sort_values("sslug").groupby("sslug")]
    o = quantize(st, width=1000)
    assert o["viewBox"] == q["viewBox"], "outline projection differs from the districts'"
    q["outlines"] = o["paths"]
    with open(os.path.join(OUT, "geometry", "india.json"), "w") as f: json.dump(q, f, separators=(",", ":"))


def weights(a2, A2):
    for name, (res, la, lo) in GRIDS.items():
        x0, y0, x1, y1 = BOX
        lats = np.arange(la + np.ceil((y0 - la) / res) * res, y1, res); lons = np.arange(lo + np.ceil((x0 - lo) / res) * res, x1, res)
        cells = gpd.GeoDataFrame({"lat": np.repeat(lats, len(lons)), "lon": np.tile(lons, len(lats))},
                                 geometry=[box(x - res / 2, y - res / 2, x + res / 2, y + res / 2) for y in lats for x in lons], crs=4326)
        fr = gpd.overlay(cells.to_crs(AEA), A2[["shapeID", "geometry"]], how="intersection", keep_geom_type=True)
        fr["km2"] = fr.area / 1e6; fr = fr[fr.km2 > 0.01].reset_index(drop=True)
        fr["wp"] = exact_extract(os.path.join(RAW, "wp", "ind_ppp_2011_1km_Aggregated_UNadj.tif"), fr.to_crs(4326), "sum", output="pandas")["sum"].fillna(0).values
        key = {r.shapeID: f"{r.sslug}/{r.dslug}" for _, r in a2.iterrows()}
        out = {}
        for sid, g in fr.groupby("shapeID"):
            aw = g.km2 / g.km2.sum(); pw = g.wp / g.wp.sum() if g.wp.sum() > 0 else aw
            out[key[sid]] = [[round(float(r.lat), 3), round(float(r.lon), 3), round(float(a), 6), round(float(p), 6)] for (_, r), a, p in zip(g.iterrows(), aw, pw)]
        # cells per median district (the unit rule's input) and per state
        with open(os.path.join(OUT, "weights", f"{name}.json"), "w") as f:
            json.dump({"grid": name, "res": res, "columns": ["lat", "lon", "areaWeight", "popWeight"], "districts": dict(sorted(out.items()))}, f, separators=(",", ":"))


def subdistricts():
    """Sub-districts, only for states where the fixed unit rule (units.js) allows them on a grid. For each: the
    sub-district list with its district, geometry/<state>.sub.json and weights/<grid>-sub.json. A sub-district belongs
    to the district holding the largest share of its area."""
    rule = json.loads(subprocess.run(["node", os.path.join(HERE, "units.js")], check=True, capture_output=True, text=True).stdout)
    spine = json.load(open(os.path.join(OUT, "spine.json")))
    key = {d["shapeID"]: (st["id"], d["id"]) for st in spine["states"] for d in st["districts"]}
    a2 = gpd.read_file(os.path.join(RAW, "gb", "IND-ADM2.geojson")).to_crs(4326)
    a2["geometry"] = a2.geometry.make_valid(); a2 = a2[a2.shapeID.isin(key)]
    a3 = gpd.read_file(os.path.join(RAW, "gb", "IND-ADM3.geojson")).to_crs(4326)
    a3["geometry"] = a3.geometry.make_valid()
    A2, A3 = a2.to_crs(AEA), a3.to_crs(AEA)
    ov = gpd.overlay(A3[["shapeID", "geometry"]].rename(columns={"shapeID": "sub"}), A2[["shapeID", "geometry"]], how="intersection", keep_geom_type=True)
    ov["a"] = ov.area
    of = ov.sort_values("a").groupby("sub").last()["shapeID"]
    a3["district"] = a3.shapeID.map(of); a3 = a3[a3.district.notna()]
    a3["state"] = a3.district.map(lambda s: key[s][0]); a3["dslug"] = a3.district.map(lambda s: key[s][1])
    a3["areaKm2"] = a3.to_crs(AEA).area / 1e6
    out = {}
    want = sorted({s for g, m in rule.items() for s, u in m.items() if u == "sub-district"})
    for st in want:
        g = a3[a3.state == st].copy(); ids = {}
        for i, r in g.sort_values(["dslug", "shapeName", "shapeID"]).iterrows():
            base = slug(r.shapeName) or "sub-district"; k = base; n = 2
            while f"{r.dslug}/{k}" in ids.values(): k = f"{base}-{n}"; n += 1
            ids[i] = f"{r.dslug}/{k}"
        g["sid"] = [ids[i] for i in g.index]
        out[st] = [{"id": r.sid, "district": r.dslug, "name": r.shapeName, "shapeID": r.shapeID, "areaKm2": round(r.areaKm2, 1)} for _, r in g.sort_values("sid").iterrows()]
        fine = simplified(g.rename(columns={}), 8)
        q = quantize([(r.sid, fine[r.shapeID]) for _, r in g.sort_values("sid").iterrows()]); q["state"] = st
        with open(os.path.join(OUT, "geometry", f"{st}.sub.json"), "w") as f: json.dump(q, f, separators=(",", ":"))
    for name, (res, la, lo) in GRIDS.items():
        states = [s for s in want if rule.get(name, {}).get(s) == "sub-district"]
        if not states: continue
        g = a3[a3.state.isin(states)].copy(); g["sid"] = None
        for st in states:
            m = {r["shapeID"]: r["id"] for r in out[st]}; g.loc[g.state == st, "sid"] = g.loc[g.state == st, "shapeID"].map(m)
        x0, y0, x1, y1 = g.total_bounds
        lats = np.arange(la + np.floor((y0 - la) / res) * res, y1 + res, res); lons = np.arange(lo + np.floor((x0 - lo) / res) * res, x1 + res, res)
        cells = gpd.GeoDataFrame({"lat": np.repeat(lats, len(lons)), "lon": np.tile(lons, len(lats))},
                                 geometry=[box(x - res / 2, y - res / 2, x + res / 2, y + res / 2) for y in lats for x in lons], crs=4326)
        fr = gpd.overlay(cells.to_crs(AEA), g.to_crs(AEA)[["shapeID", "geometry"]], how="intersection", keep_geom_type=True)
        fr["km2"] = fr.area / 1e6; fr = fr[fr.km2 > 0.01].reset_index(drop=True)
        fr["wp"] = exact_extract(os.path.join(RAW, "wp", "ind_ppp_2011_1km_Aggregated_UNadj.tif"), fr.to_crs(4326), "sum", output="pandas")["sum"].fillna(0).values
        sk = {r.shapeID: f"{r.state}/{r.sid}" for _, r in g.iterrows()}; res_ = {}
        for sid, h in fr.groupby("shapeID"):
            aw = h.km2 / h.km2.sum(); pw = h.wp / h.wp.sum() if h.wp.sum() > 0 else aw
            res_[sk[sid]] = [[round(float(r.lat), 3), round(float(r.lon), 3), round(float(a), 6), round(float(p), 6)] for (_, r), a, p in zip(h.iterrows(), aw, pw)]
        with open(os.path.join(OUT, "weights", f"{name}-sub.json"), "w") as f:
            json.dump({"grid": name, "res": res, "columns": ["lat", "lon", "areaWeight", "popWeight"], "subDistricts": dict(sorted(res_.items()))}, f, separators=(",", ":"))
    with open(os.path.join(OUT, "subdistricts.json"), "w") as f:
        json.dump({"about": "Sub-districts where the unit rule allows them (spine.py --sub). Boundaries: geoBoundaries gbOpen IND ADM3, ODbL 1.0. Do not edit by hand.", "states": out}, f, indent=0, sort_keys=True, ensure_ascii=False)
    print(json.dumps({s: len(v) for s, v in out.items()}))


if __name__ == "__main__":
    subdistricts() if "--sub" in sys.argv else main()

