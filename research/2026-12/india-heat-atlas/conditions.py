"""India, district by district: who lives there, from the Census of India 2011 (Phase 5).

The brief named the NFHS-5 district fact sheets. On 12 December 2026 their publisher's site (nfhsiips.in) offered
downloads only after a guest login or a form asking for a name, a mobile number and an email address; the brief's
rule is to stop at an account, and Common Shade sends no personal details. The Census of India 2011 tables below
need neither, carry the same district codes as the spine's crosswalk, and measure the conditions the brief lists:

  HL-14  (one table per 2011 district)  households with drinking water within the premises; with electricity as the
         main source of lighting; cooking with LPG or PNG, electricity or biogas (clean cooking fuel)
  C-08   (one table per state)          women aged 15 and above who completed at least matric or secondary school
  C-14   (one table per state)          people aged 60 and above, as a share of everyone

Each figure is the Census's own for a 2011 district. A current district's figure is carried from the 2011 districts it
was drawn from, weighted by where people lived (the spine's crosswalk weights, w), and says so. A 2011 figure is old:
it describes 2011, not today, and every page says which year.

Writes data/atlas-india/conditions.json. Downloads are cached in $IHA_RAW/census/ (tables published as .xls are converted once with LibreOffice's
soffice) and fetched politely (one request at
a time, a pause between, the site's own download links, a named user agent).

  IHA_RAW=... python -I research/2026-12/india-heat-atlas/conditions.py [--fetch]
"""
import json, os, re, subprocess, sys, threading, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
RAW = os.path.join(os.environ.get("IHA_RAW", os.path.join(HERE, "raw")), "census")
NADA = "https://censusindia.gov.in/nada/index.php"
UA = "CommonShade-research/1.0 (non-commercial heat evidence site)"
PAUSE = 0.6


def get(url, binary=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                b = r.read()
            time.sleep(PAUSE)
            return b if binary else b.decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001 - retried, then raised with the address
            if attempt == 3:
                raise RuntimeError(f"{url}: {e}")
            time.sleep(3 * (attempt + 1))


def catalog(prefix):
    """Every catalogue entry whose idno starts with prefix, as {idno: id}."""
    out, page = {}, 1
    while True:
        j = json.loads(get(f"{NADA}/api/catalog/search?sk={urllib.parse.quote(prefix)}&ps=100&page={page}"))["result"]
        for r in j["rows"]:
            if r["idno"].startswith(prefix):
                out[r["idno"]] = r["id"]
        if page * 100 >= int(j["found"]):
            return out
        page += 1


def fetch(idno, cid, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    html = get(f"{NADA}/catalog/{cid}/related-materials")
    links = sorted(set(re.findall(rf"{re.escape(NADA)}/catalog/{cid}/download/\d+", html)))
    if len(links) != 1:
        raise RuntimeError(f"{idno}: expected one download on the catalogue page, found {len(links)}")
    b = get(links[0], binary=True)
    if b.startswith(b"\xd0\xcf\x11\xe0"):  # the older .xls format: converted once with LibreOffice, already on the machine
        os.makedirs(os.path.dirname(path), exist_ok=True)
        xls = path[:-5] + ".xls"
        with open(xls, "wb") as f:
            f.write(b)
        prof = "file://" + os.path.join(os.path.dirname(path), ".lo-" + str(threading.get_ident()))  # one profile per worker
        subprocess.run(["soffice", f"-env:UserInstallation={prof}", "--headless", "--convert-to", "xlsx", "--outdir", os.path.dirname(path), xls], check=True, capture_output=True)
        os.remove(xls)
        if not os.path.exists(path):
            raise RuntimeError(f"{idno}: LibreOffice did not convert the .xls")
        return
    if not b.startswith(b"PK"):
        raise RuntimeError(f"{idno}: the download is not a spreadsheet")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(b)


def rows(path):
    import openpyxl
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    return [list(r) for r in ws.iter_rows(values_only=True)]


def num(x):
    try:
        return float(str(x).replace(",", "").strip())
    except (TypeError, ValueError):
        return None


def ff(r):
    out, last = [], None
    for c in r:
        if c not in (None, ""):
            last = re.sub(r"\s+", " ", str(c)).strip()
        out.append(last)
    return out


def hl14(path):
    """The district's own row (Total, no sub-district, no village): the three household shares, in per cent."""
    R = rows(path)
    a, b = ff(R[3]), [re.sub(r"\s+", " ", str(c)).strip() if c not in (None, "") else None for c in R[4]]
    col = lambda head, sub: next(i for i in range(len(a)) if a[i] and a[i].lower().startswith(head) and b[i] and b[i].lower().startswith(sub))
    w = col("location of drinking water", "within premises")
    e = col("main source of lighting", "electricity")
    fuel = [col("type of fuel used for cooking", s) for s in ("lpg/png", "electricity", "biogas")]
    for r in R[6:]:
        if r[4] is not None and str(r[4]).strip("0") == "" and str(r[6]).strip("0") == "" and str(r[9]).strip().lower() == "total":
            v = {"waterPremises": num(r[w]), "electricity": num(r[e]), "cleanFuel": round(sum(num(r[i]) or 0 for i in fuel), 1)}
            return int(str(r[2])), v
    raise RuntimeError(f"{path}: no district total row")


def c14(path):
    """People aged 60 and above, as a share of all ages, per 2011 district (total residence, persons)."""
    R = rows(path)
    assert str(R[1][4]).strip().lower() == "age-group" and str(R[3][5]).strip().lower() == "persons", f"{path}: C-14 layout changed"
    out = {}
    for r in R[7:]:
        if len(r) < 6 or r[2] in (None, "") or str(r[2]).strip("0") == "":
            continue
        d, age, t = int(str(r[2])), str(r[4] or "").strip().lower(), num(r[5])
        o = out.setdefault(d, {"all": None, "older": 0.0})
        if age == "all ages":
            o["all"] = t
        elif age in ("60-64", "65-69", "70-74", "75-79", "80+"):
            o["older"] += t or 0
    return {d: round(100 * o["older"] / o["all"], 1) for d, o in out.items() if o["all"]}


C08_UP = ("matric/secondary", "higher secondary", "non-technical diploma", "technical diploma", "graduate")


def c08(path):
    """Women aged 15 and above who completed at least matric or secondary school, as a share of all women 15 and above
    (those whose level was not classified stay in the denominator)."""
    R = rows(path)
    lev = ff(R[2])
    assert str(R[4][8]).strip().lower() == "females" and "total" in str(R[1][6]).lower(), f"{path}: C-08 layout changed"
    up = [i for i in range(len(lev)) if lev[i] and lev[i].lower().startswith(C08_UP) and str(R[4][i]).strip().lower() == "females"]
    assert len(up) == 5, f"{path}: expected five levels from matric up, found {len(up)}"
    out = {}
    for r in R[7:]:
        if len(r) < 45 or r[2] in (None, "") or str(r[2]).strip("0") == "" or str(r[4]).strip().lower() != "total":
            continue
        m = re.match(r"^(\d+)", str(r[5]).strip())
        if not m or int(m.group(1)) < 15:
            continue
        o = out.setdefault(int(str(r[2])), [0.0, 0.0])
        o[0] += sum(num(r[i]) or 0 for i in up)
        o[1] += num(r[8]) or 0
    return {d: round(100 * a / b, 1) for d, (a, b) in out.items() if b}


def main():
    spine = json.load(open(os.path.join(ROOT, "data/atlas-india/spine.json")))
    codes = sorted(c["census"] for c in spine["crosswalk"])
    states11 = sorted({c["state"] for c in spine["crosswalk"]})
    if "--fetch" in sys.argv:
        # four workers, each pausing between requests; Maharashtra (27, the pilot) first; a failed file is listed, not fatal
        jobs = []
        hl = {k: v for k, v in catalog("PC11_HL14-").items() if re.match(r"^PC11_HL14-\d\d-\d{3}$", k)}
        jobs += [(k, cid, os.path.join(RAW, "hl14", k.split("-")[-1] + ".xlsx")) for k, cid in hl.items()]
        for t in ("C14", "C08"):
            jobs += [(k, cid, os.path.join(RAW, t.lower(), k[-2:] + ".xlsx")) for k, cid in catalog(f"PC11_{t}-").items() if re.match(rf"^PC11_{t}-\d\d$", k) and k[-2:] != "00"]
        jobs.sort(key=lambda j: (j[0].split("-")[1] != "27", j[0]))
        failed = []

        def one(j):
            try:
                fetch(*j)
            except Exception as e:  # noqa: BLE001 - listed at the end
                failed.append(f"{j[0]}: {e}")
        with ThreadPoolExecutor(4) as ex:
            for n, _ in enumerate(ex.map(one, jobs), 1):
                if n % 25 == 0:
                    print(f"{n} of {len(jobs)}", flush=True)
        print(json.dumps({"files": len(jobs), "failed": failed}), flush=True)
        if failed:
            sys.exit(1)
    # read the 2011 districts
    D = {}
    xlsx = lambda d: sorted(f for f in os.listdir(d) if f.endswith(".xlsx"))  # LibreOffice leaves its .lo-* profiles beside them
    for f in xlsx(os.path.join(RAW, "hl14")):
        code, v = hl14(os.path.join(RAW, "hl14", f))
        D[code] = v
    for t, fn, key in (("c14", c14, "older"), ("c08", c08, "womenSchool")):
        for f in xlsx(os.path.join(RAW, t)):
            for code, v in fn(os.path.join(RAW, t, f)).items():
                D.setdefault(code, {})[key] = v
    missing = [c for c in codes if c not in D]
    # carry to current districts by the crosswalk weights (where people lived)
    keys = ["waterPremises", "electricity", "cleanFuel", "womenSchool", "older"]
    states = {}
    for st in spine["states"]:
        rec = {}
        for d in st["districts"]:
            parts = [(p["w"], D.get(p["census"], {})) for p in d["from"] if p["w"] > 0]
            v = {}
            for k in keys:
                have = [(w, x[k]) for w, x in parts if x.get(k) is not None]
                cover = sum(w for w, _ in have)
                v[k] = round(sum(w * x for w, x in have) / cover, 1) if cover >= 0.95 else None
            v["carried"] = len([1 for w, _ in parts if w >= 0.01]) > 1
            rec[d["id"]] = v
        states[st["id"]] = rec
    out = {"about": "Who lives there: Census of India 2011 household and population shares by district, carried to current districts by where people lived in 2011. A 2011 figure describes 2011.",
           "year": 2011, "sources": {"waterPremises": "iha-census-hl14", "electricity": "iha-census-hl14", "cleanFuel": "iha-census-hl14", "womenSchool": "iha-census-c08", "older": "iha-census-c14"},
           "districts2011": len(D), "notRead2011": missing, "states": states}
    with open(os.path.join(ROOT, "data/atlas-india/conditions.json"), "w") as f:
        json.dump(out, f, sort_keys=True, separators=(",", ":"))
        f.write("\n")
    print(json.dumps({"districts2011": len(D), "missing": len(missing), "states": len(states)}))


if __name__ == "__main__":
    main()
