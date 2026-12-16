#!/usr/bin/env python3
"""Emit truthful, short-lived signals for the local Lina Siete production floor.

This is transient telemetry in the user's temp directory, not a project log or
an approval record. The board stops animating after three minutes without a
signal. Agents should update it at meaningful work transitions.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path
import tempfile
from typing import Optional


ROOT = Path(__file__).resolve().parents[1]
KEY = hashlib.sha256(str(ROOT).encode()).hexdigest()[:12]
ACTIVITY_FILE = Path(os.environ.get("PASEO_ACTIVITY_FILE") or f"/private/tmp/lina_siete-production-{KEY}.json")
LOCK_FILE = ACTIVITY_FILE.with_suffix(".lock")
STEPS = ("research", "build", "verify", "package", "review")
STALE_SECONDS = 180
MAX_EVENTS = 16


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def read_activity() -> dict:
    try:
        value = json.loads(ACTIVITY_FILE.read_text(encoding="utf-8"))
        return value if isinstance(value, dict) else {}
    except (OSError, ValueError):
        return {}


def public_activity(value: Optional[dict] = None) -> dict:
    value = value if value is not None else read_activity()
    stamp = value.get("updated_at")
    try:
        age = max(0, int((datetime.now(timezone.utc) - datetime.fromisoformat(stamp)).total_seconds()))
    except (TypeError, ValueError):
        age = None
    status = value.get("status", "idle")
    live = bool(status == "working" and age is not None and age <= STALE_SECONDS)
    return {
        "live": live,
        "status": status if live or status != "working" else "stale",
        "agent": str(value.get("agent") or ""),
        "task": str(value.get("task") or ""),
        "step": str(value.get("step") or ""),
        "detail": str(value.get("detail") or ""),
        "age_seconds": age,
        "artifact": str(value.get("artifact") or ""),
        "events": (value.get("events") or [])[-8:],
    }


def save_activity(value: dict) -> None:
    ACTIVITY_FILE.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    fd, name = tempfile.mkstemp(prefix="lina_siete-activity-", suffix=".tmp", dir=ACTIVITY_FILE.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(name, ACTIVITY_FILE)
    finally:
        if os.path.exists(name):
            os.unlink(name)


def update(action: str, *, agent: str = "", task: str = "", step: str = "", detail: str = "", artifact: str = "") -> dict:
    if step and step not in STEPS:
        raise ValueError(f"Step must be one of: {', '.join(STEPS)}")
    for label, value, limit in (("agent", agent, 50), ("task", task, 160), ("detail", detail, 280), ("artifact", artifact, 260)):
        if len(value) > limit:
            raise ValueError(f"{label} is too long (limit {limit})")
    if artifact:
        image = (ROOT / artifact).resolve()
        if (ROOT / "proofs").resolve() not in image.parents or image.suffix.lower() not in {".png", ".jpg", ".jpeg"}:
            raise ValueError("--artifact must be an image under proofs/")
    ACTIVITY_FILE.parent.mkdir(parents=True, exist_ok=True)
    with LOCK_FILE.open("a+") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        value = read_activity()
        stamp = now_iso()
        if action == "start":
            if not task:
                raise ValueError("start requires --task")
            value = {"status": "working", "agent": agent or "Codex", "task": task,
                     "step": step or "research", "detail": detail or "Starting work", "artifact": artifact,
                     "started_at": stamp, "events": []}
        elif action in {"step", "heartbeat", "finish"}:
            if not value:
                raise ValueError("No active task; run start first")
            if action == "step":
                value["step"] = step or value.get("step", "research")
                value["detail"] = detail or value.get("detail", "Working")
                value["status"] = "working"
            elif action == "heartbeat":
                if detail:
                    value["detail"] = detail
            else:
                value["status"] = "finished"
                value["detail"] = detail or "Work package finished"
            if artifact:
                value["artifact"] = artifact
            if agent:
                value["agent"] = agent
        elif action == "clear":
            value = {"status": "idle", "agent": "", "task": "", "step": "", "detail": "No local work in progress", "artifact": "", "events": []}
        else:
            raise ValueError(f"Unknown action: {action}")
        value["updated_at"] = stamp
        if action != "heartbeat":
            event = {"at": stamp, "step": value.get("step", ""), "detail": value.get("detail", ""), "status": value["status"]}
            value["events"] = (value.get("events") or [])[-(MAX_EVENTS - 1):] + [event]
        save_activity(value)
        fcntl.flock(lock, fcntl.LOCK_UN)
    return public_activity(value)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("start", "step", "heartbeat", "finish", "clear", "status"))
    parser.add_argument("--agent", default="")
    parser.add_argument("--task", default="")
    parser.add_argument("--step", choices=STEPS, default="")
    parser.add_argument("--detail", default="")
    parser.add_argument("--artifact", default="")
    args = parser.parse_args()
    try:
        snapshot = public_activity() if args.action == "status" else update(
            args.action, agent=args.agent, task=args.task, step=args.step,
            detail=args.detail, artifact=args.artifact)
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(snapshot, ensure_ascii=False))


if __name__ == "__main__":
    main()
