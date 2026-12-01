#!/usr/bin/env python3
# Common Shade: reads the OECD Creditor Reporting System extract of private philanthropy for development (a
# pipe-separated file the site's editor shared on 1 December 2026; 152,728 rows, 2009 to 2025, 46 donors) and writes:
#   donors.json       every donor in the file, with the number of rows, rows to South and Southeast Asia, and rows
#                     marked for climate adaptation (counts only: no money is added up)
#   heat-grants.json  every row to a South or Southeast Asian recipient whose title or descriptions name heat, cooling
#                     or heat stress, with the matched words, the reviewer's relevance coding and the OECD references
# The source file itself is not kept in the repository (116 MB). Run: python3 -I extract.py /path/to/file.txt
import csv, json, re, sys, collections, os
csv.field_size_limit(10**9)
SRC = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
ASIA = {"India","Bangladesh","Pakistan","Nepal","Sri Lanka","Bhutan","Maldives","Indonesia","Viet Nam","Thailand","Philippines","Cambodia","Myanmar","Lao People's Democratic Republic","Malaysia","Timor-Leste","Far East Asia, regional","South Asia, regional","South & Central Asia, regional","Asia, regional"}
RX = re.compile(r"\b(heat ?waves?|extreme heat|heat stress|heat[- ]related|heat action|urban heat|cooling|cool roofs?|thermal comfort|extreme temperatures?|heat[- ]and[- ]drought|heat health|decrease heat)\b", re.I)
# reviewer's coding by (donor, project number): direct (the grant is about heat or cooling), related (heat is one named
# part of a wider purpose), out (heat appears only as background). Written by hand from each row's own descriptions.
CODE = json.load(open(os.path.join(HERE, "coding.json")))
donors = collections.defaultdict(lambda: {"rows": 0, "rows_asia": 0, "rows_asia_adaptation_marked": 0, "years": set()})
grants = []
for r in csv.DictReader(open(SRC, encoding="utf-8", newline=""), delimiter="|"):
    d = donors[r["DonorNameE"]]; d["rows"] += 1; d["years"].add(r["Year"])
    if r["RecipientNameE"] not in ASIA: continue
    d["rows_asia"] += 1
    if r["ClimateAdaptation"] in ("1", "2"): d["rows_asia_adaptation_marked"] += 1
    t = " ".join([r["ProjectTitle"], r["ShortDescription"], r["LongDescription"]])
    m = RX.search(t)
    if not m: continue
    k = f'{r["DonorNameE"]}|{r["ProjectNumber"]}'
    c = CODE.get(k, {"relevance": "not coded", "note": ""})
    grants.append({"year": r["Year"], "donor": r["DonorNameE"], "recipient_country": r["RecipientNameE"], "crs_id": r["CrsID"], "project_number": r["ProjectNumber"],
        "title": (r["ProjectTitle"] or r["ShortDescription"]).strip(), "purpose": r["PurposeNameE"], "channel": r["ChannelOfDeliveryName"],
        "usd_commitment_millions": r["USD_Commitment"] or None, "usd_disbursement_millions": r["USD_Extended"] or None,
        "climate_adaptation_marker": r["ClimateAdaptation"] or None, "matched": m.group(0), "relevance": c["relevance"], "note": c["note"]})
out = [{"donor": k, "rows": v["rows"], "rows_asia": v["rows_asia"], "rows_asia_adaptation_marked": v["rows_asia_adaptation_marked"], "years": f'{min(v["years"])} to {max(v["years"])}'} for k, v in sorted(donors.items())]
json.dump({"source": "OECD Creditor Reporting System, private philanthropy for development (copy shared by the editor, 1 December 2026)", "note": "Counts of rows only; amounts are never added up.", "donors": out}, open(os.path.join(HERE, "donors.json"), "w"), indent=1)
json.dump({"source": "as donors.json", "units": "OECD reports amounts in millions of US dollars; commitment and disbursement are different things and are never added", "grants": grants}, open(os.path.join(HERE, "heat-grants.json"), "w"), indent=1)
print(len(out), "donors;", len(grants), "heat-matching rows to South and Southeast Asia;", collections.Counter(g["relevance"] for g in grants))
