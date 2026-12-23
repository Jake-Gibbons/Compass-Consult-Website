#!/usr/bin/env python3
"""Extract UIKit archived images from the event artwork folder and publish WebP copies."""
from io import BytesIO
from pathlib import Path
import plistlib
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "assets" / "images" / "news-events"
JOBS = [
    ("iep dido harding", "iep-fellows-lecture-2027.webp"),
    ("juniper", "juniper-apprenticeship-awards-2027.webp"),
]

def archived_data_candidates(value, objects, seen=None):
    if seen is None:
        seen = set()
    if isinstance(value, plistlib.UID):
        index = value.data
        if index in seen or index >= len(objects):
            return
        seen.add(index)
        yield from archived_data_candidates(objects[index], objects, seen)
    elif isinstance(value, dict):
        for child in value.values():
            yield from archived_data_candidates(child, objects, seen)
    elif isinstance(value, (list, tuple)):
        for child in value:
            yield from archived_data_candidates(child, objects, seen)
    elif isinstance(value, bytes) and len(value) > 1024:
        yield value

def convert(source_name, output_name):
    source = SOURCE_DIR / source_name
    output = SOURCE_DIR / output_name
    raw = source.read_bytes()
    try:
        archive = plistlib.loads(raw)
    except Exception as exc:
        raise RuntimeError(f"{source_name} is not a readable Apple image archive: {exc}") from exc

    objects = archive.get("$objects", []) if isinstance(archive, dict) else []
    candidates = list(archived_data_candidates(archive, objects))
    best = None
    best_area = 0
    errors = []
    for payload in candidates:
        try:
            with Image.open(BytesIO(payload)) as image:
                image.load()
                area = image.width * image.height
                if area > best_area:
                    best = image.copy()
                    best_area = area
        except Exception as exc:
            errors.append(str(exc))
    if best is None:
        raise RuntimeError(
            f"No decodable image data found in {source_name}; "
            f"archive objects={len(objects)}, byte candidates={len(candidates)}"
        )
    if best.mode not in ("RGB", "RGBA"):
        best = best.convert("RGBA" if "A" in best.getbands() else "RGB")
    best.save(output, "WEBP", quality=84, method=6)
    print(f"{source_name} -> {output.relative_to(ROOT)} ({best.width}x{best.height}, {output.stat().st_size} bytes)")

if __name__ == "__main__":
    for source_name, output_name in JOBS:
        convert(source_name, output_name)
