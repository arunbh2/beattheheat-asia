#!/usr/bin/env python3
"""India, district by district: yearly heat counts from the observed records, for every cell and station over India.

Run on GitHub (.github/workflows/atlas-india-observed.yml), because the CPC files come to about 8 GB and are slow to
read from outside North America. Keeps only India and writes compact yearly counts, never the raw fields:

  cpc.npz    NOAA CPC Global Unified Temperature, 0.5 degree, 1981 to the latest full year (the atlas's record)
  imd.npz    India Meteorological Department gridded temperature, 1 degree (validation only: no licence is stated)
             with hits: days from March to May when the IMD cell passed 40 C, and when CPC, averaged to that
             1-degree cell, passed it too
  gsod.json  every NOAA GSOD station in India, the same counts (validation only)

The counts are the ones project.py writes for the models, so observed and projected are counted the same way:

  hot40  days with a maximum above 40 C, March to May
  run40  the longest run of such days, March to May
  hd35   days with a maximum above 35 C, all year
  txx    the hottest day of the year, C x 100
  tr26   nights with a minimum above 26 C, all year
  tr30   nights with a minimum above 30 C, all year
  mx, mn missing days in the year (maximum, minimum); mxm, mnm the most missing in any one month

A cell-year with missing days still has its counts; the completeness rule (atlas-core.js) decides later whether the
year counts. User agent: CommonShade-research/1.0 (non-commercial heat evidence site).

  python3 observed_fetch.py --out obs --first 1981 --last 2025
"""
import argparse, csv, io, json, os, sys, tempfile, time, urllib.request
import numpy as np

UA = "CommonShade-research/1.0 (non-commercial heat evidence site)"
CPC = "https://downloads.psl.noaa.gov/Datasets/cpc_global_temp/{v}.{y}.nc"
IMD = "https://imdpune.gov.in/cmpg/Griddata/{p}.php"
GSOD = "https://www.ncei.noaa.gov/data/global-summary-of-the-day/access/{y}/{s}.csv"
ISD = "https://www.ncei.noaa.gov/pub/data/noaa/isd-history.csv"
# CPC India box: centres 6.25..37.75 N, 67.25..97.75 E, so every IMD 1-degree cell (centres 7.5..37.5, 67.5..97.5)
# holds exactly four CPC cells
CLAT = np.arange(6.25, 37.76, 0.5); CLON = np.arange(67.25, 97.76, 0.5)
ILAT = np.arange(7.5, 37.51, 1.0); ILON = np.arange(67.5, 97.51, 1.0)
IND = ["hot40", "run40", "hd35", "txx", "tr26", "tr30", "mx", "mn", "mxm", "mnm"]


def get(url, data=None, tries=6, timeout=300):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if k == tries - 1: raise
        except Exception:
            if k == tries - 1: raise
        time.sleep(5 * (k + 1))


def months(year, n):
    d = np.arange(np.datetime64(f"{year}-01-01"), np.datetime64(f"{year}-01-01") + n)
    return d.astype("datetime64[M]").astype(int) % 12 + 1


def longest(b):
    """longest run of True along axis 0; b: [days, ...]"""
    run = np.zeros(b.shape[1:], np.int16); best = run.copy()
    for t in range(b.shape[0]):
        run = np.where(b[t], run + 1, 0).astype(np.int16); best = np.maximum(best, run)
    return best


def counts(tx, tn, mon):
    """tx, tn: [days, ...] in C with NaN for missing; mon: month of each day. Returns dict of arrays over [...]."""
    mam = (mon >= 3) & (mon <= 5)
    with np.errstate(invalid="ignore"):
        h40 = tx > 40.0
        out = {
            "hot40": h40[mam].sum(0), "run40": longest(h40[mam]), "hd35": (tx > 35.0).sum(0),
            "txx": np.where(np.isfinite(tx).any(0), np.round(np.nanmax(np.where(np.isfinite(tx), tx, -99), 0) * 100), -9999),
            "tr26": (tn > 26.0).sum(0), "tr30": (tn > 30.0).sum(0),
            "mx": (~np.isfinite(tx)).sum(0), "mn": (~np.isfinite(tn)).sum(0),
            "mxm": np.max([(~np.isfinite(tx[mon == m])).sum(0) for m in range(1, 13)], 0),
            "mnm": np.max([(~np.isfinite(tn[mon == m])).sum(0) for m in range(1, 13)], 0),
        }
    return {k: np.asarray(v, np.int16) for k, v in out.items()}


def cpc_year(v, y):
    import netCDF4
    raw = get(CPC.format(v=v, y=y))
    if raw is None: return None
    with tempfile.NamedTemporaryFile(suffix=".nc") as f:
        f.write(raw); f.flush()
        with netCDF4.Dataset(f.name) as ds:
            lat = ds["lat"][:]; lon = ds["lon"][:]
            i = [int(np.argmin(np.abs(lat - a))) for a in CLAT]; j = [int(np.argmin(np.abs(lon - b))) for b in CLON]
            assert np.allclose(lat[i], CLAT) and np.allclose(lon[j], CLON), "CPC grid changed"
            x = ds[v][:, min(i):max(i) + 1, min(j):max(j) + 1]
            x = np.ma.filled(x.astype("f4"), np.nan)
            la = np.asarray(lat[min(i):max(i) + 1], float)
            # CPC's file runs north to south; the stored grid runs south to north like CLAT. The test reads the file's
            # own order (an earlier test read CLAT's, so it never flipped), and the assert confirms the rows now match.
            if la[0] > la[-1]: x = x[:, ::-1, :]; la = la[::-1]
            assert np.allclose(la, CLAT) and np.allclose(np.asarray(lon[min(j):max(j) + 1], float), CLON), "CPC rows or columns out of order"
    return x


def imd_year(p, field, y):
    raw = get(IMD.format(p=p), data=f"{field}={y}".encode())
    n = len(raw) // (31 * 31 * 4)
    a = np.frombuffer(raw, "<f4", count=n * 961).reshape(n, 31, 31).astype("f4")
    return np.where(a > 99, np.nan, a)  # 99.9 marks no data


def to1deg(x):
    """CPC [days, 64, 62] -> IMD grid [days, 31, 31]: the mean of the four 0.5-degree cells inside each 1-degree cell.
    IMD 7.5 N spans 7..8, so it holds CPC rows 7.25 and 7.75 (indices 2, 3); IMD 67.5 E holds CPC 67.25 and 67.75 (0, 1)."""
    a = x[:, 2:64, 0:62]; d = a.shape[0]
    assert a.shape[1:] == (62, 62)
    a = a.reshape(d, 31, 2, 31, 2)
    import warnings
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        return np.nanmean(a, axis=(2, 4))


def gridded(out, first, last):
    cpc = {k: [] for k in IND}; imd = {k: [] for k in IND}; hits = {"imdHot": [], "bothHot": []}; years = []; imd_missing = []
    for y in range(first, last + 1):
        t0 = time.time()
        tx, tn = cpc_year("tmax", y), cpc_year("tmin", y)
        if tx is None or tn is None: print(f"CPC {y}: not found, stopping at {y - 1}"); break
        mon = months(y, tx.shape[0])
        c = counts(tx, tn, mon); [cpc[k].append(c[k]) for k in IND]
        try:
            ix, inn = imd_year("maxtemp", "maxtemp", y), imd_year("mintemp", "mintemp", y)
            if ix.shape[0] != tx.shape[0]: raise ValueError(f"{ix.shape[0]} days, CPC {tx.shape[0]}")
        except Exception as e:  # IMD may refuse this network or not have the year yet: CPC still counts, IMD says so
            print(f"IMD {y}: not read ({e})", flush=True); imd_missing.append(y)
            years.append(y); [imd[k].append(np.full((31, 31), -1, np.int16)) for k in IND]
            [hits[k].append(np.full((31, 31), -1, np.int16)) for k in hits]; continue
        m = counts(ix, inn, mon); [imd[k].append(m[k]) for k in IND]
        c1 = to1deg(tx)
        mam = (mon >= 3) & (mon <= 5)
        with np.errstate(invalid="ignore"):
            ih = (ix > 40.0) & mam[:, None, None]; bh = ih & (c1 > 40.0)
        hits["imdHot"].append(ih.sum(0).astype(np.int16)); hits["bothHot"].append(bh.sum(0).astype(np.int16)); years.append(y)
        print(f"{y}: CPC and IMD read in {time.time() - t0:.0f}s", flush=True)
    np.savez_compressed(os.path.join(out, "cpc.npz"), lat=CLAT, lon=CLON, years=np.array(years), **{k: np.stack(v) for k, v in cpc.items()})
    np.savez_compressed(os.path.join(out, "imd.npz"), lat=ILAT, lon=ILON, years=np.array(years), **{k: np.stack(v) for k, v in imd.items()},
                        **{k: np.stack(v) for k, v in hits.items()}, missing=np.array(imd_missing, int))


def gsod(out, first, last):
    rows = list(csv.DictReader(io.StringIO(get(ISD).decode("utf-8", "replace"))))
    st = [r for r in rows if r["CTRY"] == "IN" and r["LAT"] and r["LON"] and r["END"] >= f"{first}0101" and r["BEGIN"] <= f"{last}1231"]
    res = []
    for r in st:
        sid = r["USAF"] + r["WBAN"]; ys = {}
        for y in range(max(first, int(r["BEGIN"][:4])), min(last, int(r["END"][:4])) + 1):
            raw = get(GSOD.format(y=y, s=sid))
            if not raw: continue
            n = 366 if (y % 4 == 0 and (y % 100 or y % 400 == 0)) else 365
            tx = np.full(n, np.nan, "f4"); tn = np.full(n, np.nan, "f4"); base = np.datetime64(f"{y}-01-01")
            for d in csv.DictReader(io.StringIO(raw.decode("utf-8", "replace"))):
                k = int((np.datetime64(d["DATE"]) - base).astype(int))
                a, b = float(d["MAX"]), float(d["MIN"])
                if a < 9000: tx[k] = (a - 32) / 1.8
                if b < 9000: tn[k] = (b - 32) / 1.8
            c = counts(tx[:, None], tn[:, None], months(y, n))
            ys[y] = {k: int(v[0]) for k, v in c.items()}
        if ys: res.append({"id": sid, "name": r["STATION NAME"], "lat": float(r["LAT"]), "lon": float(r["LON"]), "years": ys})
        print(f"GSOD {sid}: {len(ys)} years", flush=True)
    json.dump({"source": "NOAA GSOD", "stations": res}, open(os.path.join(out, "gsod.json"), "w"), separators=(",", ":"), sort_keys=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="obs"); ap.add_argument("--first", type=int, default=1981)
    ap.add_argument("--last", type=int, default=2025); ap.add_argument("--part", choices=["grid", "gsod", "all"], default="all")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    if a.part in ("grid", "all"): gridded(a.out, a.first, a.last)
    if a.part in ("gsod", "all"): gsod(a.out, a.first, a.last)
