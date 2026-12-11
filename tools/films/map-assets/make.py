#!/usr/bin/env python3
"""Builds the map layers for the map film (heat-asia-map) from Natural Earth (public domain, naturalearthdata.com).
Inputs (downloaded once, not committed): NE2_50M_SR_W.tif (Natural Earth II with shaded relief, 1:50m) and
ne_50m_admin_0_countries.geojson. Writes, in this folder, on one equirectangular grid (30 px per degree,
46°E to 152°E, 54°N to 24°S): relief.jpg (colour relief), shade.jpg (its grey tone, for the printed-atlas layer)
and outlines.svg (country borders; the region's countries carry class "r").
Usage: python3 -I make.py <NE2_50M_SR_W.tif> <ne_50m_admin_0_countries.geojson>"""
import json, sys, os
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__))
L, R, T, B, PPD = 46, 152, 54, -24, 30
W, H = (R - L) * PPD, (T - B) * PPD
REGION = {"IND", "BGD", "NPL", "LKA", "BTN", "PAK", "AFG", "MDV",  # South Asia
          "THA", "VNM", "KHM", "LAO", "MMR", "MYS", "SGP", "IDN", "PHL", "BRN", "TLS"}  # Southeast Asia
tif, geo = sys.argv[1], sys.argv[2]
im = Image.open(tif); ppd = im.size[0] / 360
c = im.crop((int((L + 180) * ppd), int((90 - T) * ppd), int((R + 180) * ppd), int((90 - B) * ppd))).convert("RGB").resize((W, H))
c.save(os.path.join(HERE, "relief.jpg"), quality=86)
ImageOps.autocontrast(ImageOps.grayscale(c), cutoff=1).save(os.path.join(HERE, "shade.jpg"), quality=86)
px = lambda lon, lat: f"{(lon - L) * PPD:.1f} {(T - lat) * PPD:.1f}"
def ring(r):
    pts, last = [], None
    for lon, lat in r:
        p = px(lon, lat)
        if p != last: pts.append(p); last = p
    return "M" + "L".join(pts) + "Z" if len(pts) > 2 else ""
paths = []
for f in json.load(open(geo, encoding="utf-8"))["features"]:
    g, a3 = f["geometry"], f["properties"].get("ADM0_A3")
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    keep = [p for p in polys if any(L - 2 <= lon <= R + 2 and B - 2 <= lat <= T + 2 for lon, lat in p[0])]
    if not keep: continue
    d = "".join(ring(r) for p in keep for r in p)
    paths.append(f'<path id="c-{a3}"{" class=\"r\"" if a3 in REGION else ""} d="{d}"/>')
open(os.path.join(HERE, "outlines.svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(paths)}</svg>\n')
print(f"relief.jpg, shade.jpg {W}x{H}; outlines.svg {len(paths)} countries")
