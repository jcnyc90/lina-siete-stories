#!/usr/bin/env python3
"""
Export a scoped, on-demand plain-.txt audit mirror of named Phase 0 review files
outside game/ into studio_data/readable_code_mirror/ for external read-only
audits (e.g., Google Drive / OG Mentor).

Named allowlist ONLY:
  - game/project.godot
  - game/scenes/boot_check.tscn
  - docs/*.md
  - docs/charter.txt
  - STATUS_BOARD.md
  - studio/roadmap.json
  - state/studio-state.json
  - studio_data/DECISIONS.md
  - studio_data/deferred_gates.json
  - studio_data/master_palette.json
  - studio_data/relay_handoff.json
  - studio_data/world_metrics.json
  - data_reference/manifest_checksums.json
  - data_reference/photos/MISSING_PHOTOS_REPORT.md
  - data_reference/research/legal/DG-06_pre_slice2_legal_brief.md
  - proofs/phase0-verification-report.md
  - proofs/slice1-verification-report.md
  - proofs/slice1-promoted-verification-report.md
"""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIRROR_DIR = ROOT / "studio_data" / "readable_code_mirror"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def collect_named_sources() -> tuple[list[Path], list[str]]:
    candidates: list[Path] = [
        ROOT / "game" / "project.godot",
        ROOT / "game" / "scenes" / "boot_check.tscn",
    ]
    docs_dir = ROOT / "docs"
    if docs_dir.is_dir():
        candidates.extend(sorted(docs_dir.glob("*.md")))
    candidates.extend([
        ROOT / "docs" / "charter.txt",
        ROOT / "STATUS_BOARD.md",
        ROOT / "studio" / "roadmap.json",
        ROOT / "state" / "studio-state.json",
        ROOT / "studio_data" / "DECISIONS.md",
        ROOT / "studio_data" / "deferred_gates.json",
        ROOT / "studio_data" / "master_palette.json",
        ROOT / "studio_data" / "relay_handoff.json",
        ROOT / "studio_data" / "world_metrics.json",
        ROOT / "data_reference" / "manifest_checksums.json",
        ROOT / "data_reference" / "photos" / "MISSING_PHOTOS_REPORT.md",
        ROOT / "data_reference" / "research" / "legal" / "DG-06_pre_slice2_legal_brief.md",
        ROOT / "proofs" / "phase0-verification-report.md",
        ROOT / "proofs" / "slice1-verification-report.md",
        ROOT / "proofs" / "slice1-promoted-verification-report.md",
    ])

    present: list[Path] = []
    missing: list[str] = []
    seen: set[Path] = set()
    for p in candidates:
        if p in seen:
            continue
        seen.add(p)
        if p.is_file():
            present.append(p)
        else:
            missing.append(p.relative_to(ROOT).as_posix())
    return present, missing


def main() -> int:
    if MIRROR_DIR.exists():
        shutil.rmtree(MIRROR_DIR)
    MIRROR_DIR.mkdir(parents=True, exist_ok=True)
    (MIRROR_DIR / ".gdignore").write_text("", encoding="utf-8")

    sources, missing = collect_named_sources()
    manifest_entries = []

    for src in sources:
        rel = src.relative_to(ROOT)
        mirror_rel = Path(str(rel) + ".txt")
        dst = MIRROR_DIR / mirror_rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        raw = src.read_bytes()
        dst.write_bytes(raw)
        manifest_entries.append({
            "source_relative_path": rel.as_posix(),
            "mirror_relative_path": (Path("studio_data/readable_code_mirror") / mirror_rel).as_posix(),
            "size_bytes": len(raw),
            "source_sha256": sha256_bytes(raw),
        })

    manifest = {
        "schema_version": 1,
        "generated_at": dt.datetime.now().astimezone().isoformat(timespec="seconds"),
        "scope": "Named Phase 0 review allowlist outside game/",
        "file_count": len(manifest_entries),
        "files": manifest_entries,
        "missing_named_files": missing,
    }
    (MIRROR_DIR / "mirror_manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Exported {len(manifest_entries)} mirror files to {MIRROR_DIR} (missing={len(missing)})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
