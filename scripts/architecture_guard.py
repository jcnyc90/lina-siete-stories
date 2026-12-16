#!/usr/bin/env python3
"""Read-only preflight for the active Lina Siete Studio 2D project.

This checks that the claimed governance machinery exists and points at the
current project. It intentionally does not claim to judge visual quality.
"""
from __future__ import annotations

import argparse
import ast
import json
from pathlib import Path
import re
import sys


def audit(root: Path) -> list[str]:
    findings: list[str] = []

    def read(relative: str) -> str:
        path = root / relative
        if not path.is_file():
            findings.append(f"MISSING: {relative}")
            return ""
        return path.read_text(encoding="utf-8")

    rules = read("AGENTS.md")
    verifier = read(".agents/verifier.md")
    materials_text = read("studio_data/eb_materials.json")
    checklist = read("docs/SLICE1_FLANKING_PLATES_CHECKLIST.md")
    builder = read("proofs/slice1/earthbound_3q_block/build_earthbound_world.py")
    linter = read("scripts/art_lint.py")
    world = read("game/data/slice1_world.json")
    handoff = read("HANDOFF.md")

    if "state/studio-state.json" in rules and not (root / "state/studio-state.json").is_file():
        findings.append("GATE: rules cite state/studio-state.json, but it is absent")

    if verifier and ("Jackson_Heights_3D_Studio" in verifier or "31/31" in verifier or "360° Geometry" in verifier):
        findings.append("VERIFIER: current verifier targets the archived 3D project")

    if materials_text and checklist:
        try:
            brick = json.loads(materials_text)["grid"]["brick_course_px"]
            if re.search(r"superseded\s+`?" + re.escape(str(brick)) + r"\s*px", checklist):
                findings.append(f"SPEC: eb_materials.json brick_course_px={brick} is superseded by the active checklist")
        except (ValueError, KeyError, TypeError) as exc:
            findings.append(f"SPEC: cannot parse material grid: {exc}")

    if builder:
        try:
            tree = ast.parse(builder)
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef) and node.name == "build_all":
                    for default in node.args.defaults:
                        if isinstance(default, ast.Constant) and default.value is True:
                            findings.append("PROMOTION: build_all defaults to writing the game plate")
                            break
            if "build_all(promote_to_game=True)" in builder:
                findings.append("PROMOTION: the builder main path writes into game/ without a visual review receipt")
        except SyntaxError as exc:
            findings.append(f"BUILDER: cannot parse Python: {exc}")

    if linter:
        start = linter.find("def check_material_parity_proof(")
        end = linter.find("\ndef ", start + 1)
        body = linter[start:end] if start >= 0 else ""
        if not body or ("Image.open" in body and "return []" in body and "manifest" not in body):
            findings.append("PARITY: lint only opens the proof image; it does not compare materials")

    if world:
        try:
            plate = json.loads(world)["areas"]["street"]["texture"]
            if plate != "res://assets/slice1_path2/street_block_3840x720.png":
                findings.append(f"RUNTIME: unexpected active street plate {plate}")
        except (ValueError, KeyError, TypeError) as exc:
            findings.append(f"RUNTIME: cannot resolve active plate: {exc}")

    if handoff and "429 until" in handoff and (root / "proofs/slice1/earthbound_3q_block/ps69_flank_new.jpg").exists():
        findings.append("HANDOFF: still describes the old quota blocker after a new flanking plate was added")

    return findings


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path, help="Lina Siete Studio project root (read only)")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable findings")
    args = parser.parse_args()
    root = args.project.resolve()
    if not root.is_dir():
        parser.error(f"project root does not exist: {root}")
    findings = audit(root)
    if args.json:
        print(json.dumps({"project": str(root), "passed": not findings, "findings": findings}, indent=2))
    else:
        print("ARCHITECTURE GUARD: " + ("PASS" if not findings else f"FAIL ({len(findings)} findings)"))
        for finding in findings:
            print("- " + finding)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
