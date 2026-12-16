#!/usr/bin/env python3
"""Atomic single-writer lock helper for Lina Siete Studio (state/active_writer.lock)."""
import argparse
from datetime import datetime
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
LOCK_PATH = ROOT / "state" / "active_writer.lock"


def cmd_acquire(args: argparse.Namespace) -> int:
    LOCK_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "writer_id": args.writer,
        "pid": os.getpid(),
        "timestamp": datetime.now().astimezone().isoformat(timespec="seconds"),
    }
    if args.phase:
        payload["phase"] = args.phase
    if args.task:
        payload["task"] = args.task
    try:
        fd = os.open(LOCK_PATH, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o644)
    except FileExistsError:
        existing = LOCK_PATH.read_text(encoding="utf-8", errors="replace").strip()
        print(f"LOCK HELD: {LOCK_PATH}", file=sys.stderr)
        if existing:
            print(existing, file=sys.stderr)
        return 1
    with os.fdopen(fd, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2)
        handle.write("\n")
    print(f"ACQUIRED: {LOCK_PATH} (writer_id={args.writer}, pid={payload['pid']})")
    return 0


def cmd_release(_args: argparse.Namespace) -> int:
    existed = LOCK_PATH.exists()
    LOCK_PATH.unlink(missing_ok=True)
    if existed:
        print(f"RELEASED: {LOCK_PATH}")
    else:
        print(f"ALREADY CLEAR: {LOCK_PATH}")
    return 0


def cmd_status(_args: argparse.Namespace) -> int:
    if not LOCK_PATH.exists():
        print(f"CLEAR: {LOCK_PATH} is not held.")
        return 0
    contents = LOCK_PATH.read_text(encoding="utf-8", errors="replace").strip()
    print(f"HELD: {LOCK_PATH}")
    if contents:
        print(contents)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Manage Lina Siete Studio's atomic writer lock (state/active_writer.lock)."
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_acq = sub.add_parser("acquire", help="Atomically acquire state/active_writer.lock.")
    p_acq.add_argument("--writer", required=True, help="Writer identifier (e.g., antigravity, codex).")
    p_acq.add_argument("--phase", default=None, help="Optional active phase/slice label.")
    p_acq.add_argument("--task", default=None, help="Optional active task summary.")
    p_acq.set_defaults(func=cmd_acquire)

    p_rel = sub.add_parser("release", help="Release state/active_writer.lock cleanly.")
    p_rel.set_defaults(func=cmd_release)

    p_st = sub.add_parser("status", help="Report whether state/active_writer.lock is clear or held.")
    p_st.set_defaults(func=cmd_status)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
