#!/usr/bin/env python3
"""Package immutable Track B (2:1 Isometric Corner) critical decision checkpoint zip & SHA-256 manifest."""
from __future__ import annotations

from hashlib import sha256
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parent.parent
ZIP_OUT = ROOT / "archive" / "track-b-isometric-checkpoint-2026-12-06.zip"
MANIFEST_OUT = ROOT / "studio_data" / "track_b_isometric_manifest.json"


def _sha256(path: Path) -> str:
    h = sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    sources: list[Path] = []
    iso_dir = ROOT / "proofs" / "slice1" / "iso_corner_walk"
    for p in sorted(iso_dir.rglob("*")):
        if not p.is_file():
            continue
        rel_parts = p.relative_to(iso_dir).parts
        if ".godot" in rel_parts or "__pycache__" in rel_parts or p.name.startswith("."):
            continue
        sources.append(p)

    extra_files = [
        ROOT / "proofs" / "slice1" / "projection_and_history_review" / "scene_b_isometric.png",
        ROOT / "proofs" / "slice1" / "projection_and_history_review" / "three_angles_v1_comparison.png",
        ROOT / "docs" / "TRACK_B_ISOMETRIC_CHECKPOINT.md",
    ]
    for p in extra_files:
        assert p.exists(), f"Missing required checkpoint artifact: {p}"
        sources.append(p)

    ZIP_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)

    entries = []
    with zipfile.ZipFile(ZIP_OUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for p in sources:
            rel = p.relative_to(ROOT).as_posix()
            zf.write(p, arcname=rel)
            entries.append(
                {
                    "path": rel,
                    "bytes": p.stat().st_size,
                    "sha256": _sha256(p),
                }
            )

    manifest = {
        "schema_version": 1,
        "checkpoint_id": "TRACK_B_2_TO_1_ISOMETRIC_DJ_032",
        "decision_date": "2026-12-06",
        "status": "frozen_alternate_split_track",
        "active_track": "TRACK_A_EARTHBOUND_3Q_OBLIQUE",
        "zip_path": ZIP_OUT.relative_to(ROOT).as_posix(),
        "zip_bytes": ZIP_OUT.stat().st_size,
        "zip_sha256": _sha256(ZIP_OUT),
        "file_count": len(entries),
        "files": entries,
    }
    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(
        f"Archived Track B checkpoint -> {manifest['zip_path']} "
        f"({manifest['file_count']} files, {manifest['zip_bytes']} bytes, sha256={manifest['zip_sha256'][:16]}...)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
