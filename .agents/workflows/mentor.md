---
description: Run an independent read-only OG Mentor check using docs/OG_MENTOR_CHARTER.md
---

# `/mentor` — OG Mentor Read-Only Review

1. Read `docs/OG_MENTOR_CHARTER.md`, `STATUS_BOARD.md`, `docs/GAME_BIBLE.md`, `docs/WHAT_FINISHED_MEANS.md`, `studio_data/deferred_gates.json`, and `studio_data/readable_code_mirror/mirror_manifest.json`.
2. Operate **strictly read-only**: do NOT edit project files, acquire `state/active_writer.lock`, install plugins/tools, or invoke paid APIs.
3. Prefer Antigravity's built-in `Claude Opus 5.5` (`claude-opus-5-5-high`/`medium`) via subscription quota when available; if unavailable, follow the clean-room read-only fallback prompt in `docs/OG_MENTOR_CHARTER.md`.
4. Evaluate against the five charter rubric areas (Scope & Gates, Canon & Legal Accuracy, Geographic Integrity, 2.5D Pixel Craft & Zero Mixels, and Anti-Fabrication Ledger).
5. Return a concise memorandum separating **Confirmed Facts**, **Risks / Open Gaps**, and **Concrete Recommendations**, ready for the active writer to archive in `studio_data/mentor_reviews/YYYY-MM-DD_<topic>.md`.
