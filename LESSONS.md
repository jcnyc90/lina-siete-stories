# LESSONS — Lessons Learned (Lina Siete Stories harness)

Read-only observation log. Each entry: date, observation, lesson, action.

## 2026-12-09 — Harness location drift

- **Observation:** `PROGRESS.md`, `.agents/verifier.md`, `AGENTS.md` Rules #7–#9, the QA scripts (`scripts/audit_lina_siete_adversarial.gd`, `scripts/run_standard_qa_headless.gd`, `scripts/run_visual_goal_checks.py`, `scripts/review_visual_goal_checkpoint.gd`), the reference images, and `prototypes/` outputs live only in the read-only archive at `Game inspiration/Jackson_Heights_3D_Studio/`. The writable tree is a pruned copy and was missing all of them.
- **Lesson:** a rule or script referenced by docs is not present in the tree where it is used; verify artifact presence before citing a gate as active.
- **Action:** port `.agents/verifier.md` and restore the QA scripts + reference images into the writable tree (done 2026-12-09), and update `AGENTS.md` / `GEMINI.md` to reference `HANDOFF.md`, `STATUS_BOARD.md`, and this file.

## 2026-12-09 — Shell paths contain spaces

- **Observation:** the repo path contains spaces (`/Users/computer/Desktop/Lina Siete Studio`).
- **Lesson:** always quote paths containing spaces in shell commands; unquoted paths silently split.
- **Action:** quote all paths; prefer the edit/write tools for file content.

## 2026-12-09 — Headless Godot QA hang lesson

- **Observation:** archive `PROGRESS.md`: "live audit initializes but does not finish or write a fresh report in headless mode"; "Fixed headless audit hangs by skipping screenshot capture after frame settling and reporting GPU counters as unavailable."
- **Lesson:** headless QA must skip screenshot capture after frame settling; report GPU counters as unavailable rather than hanging.
- **Action:** follow the archive verifier spec (leak grep on logs; no screenshot capture in headless mode).

## 2026-12-09 — No LESSONS.md existed

- **Observation:** searched the repo and archive; no `LESSONS.md` anywhere.
- **Lesson:** create one at the repo root when the harness produces recurring observations.
- **Action:** this file (created 2026-12-09).

## 2026-12-09 — Verifier gate claims are not evidence

- **Observation:** archive `PROGRESS.md` claimed "Verifier Gate ACTIVE" citing `.agents/verifier.md`, `AGENTS.md` Rule #9, and `scripts/run_standard_qa_headless.gd` — none of which existed in the writable tree.
- **Lesson:** a gate claim is not a gate; the referenced artifacts must exist and pass before the claim is true.
- **Action:** restored `.agents/verifier.md` and the QA scripts/reference images into the writable tree (done 2026-12-09), and kept `AGENTS.md`/`GEMINI.md` byte-identical.
