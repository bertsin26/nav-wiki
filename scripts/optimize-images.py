#!/usr/bin/env python3
"""Generate responsive WebP variants and an image manifest for Figure.vue.

Run from the repo root after adding or replacing raster images:
    python3 scripts/optimize-images.py
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT / "docs" / "public" / "images"
MANIFEST_PATH = ROOT / "docs" / ".vitepress" / "theme" / "image-manifest.json"
WIDTHS = (480, 960)
QUALITY = 80
VARIANT_RE = re.compile(r"-\d+w\.webp$")


def main() -> None:
    manifest: dict[str, dict] = {}
    added = 0

    for path in sorted(IMAGES_DIR.rglob("*.webp")):
        if VARIANT_RE.search(path.name):
            continue

        with Image.open(path) as image:
            width, height = image.size
            variants = []
            for target in WIDTHS:
                if target >= width:
                    continue
                out = path.with_name(f"{path.stem}-{target}w.webp")
                resized = image.resize(
                    (target, round(height * target / width)), Image.Resampling.LANCZOS
                )
                resized.save(out, "WEBP", quality=QUALITY, method=6)
                variants.append(
                    {
                        "src": "/" + out.relative_to(ROOT / "docs" / "public").as_posix(),
                        "width": target,
                    }
                )
                added += 1

        manifest["/" + path.relative_to(ROOT / "docs" / "public").as_posix()] = {
            "width": width,
            "height": height,
            "variants": variants,
        }

    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"generated {added} variants, manifest covers {len(manifest)} images")


if __name__ == "__main__":
    main()
