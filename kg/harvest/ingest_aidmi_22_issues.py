#!/usr/bin/env python3
"""
Common Shade (beattheheat.asia) — AIDMI Southasiadisasters.net Corpus Ingestion Pipeline

Politely crawls the 22 verified AIDMI Southasiadisasters.net extreme heat issues
(plus Issue 218 on Parametric Insurance) from `aidmi_southasiadisasters_22_issues.json`,
discovers each issue's official PDF URL, downloads PDFs into gitignored `kg/raw_pdfs/aidmi/`,
extracts contributor metadata, article headings, and Knowledge Graph triples/short attributed
quotes (<= 240 chars) without republishing copyrighted full text, and emits a compact
`< 100 KB` JSON index ready for DuckDB and the Cloudflare Worker MCP Server.

Common Shade safeguards (added December 2026, see kg/harvest/README.md):
  - No individuals: the summary keeps only AIDMI's own description paragraphs, and sentences that name a
    person (or carry a byline, co-editor line or attribution dash) are dropped from summaries and quotes.
  - Quotes are verbatim sentences from inside the PDF (cover page skipped), with their PDF page number, and
    carry no figures (a quoted number would read as a checked statistic), no mastheads and no hyphenation breaks.
  - Keyword tags are MENTIONS with a count, never EVALUATES or STUDIES: a word appearing in an issue is not an
    evaluation. A tag is listed on the issue only when it recurs (MIN_MENTIONS).
  - Each record says whether its title was found in the PDF text or on AIDMI's issue page (some covers are images),
    and the month printed in the PDF's running header (page 2 on).
  - common_shade_pages keeps only pages that exist in the site checkout; the rest are named in _meta.

Respectful Crawling & Attribution Rules:
  - 1.5s delay between requests, polite User-Agent.
  - Original PDFs remain © All India Disaster Mitigation Institute (AIDMI); only structured
    bibliographic metadata, contributor/theme index, KG edges, and short attributed quotes
    with direct links back to `aidmi.org` are emitted into `data/static/aidmi_heat_corpus_kg.json`.

Dependencies:
  pip install requests beautifulsoup4 pymupdf

Usage:
  python3 kg/harvest/ingest_aidmi_22_issues.py \
    --seed data/kg/aidmi_southasiadisasters_22_issues.json \
    --pdf-dir kg/raw_pdfs/aidmi \
    --out data/static/aidmi_heat_corpus_kg.json
"""

from __future__ import annotations

import argparse
import json
import re
import time
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import requests
from bs4 import BeautifulSoup

try:
    import pymupdf as fitz  # PyMuPDF
except ImportError:
    fitz = None  # Allows metadata-only discovery if PyMuPDF is not yet installed

USER_AGENT = "CommonShadeKnowledgeGraph/1.0 (+https://beattheheat.asia/for-ai/; respectful academic indexing)"
REQUEST_DELAY_SEC = 1.5
TIMEOUT = 25
MAX_OUTPUT_BYTES = 100 * 1024  # 100 KB static JSON budget
MIN_MENTIONS = 3  # a keyword tag is listed on an issue only when it recurs this often
CREDIT = "All India Disaster Mitigation Institute (AIDMI), Southasiadisasters.net"
MONTHS = "January February March April May June July August September October November December".split()

# Sentences or paragraphs that name a person, carry a byline, or are page furniture are never quoted or summarised.
PERSON = re.compile(
    r"\b[A-Z][a-z]+ [A-Z]\. [A-Z][a-z]+|\b(?:Dr|Mr|Ms|Mrs|Prof|Shri|Smt)\.? [A-Z]|\bBy [A-Z]|[\u2013\u2014-]\s*[A-Z][a-z]+ [A-Z]"
    r"|\bCo-?editors?\b|^(?:He|She|His|Her)\b|\bAs [A-Z][a-z]+ [A-Z][a-z.]* (?:notes|says|writes|puts it)"
    # job titles (a contributor list), bylines ("Name*, AIDMI, India"), first-person testimony
    r"|\b(?:Adviser|Advisor|Director|Coordinator|Officer|Manager|Professor|Founder|CEO|Secretary|Fellow|Specialist|Chairperson)\b"
    r"|\*|\b[A-Z]{2,}[A-Za-z]*, (?:India|Pakistan|Bangladesh|Nepal|Sri Lanka|Kenya|UK|USA)\s+[a-z]|\b(?:I|My|me)\b"
)
# A heading run into the next sentence ("... Young Female Street Vendors A major challenge"): five capitalised words in a row.
RUN_ON = re.compile(r"(?:\b[A-Z][a-z]*\s+){5}")
# Page furniture: never quoted (mastheads, credits, all-capital headings, sentences opening on a quotation mark).
FURNITURE = re.compile(
    r"(?i:southasiadisasters)|\bIssue\b|\bVol\.?\b|(?i:image credit|source:|photo:|mailing list|public trust)"
    r"|\b[A-Z]{3,}(?:\s+[A-Z]{2,})+\b|^[\u201c\u201d\"']"
)
# For AIDMI's description paragraphs on the issue page: the masthead, footer and lead quotes only.
MASTHEAD = re.compile(r"^Southasiadisasters\.net,?\s+[Ii]ssue|(?i:mailing list|public trust)|^[\u201c\u201d\"']")
HEAT_WORDS = re.compile(r"\b(heatwaves?|heat waves?|extreme heat|cooling|parametric|heat action plans?|heat risk|heat stress)\b", re.I)

# Keyword-to-Common-Shade ontology mapping for deterministic baseline KG edges
INTERVENTION_RULES: dict[str, re.Pattern[str]] = {
    "cool_roofs": re.compile(r"\bcool roof|reflective coating|passive cooling\b", re.I),
    "parametric_heat_insurance": re.compile(r"\bparametric insurance|afat vimo|microinsurance|heat[- ]linked insurance\b", re.I),
    "early_warning_system": re.compile(r"\bearly warning|heat alert|threshold|forecast[- ]based\b", re.I),
    "heat_action_plan": re.compile(r"\bheat action plan|heatwave action plan|\bHAPs?\b", re.I),
    "nature_based_cooling": re.compile(r"\bnature[- ]based|urban green|tree canopy|green corridor\b", re.I),
    "cooling_centres": re.compile(r"\bcooling cent(re|er)|shelter home|shaded space\b", re.I),
    "school_heat_guidelines": re.compile(r"\bschools?\b[^.]{0,80}\bheat|\bheat[^.]{0,80}\bschools?\b", re.I),
    "sdrf_heat_finance": re.compile(r"\bSDRF|NDRF|SDMF|NDMF|16th Finance Commission|anticipatory finance\b", re.I),
}

GROUP_RULES: dict[str, re.Pattern[str]] = {
    "outdoor_workers": re.compile(r"\boutdoor worker|construction|street vendor|hawker|mobility workforce|gig worker\b", re.I),
    "small_businesses": re.compile(r"\bsmall business|MSME|micro[- ]enterprise|informal business\b", re.I),
    "women_and_care": re.compile(r"\bwomen|unpaid care|maternal|pregnant|gender\b", re.I),
    "informal_settlements": re.compile(r"\bslum|informal settlement|tin roof|urban poor\b", re.I),
    "farmers_rural": re.compile(r"\bcotton farmer|farmer|pastoral|dryland|agricultural\b", re.I),
    "children_schools": re.compile(r"\bchildren|student|school\b", re.I),
}


def make_session() -> requests.Session:
    s = requests.Session()
    s.headers.update({"User-Agent": USER_AGENT})
    return s


def discover_pdf_and_summary(http: requests.Session, issue_url: str, known_pdf: str | None) -> tuple[str | None, str, list[str]]:
    """Fetch an AIDMI issue page, locate its PDF link, summary text, and listed article titles."""
    if known_pdf and issue_url.lower().endswith(".pdf"):
        return known_pdf, "", []

    for attempt in range(3):  # a dropped connection is retried, politely
        try:
            r = http.get(issue_url, timeout=TIMEOUT)
            r.raise_for_status()
            break
        except requests.RequestException:
            if attempt == 2:
                raise
            time.sleep(REQUEST_DELAY_SEC * 4)
    soup = BeautifulSoup(r.text, "html.parser")

    pdf_url = known_pdf
    if not pdf_url:
        for a in soup.find_all("a", href=True):
            href = a["href"].strip()
            if ".pdf" in href.lower():
                pdf_url = urllib.parse.urljoin(issue_url, href)
                break

    paragraphs = [p.get_text(" ", strip=True) for p in soup.find_all("p")]
    summary = clean_summary(paragraphs)
    if not summary:  # fall back to AIDMI's own meta description, through the same filters
        meta = soup.find("meta", attrs={"name": "description"}) or soup.find("meta", attrs={"property": "og:description"})
        summary = clean_summary([meta.get("content", "")]) if meta else ""

    # The page's <li> items are the site menu ("Emerging Areas for Action" and so on), not the issue's articles,
    # so no article list is taken from the page. The third value is the page's own heading, to check the title.
    head = soup.find("h1") or soup.title
    heading = re.sub(r"\s+-\s+The All India Disaster Mitigation Institute\s*$", "", head.get_text(" ", strip=True)) if head else ""
    return pdf_url, summary, [heading] if heading else []


def latin(text: str) -> bool:
    letters = [c for c in text if c.isalpha()]
    return bool(letters) and sum(c.isascii() for c in letters) / len(letters) > 0.9


def sentences_of(text: str) -> list[str]:
    # A middle initial ("R. Bhatt") is not the end of a sentence: protect it so the name check sees the whole name.
    text = re.sub(r"\b([A-Z])\. (?=[A-Z])", "\\1\u2024 ", text)
    return [x.replace("\u2024", ".") for x in [x.strip() for x in re.split(r"(?:(?<=[.])|(?<=[.][\u201d\"\u2019]))\s+(?=[A-Z\u201c\"])", text) if x.strip()]]


def clean_summary(paragraphs: list[str], limit: int = 320) -> str:
    """AIDMI's own description of the issue: whole sentences, no masthead, co-editors, lead quotes or footer."""
    kept: list[str] = []
    for para in paragraphs:
        if len(para) < 40 or not latin(para) or MASTHEAD.search(para):
            continue
        for sent in sentences_of(para):
            words = sent.split()
            listy = sum(w[:1].isupper() for w in words) > len(words) / 2  # a run of names or organisations
            if PERSON.search(sent) or MASTHEAD.search(sent) or sent.endswith(":") or listy:
                continue
            if len(" ".join(kept + [sent])) > limit:
                if kept:
                    return " ".join(kept)
                continue
            kept.append(sent)
    return " ".join(kept)


REVIEW: dict[str, set[str]] = {}  # issue id -> quotes a person set aside (kg/harvest/quote-review.json)


def quotable(sent: str, issue_id: str = "") -> bool:
    if any(sent.startswith(prefix) for prefix in REVIEW.get(issue_id, ())):
        return False
    return (80 <= len(sent) <= 240 and len(sent.split()) >= 10 and re.match(r"[A-Z][a-z]", sent) is not None
            and sent.endswith(".") and not re.search(r"\d", sent) and not re.search(r"\w- \w", sent)
            and not PERSON.search(sent) and not FURNITURE.search(sent) and not RUN_ON.search(sent)
            and HEAT_WORDS.search(sent) is not None)


def download_and_extract_pdf(http: requests.Session, pdf_url: str, dest_path: Path, issue_id: str = "") -> dict[str, Any]:
    """Download PDF locally (gitignored) and extract page count, matched ontology tags, and short quotes."""
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    if not dest_path.exists():
        r = http.get(pdf_url, timeout=TIMEOUT, stream=True)
        r.raise_for_status()
        with dest_path.open("wb") as f:
            for chunk in r.iter_content(chunk_size=65536):
                if chunk:
                    f.write(chunk)

    if fitz is None:
        return {"pages": None, "interventions": [], "groups": [], "key_quotes": [], "note": "Install pymupdf to extract PDF internals"}

    doc = fitz.open(dest_path)
    pages_text = [re.sub(r"\s+", " ", page.get_text("text")) for page in doc]
    page_count = len(doc)
    doc.close()
    text = " ".join(pages_text)

    def counts(rules: dict[str, re.Pattern[str]]) -> dict[str, int]:
        return {k: n for k, pat in rules.items() if (n := len(pat.findall(text)))}

    # Up to 2 verbatim sentences from inside the issue (page 1 is the cover), from different pages, with their page.
    quotes: list[dict[str, Any]] = []
    for number, page_text in enumerate(pages_text[1:], start=2):
        for sent in sentences_of(page_text):
            if quotable(sent, issue_id) and all(q["text"] != sent for q in quotes):
                quotes.append({"text": sent, "pdf_page": number})
                break
        if len(quotes) >= 2:
            break

    # The running header from page 2 on; cover mastheads are sometimes a stale template ("May 2024" on a 2025 issue).
    month = re.search(r"\b(" + "|".join(MONTHS) + r")\s*,?\s*(\d{4})\b", pages_text[1] if len(pages_text) > 1 else "")
    return {
        "pages": page_count,
        "intervention_mentions": counts(INTERVENTION_RULES),
        "group_mentions": counts(GROUP_RULES),
        "key_quotes": quotes,
        "pdf_month": f"{month.group(2)}-{MONTHS.index(month.group(1)) + 1:02d}" if month else None,
        "pdf_letters": re.sub(r"[^a-z]", "", text.lower()),
    }


def site_pages(root: Path, paths: list[str]) -> tuple[list[str], list[str]]:
    """Keep the Common Shade pages that exist in the checkout; return (kept, missing)."""
    kept, missing = [], []
    for path in paths:
        (kept if (root / path.strip("/") / "index.html").is_file() else missing).append(path)
    return kept, missing


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest AIDMI's Southasiadisasters.net heat issues into Common Shade KG JSON.")
    parser.add_argument("--seed", default="data/kg/aidmi_southasiadisasters_22_issues.json", help="Seed JSON path")
    parser.add_argument("--pdf-dir", default="kg/raw_pdfs/aidmi", help="Local gitignored directory for downloaded PDFs")
    parser.add_argument("--out", default="data/static/aidmi_heat_corpus_kg.json", help="Compact output JSON (<100 KB)")
    parser.add_argument("--site-root", default=".", help="Site checkout, to keep only Common Shade pages that exist")
    parser.add_argument("--review", default="kg/harvest/quote-review.json", help="Quotes set aside by a person, with reasons")
    parser.add_argument("--metadata-only", action="store_true", help="Skip PDF downloads; index page metadata only")
    args = parser.parse_args()

    seed = json.loads(Path(args.seed).read_text(encoding="utf-8"))
    if Path(args.review).is_file():
        for row in json.loads(Path(args.review).read_text(encoding="utf-8"))["set_aside"]:
            REVIEW.setdefault(row["id"], set()).add(row["starts"])
    http = make_session()
    pdf_dir = Path(args.pdf_dir)
    root = Path(args.site_root)

    enriched_issues: list[dict[str, Any]] = []
    kg_edges: list[dict[str, Any]] = []
    pages_not_found: dict[str, list[str]] = {}

    for item in seed["issues"]:
        issue_id = item["id"]
        print(f"Processing {issue_id}: {item['title']}")
        try:
            pdf_url, summary, heading = discover_pdf_and_summary(http, item["url"], item.get("pdf_url"))
        except Exception as exc:
            print(f"  [warn] Page fetch failed for {issue_id}: {exc}")
            pdf_url, summary, heading = item.get("pdf_url"), "", []

        pdf_info: dict[str, Any] = {"pages": None, "intervention_mentions": {}, "group_mentions": {}, "key_quotes": [], "pdf_month": None, "pdf_letters": ""}
        if pdf_url and not args.metadata_only:
            try:
                filename = f"snet-{item['issue_number']}.pdf"
                pdf_info = download_and_extract_pdf(http, pdf_url, pdf_dir / filename, issue_id)
            except Exception as exc:
                print(f"  [warn] PDF extraction failed for {issue_id}: {exc}")

        pages, missing = site_pages(root, item["common_shade_pages"])
        if missing:
            pages_not_found[issue_id] = missing
        letters = lambda x: re.sub(r"[^a-z]", "", x.lower())
        title_in_pdf = bool(pdf_info.get("pdf_letters")) and letters(item["title"]) in pdf_info["pdf_letters"]
        title_on_page = bool(heading) and letters(item["title"]) in letters(heading[0])
        inv = {k: n for k, n in pdf_info["intervention_mentions"].items() if n >= MIN_MENTIONS}
        grp = {k: n for k, n in pdf_info["group_mentions"].items() if n >= MIN_MENTIONS}

        enriched_issues.append({
            "id": issue_id,
            "issue_number": item["issue_number"],
            "date": item["date"],
            "date_in_pdf": pdf_info["pdf_month"],
            "title": item["title"],
            "title_in_pdf": title_in_pdf,
            "title_on_page": title_on_page if heading else None,
            "url": item["url"],
            "pdf_url": pdf_url,
            "pages": pdf_info["pages"],
            "kind": "Practitioner newsletter issue (a collection of short articles)",
            "credit": CREDIT,
            "places": item["places"],
            "themes": item["themes"],
            "interventions": sorted(inv, key=lambda k: (-inv[k], k)),
            "groups": sorted(grp, key=lambda k: (-grp[k], k)),
            "common_shade_pages": pages,
            "summary": summary,
            "attributed_quotes": [{**q, "credit": CREDIT, "source_url": pdf_url or item["url"]} for q in pdf_info["key_quotes"]],
        })

        for rel_rules, mentions in (("intervention", inv), ("group", grp)):
            for dst, n in mentions.items():
                kg_edges.append({"src": issue_id, "rel": "MENTIONS", "dst": dst, "dst_kind": rel_rules, "mentions": n, "source_url": item["url"]})

        time.sleep(REQUEST_DELAY_SEC)

    payload = {
        "_meta": {
            "dataset": "AIDMI Southasiadisasters.net extreme heat issues: an index",
            "publisher": "All India Disaster Mitigation Institute (AIDMI), Ahmedabad, India",
            "attribution": f"{CREDIT} (https://aidmi.org/). Credit AIDMI and link the issue whenever a record is used.",
            "index_url": seed["_meta"].get("index_url"),
            "index_license": "The index (fields, tags, structure) is compiled by Common Shade and shared under CC BY 4.0. Titles, "
                             "descriptions and quoted sentences are AIDMI's own words, quoted with credit, and are not covered by that "
                             "licence. The issues remain copyright AIDMI and are linked, never republished.",
            "method": "Each issue page and PDF was read once with a polite, named user agent. The summary is AIDMI's own description "
                      "of the issue, with names left out. Quotes are verbatim sentences from inside the PDF, with the page, and carry "
                      "no figures. Interventions and groups are keyword matches listed when they recur at least "
                      f"{MIN_MENTIONS} times (edges MENTIONS, with the count): matched by script, not reviewed by a person, and "
                      "never a judgement of what an issue evaluates. Places and themes come from the seed index and are editorial.",
            "limits": "Each issue gathers short articles by many contributors; a quote or tag describes the issue, not a checked "
                      "finding. Figures are left out on purpose: read them in the issue itself.",
            "ingested_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "issue_count": len(enriched_issues),
            "edge_count": len(kg_edges),
            "relations": {"MENTIONS": "The issue's text uses the tag's keywords at least MIN_MENTIONS times; 'mentions' is the count."},
            "pages_not_found": pages_not_found,
        },
        "issues": enriched_issues,
        "edges": kg_edges,
    }

    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    size = len(raw.encode("utf-8"))
    if size > MAX_OUTPUT_BYTES:
        raise SystemExit(f"Index is {size / 1024:.1f} KB, over the {MAX_OUTPUT_BYTES // 1024} KB budget; nothing written.")

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(raw, encoding="utf-8")
    print(f"Wrote {out_path} ({size / 1024:.1f} KB, {len(enriched_issues)} issues, {len(kg_edges)} KG edges)")
    for issue in enriched_issues:
        flags = []
        if not issue["title_in_pdf"] and not issue["title_on_page"]:
            flags.append("title found neither in the PDF text nor on the issue page")
        if issue["date_in_pdf"] and issue["date_in_pdf"] != issue["date"]:
            flags.append(f"PDF says {issue['date_in_pdf']}, seed says {issue['date']}")
        if flags:
            print(f"  [check] {issue['id']}: {'; '.join(flags)}")
    for issue_id, missing in pages_not_found.items():
        print(f"  [pages] {issue_id}: no such Common Shade page {', '.join(missing)}")


if __name__ == "__main__":
    main()
