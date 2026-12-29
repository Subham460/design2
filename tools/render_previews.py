#!/usr/bin/env python3
"""Render the generated A4 counter poster PDFs into WebP previews.

Usage: python3 tools/render_previews.py <en.pdf> <hi.pdf> <out_en.webp> <out_hi.webp>
Also prints page count and page size so the caller can assert one A4 page.
"""
import sys
from pathlib import Path

import pymupdf as fitz  # PyMuPDF
from PIL import Image

DPI = 150


def render(pdf_path: str, out_path: str) -> tuple[int, float, float]:
    doc = fitz.open(pdf_path)
    count = doc.page_count
    page = doc[0]
    width_pt, height_pt = page.rect.width, page.rect.height
    pix = page.get_pixmap(dpi=DPI, alpha=False)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "WEBP", quality=88, method=6)
    doc.close()
    return count, width_pt, height_pt


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit("usage: render_previews.py <en.pdf> <hi.pdf> <out_en.webp> <out_hi.webp>")
    for pdf, out in ((sys.argv[1], sys.argv[3]), (sys.argv[2], sys.argv[4])):
        count, w, h = render(pdf, out)
        print(f"{Path(pdf).name}: {count} page(s), {w:.2f} x {h:.2f} pt -> {out}")
