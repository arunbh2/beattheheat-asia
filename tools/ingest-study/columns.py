# Common Shade study importer: the PDF's text in reading order, column by column, page by page (PyMuPDF, already
# used by kg/harvest). Text blocks are grouped into columns by where each starts across the page, then read top to
# bottom. A numbered citation set as a superscript (smaller than its line, digits, commas and dashes only) is written
# as [[5,11-12]], so a marker is read from how it is printed and never guessed from a number in a sentence.
# Writes plain text to stdout. Usage: python3 -I tools/ingest-study/columns.py file.pdf
import re, sys
import pymupdf
doc = pymupdf.open(sys.argv[1])
out = []
for page in doc:
    w = page.rect.width
    blocks = []
    for b in page.get_text("dict")["blocks"]:
        if b.get("type") != 0:
            continue
        top = max((s["size"] for l in b["lines"] for s in l["spans"] if s["text"].strip()), default=0)
        lines = []
        prev = None
        for l in b["lines"]:
            t = ""
            for s in l["spans"]:
                x = s["text"]
                if s["size"] < top * 0.8 and re.fullmatch(r"\s*[\d,\u2013\u2212-]+\s*", x) and re.search(r"\d", x):
                    x = "[[" + x.strip().replace("\u2212", "\u2013") + "]]" + (" " if x.endswith(" ") else "")
                t += x
            # pieces of one printed line come as separate lines at the same height
            y = l["bbox"][3]
            if prev is not None and lines and abs(prev - y) < 4.5:
                lines[-1] += ("" if t.startswith("[[") else " ") + t
            else:
                lines.append(t)
                prev = y
        text = "\n".join(x.rstrip() for x in lines)
        if text.strip():
            blocks.append((b["bbox"][0], b["bbox"][1], text))
    col = lambda b: 0 if b[0] < w * 0.30 else (1 if b[0] < w * 0.62 else 2)
    blocks.sort(key=lambda b: (col(b), round(b[1], 1), b[0]))
    out.append("\n".join(b[2] for b in blocks))
sys.stdout.write("\n".join(out))
