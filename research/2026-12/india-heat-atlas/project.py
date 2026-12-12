#!/usr/bin/env python3
"""India, district by district: yearly heat counts from one NEX-GDDP-CMIP6 model, for every 0.25-degree cell over India.

Run on GitHub (.github/workflows/atlas-india-projections.yml), one job per model, because each model's daily files come
to about 90 GB. Reads the public AWS Open Data bucket anonymously over HTTPS (no account, no key; licence CC0 since
September 2022, as the registry page states). Keeps only the India box and writes one compressed file of yearly counts
per cell, never the raw fields:

  hot40  days with a maximum above 40 C, March to May          (the observed indicator's counting line)
  run40  the longest run of such days, March to May
  hd35   days with a maximum above 35 C, all year              (CCKP's hot days, for the consistency check)
  txx    the hottest day of the year, C x 100
  tr26   nights with a minimum above 26 C, all year            (CCKP's tropical nights)
  tr30   nights with a minimum above 30 C, all year

Years: historical 1985-2014 (1995-2014 is the reference period; 1985-2014 is the Telangana benchmark's), SSP2-4.5 and SSP5-8.5 2015-2100, so fixed periods and the
20-year warming-level windows from the IPCC AR6 Atlas table can both be read later. A model missing a scenario writes
what it has and says so; it is left out of that scenario's ensemble, never filled.

  python3 project.py --model ACCESS-CM2 --out out/
  python3 project.py --list            # models with tasmax and tasmin for historical and at least one scenario
"""
import argparse, concurrent.futures as cf, json, os, re, sys, tempfile, time, urllib.request, xml.etree.ElementTree as ET
import warnings
import numpy as np
warnings.filterwarnings("ignore", "All-NaN slice")

BUCKET = "https://nex-gddp-cmip6.s3-us-west-2.amazonaws.com"
UA = "CommonShade-research/1.0 (non-commercial heat evidence site)"
# India box on the NEX grid: lat = -59.875 + 0.25 i, lon = 0.125 + 0.25 j
I0, I1, J0, J1 = 264, 390, 272, 391          # 6.125..37.375 N, 68.125..97.625 E
YEARS = {"historical": range(1985, 2015), "ssp245": range(2015, 2101), "ssp585": range(2015, 2101)}
K40, K35, K26, K30 = 313.15, 308.15, 299.15, 303.15


def get(url, tries=5):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as e:  # network trouble: back off and retry
            if k == tries - 1:
                raise
            time.sleep(4 * (k + 1))


def listing(prefix, delim=True):
    out, token = [], None
    while True:
        q = f"{BUCKET}/?list-type=2&prefix={prefix}" + ("&delimiter=/" if delim else "") + (f"&continuation-token={urllib.parse.quote(token)}" if token else "")
        x = ET.fromstring(get(q)); ns = {"s": x.tag.split("}")[0][1:]}
        out += [e.text for e in x.findall("s:CommonPrefixes/s:Prefix", ns)] + [e.text for e in x.findall("s:Contents/s:Key", ns)]
        t = x.find("s:NextContinuationToken", ns)
        if t is None: return out
        token = t.text


import urllib.parse  # noqa: E402


def files_for(model, scen, var):
    """{year: key}, choosing the latest version (v2.0 over v1.1 over none) for each year."""
    members = [p for p in listing(f"NEX-GDDP-CMIP6/{model}/{scen}/") if p.endswith("/")]
    if not members: return {}, None
    member = sorted(members)[0]
    keys = listing(f"{member}{var}/", delim=False)
    best = {}
    for k in keys:
        m = re.search(r"_(\d{4})(?:_v(\d+)\.(\d+))?\.nc$", k)
        if not m: continue
        y, v = int(m.group(1)), (int(m.group(2) or 0), int(m.group(3) or 0))
        if y not in best or v > best[y][0]: best[y] = (v, k)
    return {y: k for y, (v, k) in best.items()}, member.rstrip("/").split("/")[-1]


def months_of(h5):
    import cftime
    t = h5["time"]; units = t.attrs["units"].decode() if isinstance(t.attrs["units"], bytes) else t.attrs["units"]
    cal = t.attrs.get("calendar", b"standard"); cal = cal.decode() if isinstance(cal, bytes) else cal
    return np.array([d.month for d in cftime.num2date(t[:], units, cal)]), cal


def longest_run(mask):
    """mask: (days, cells) bool -> longest run of True along days for each cell."""
    run = np.zeros(mask.shape[1], np.int16); best = run.copy()
    for d in range(mask.shape[0]):
        run = np.where(mask[d], run + 1, 0); best = np.maximum(best, run)
    return best


def one(key, var):
    import h5py
    fd, tmp = tempfile.mkstemp(suffix=".nc"); os.close(fd)
    try:
        with open(tmp, "wb") as f: f.write(get(f"{BUCKET}/{key}"))
        with h5py.File(tmp, "r") as h:
            mon, cal = months_of(h)
            lat = h["lat"][I0:I1]; lon = h["lon"][J0:J1]
            a = h[var][:, I0:I1, J0:J1].astype(np.float32)
            fill = h[var].attrs.get("_FillValue", 1e20)
        # ensemble_prep.py places cells from lat0 and lon0 in steps of +0.25, so the grid has to run south to north and
        # west to east; a file in another order stops the run rather than landing upside down
        assert np.allclose(np.diff(lat), 0.25) and np.allclose(np.diff(lon), 0.25), "NEX grid not ascending in 0.25 degree steps"
        a[(a > 1e19) | (a == fill)] = np.nan
        n = a.shape[1] * a.shape[2]; a = a.reshape(a.shape[0], n)
        land = np.isfinite(a).all(axis=0)
        mam = (mon >= 3) & (mon <= 5)
        res = {"cal": cal, "lat0": float(lat[0]), "lon0": float(lon[0]), "shape": [int(I1 - I0), int(J1 - J0)], "days": int(a.shape[0]), "missing": int((~np.isfinite(a)).sum(axis=0)[land].max(initial=0))}
        with np.errstate(invalid="ignore"):
            if var == "tasmax":
                h40 = a[mam] > K40
                res["hot40"] = h40.sum(0).astype(np.int16); res["run40"] = longest_run(h40)
                res["hd35"] = (a > K35).sum(0).astype(np.int16)
                res["txx"] = np.round((np.nanmax(a, 0) - 273.15) * 100).astype(np.int16) if land.any() else np.zeros(n, np.int16)
            else:
                res["tr26"] = (a > K26).sum(0).astype(np.int16); res["tr30"] = (a > K30).sum(0).astype(np.int16)
        for k in ("hot40", "run40", "hd35", "txx", "tr26", "tr30"):
            if k in res: res[k][~land] = -1
        return res
    finally:
        os.remove(tmp)


def models():
    ms = [p.rstrip("/").split("/")[-1] for p in listing("NEX-GDDP-CMIP6/") if p.endswith("/")]
    ok = []
    for m in ms:
        have = {}
        for s in YEARS:
            have[s] = all(files_for(m, s, v)[0] for v in ("tasmax", "tasmin"))
        if have["historical"] and (have["ssp245"] or have["ssp585"]): ok.append({"model": m, **{s: have[s] for s in YEARS}})
    return ok


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--model"); ap.add_argument("--out", default="out"); ap.add_argument("--list", action="store_true")
    ap.add_argument("--years", help="limit, e.g. 1995-1996 for a dry run"); ap.add_argument("--workers", type=int, default=3)
    a = ap.parse_args()
    if a.list:
        print(json.dumps(models())); return
    os.makedirs(a.out, exist_ok=True)
    arrays, meta = {}, {"model": a.model, "source": BUCKET, "licence": "CC0 1.0 (NEX-GDDP-CMIP6, registry.opendata.aws/nex-gddp-cmip6)", "box": [I0, I1, J0, J1], "scenarios": {}, "files": 0, "seconds": 0}
    t0 = time.time()
    for scen, yrs in YEARS.items():
        if a.years:
            lo, hi = map(int, a.years.split("-")); yrs = [y for y in yrs if lo <= y <= hi]
        jobs = {}
        for var in ("tasmax", "tasmin"):
            fs, member = files_for(a.model, scen, var)
            missing = [y for y in yrs if y not in fs]
            meta["scenarios"].setdefault(scen, {"member": member, "missing": {}})["missing"][var] = missing
            for y in yrs:
                if y in fs: jobs[(var, y)] = fs[y]
        if not jobs: continue
        with cf.ThreadPoolExecutor(a.workers) as ex:
            fut = {ex.submit(one, k, var): (var, y) for (var, y), k in jobs.items()}
            for f in cf.as_completed(fut):
                var, y = fut[f]; r = f.result(); meta["files"] += 1
                meta["scenarios"][scen].setdefault("calendar", r["cal"]); meta["shape"] = r["shape"]; meta["lat0"] = r["lat0"]; meta["lon0"] = r["lon0"]
                for k in ("hot40", "run40", "hd35", "txx", "tr26", "tr30"):
                    if k in r: arrays[f"{scen}|{k}|{y}"] = r[k]
                print(f"{a.model} {scen} {var} {y} ({meta['files']}/{len(jobs)} in scenario, {time.time() - t0:.0f}s)", flush=True)
    meta["seconds"] = round(time.time() - t0)
    np.savez_compressed(os.path.join(a.out, f"{a.model}.npz"), **arrays)
    with open(os.path.join(a.out, f"{a.model}.json"), "w") as f: json.dump(meta, f, indent=1, sort_keys=True)
    print(json.dumps({k: v for k, v in meta.items() if k != "scenarios"}))


if __name__ == "__main__":
    sys.exit(main())
