#!/usr/bin/env python3
"""Shrink photos in ../images so pages load fast.
Usage:  pip install pillow   then   python3 tools/optimize_images.py
Resizes anything wider than 1600px and recompresses to ~80% JPEG quality.
Typical result: a 4 MB phone photo becomes 150-300 KB with no visible difference."""
import os
from PIL import Image, ImageOps

folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")
MAX_W = 1600
for name in sorted(os.listdir(folder)):
    if name.startswith("logo") or not name.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
        continue
    path = os.path.join(folder, name)
    before = os.path.getsize(path)
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    if im.width > MAX_W:
        im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
    out = os.path.splitext(path)[0] + ".jpg"
    im.save(out, "JPEG", quality=80, optimize=True, progressive=True)
    if out != path:
        os.remove(path)
    print(f"{name}: {before // 1024} KB -> {os.path.getsize(out) // 1024} KB")
