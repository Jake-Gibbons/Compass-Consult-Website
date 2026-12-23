#!/usr/bin/env python3
"""Extract UIKit archived event artwork and convert it to WebP."""
from io import BytesIO
from pathlib import Path
import plistlib
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "assets" / "images" / "news-events"
DEBUG = SOURCE_DIR / "event-artwork-conversion-debug.txt"
JOBS = [
    ("iep dido harding", "iep-fellows-lecture-2027.webp"),
    ("juniper", "juniper-apprenticeship-awards-2027.webp"),
]

def walk(value, objects, seen, found):
    if isinstance(value, plistlib.UID):
        idx = value.data
        if idx in seen or idx >= len(objects): return
        seen.add(idx)
        walk(objects[idx], objects, seen, found)
    elif isinstance(value, dict):
        for child in value.values(): walk(child, objects, seen, found)
    elif isinstance(value, (list, tuple)):
        for child in value: walk(child, objects, seen, found)
    elif isinstance(value, bytes) and len(value) > 256:
        found.append(value)

def convert(source_name, output_name, report):
    source = SOURCE_DIR / source_name
    raw = source.read_bytes()
    archive = plistlib.loads(raw)
    objects = archive.get("$objects", []) if isinstance(archive, dict) else []
    candidates = []
    walk(archive, objects, set(), candidates)
    report.append(f"{source_name}: plist={type(archive).__name__}, objects={len(objects)}, byte_candidates={len(candidates)}")
    best, best_area = None, 0
    for n, payload in enumerate(candidates):
        try:
            with Image.open(BytesIO(payload)) as image:
                image.load()
                area = image.width * image.height
                report.append(f"  candidate {n}: decoded {image.format} {image.width}x{image.height} ({len(payload)} bytes)")
                if area > best_area:
                    best, best_area = image.copy(), area
        except Exception:
            report.append(f"  candidate {n}: {len(payload)} bytes, header={payload[:24].hex()}")
    if best is None:
        raise RuntimeError(f"No embedded image payload could be decoded from {source_name}")
    if best.mode not in ("RGB", "RGBA"):
        best = best.convert("RGBA" if "A" in best.getbands() else "RGB")
    output = SOURCE_DIR / output_name
    best.save(output, "WEBP", quality=84, method=6)
    report.append(f"OUTPUT {output_name}: {best.width}x{best.height}, {output.stat().st_size} bytes")

if __name__ == "__main__":
    report = []
    failures = []
    for src, dst in JOBS:
        try: convert(src, dst, report)
        except Exception as exc: failures.append(f"{src}: {type(exc).__name__}: {exc}")
    report.extend(failures)
    DEBUG.write_text("\n".join(report) + "\n", encoding="utf-8")
    print(DEBUG.read_text())
    if failures: raise SystemExit(2)
