# World art-direction lineage and contract reconciliation — 2026-12-13

**Owner:** Codex local fallback after Antigravity/Gemini read access was rejected by automatic approval review. No project files or references were transmitted to that service; the audit was completed locally from the Desktop checkout. Read-only evidence review; no art, game, camera, source geometry, or approval state changed.

## Decision

The global **rendering direction is not open between watercolor and pixel art**. The dated primary decision settles it: DJ-014 says it was closed on December 5 by DJ-027 (line 123), and DJ-027’s final verdict explicitly says “style locked” and selects the warm-afternoon oblique pixel reference (DJ-027 final verdict; `docs/DECISION_JOURNAL.md` lines 217–219). DJ-032 later chooses the current Track A presentation: True EarthBound 3/4 side-wall oblique at 1280×720 with 2× nearest-neighbor Mother 3 sprites, while freezing Track B (`docs/DECISION_JOURNAL.md` lines 271–280). DJ-022’s two statements that final art medium remains open (`docs/DECISION_JOURNAL.md` lines 183–185), the earlier paragraph in DJ-014 that says production style remains open (line 125), and the old relay strings at lines 118 and 189 are stale status prose. Preserve those dated records for history; current agents should use the later DJ-027 verdict and DJ-032 decision.

This resolves the *style choice*, not every world-production question. DJ-032 does not provide a measured physical-to-screen transform: `studio_data/world_metrics.json` lines 91–98 and `data_reference/digital_twin/metric_world.json` lines 24–28, 5474 and 6119 explicitly leave `camera_transform` null and actor physical height unknown. Track A’s rendering family/resolution is locked; metric scale, actor height, exact doorway/curb dimensions, and production framing remain open. Do not alter the current game camera on the strength of this report.

## Contract status

| Rule | Status | Authority and scope |
| --- | --- | --- |
| Grounded Queens + EarthBound/Mother 3 tone; warm-lit oblique pixel-art still direction | **LOCKED BY JOSH** | DJ-022 retires Cozy Grove; DJ-027 final verdict closes DJ-014 for the approved still reference. This is a style direction, not approval of all generated art. |
| Track A True EarthBound 3/4 side-wall oblique, 1280×720 environment and 2× nearest-neighbor 32/28×53 actors | **LOCKED BY JOSH** | DJ-032; it supersedes older live-resolution/grid settings while leaving the world metric transform unresolved. Track B remains a frozen alternate. |
| Warm upper-left light/cool slate shadows, clean low-noise pixel clusters, warm architectural ink and no pure-black architectural outlines | **DERIVED FROM APPROVED REFERENCE / CANON** | DJ-028, `docs/VISUAL_STYLE_ETHOS.md`, `street_ethos_target.png`; use the exact detailed token sources below. |
| Global color swatches | **DERIVED FROM CANONICAL PALETTE** | `studio_data/master_palette.json` calls itself the canonical palette for all art. When a color role overlaps a sample in `eb_materials.json`, master palette owns the global swatch; `eb_materials.json` is a measurement/cluster reference, not a second global palette. Reconcile any visible material mismatch in an assembled proof before changing either file. |
| Brick/material cluster dimensions, measured source crop relationships, and 4× parity procedure | **DERIVED FROM APPROVED REFERENCE** | `studio_data/eb_materials.json`; it complements the master swatches. Its 1280×720 diagnostic bands are not physical world elevations or a camera transform. |
| `street_ethos_target.png` | **STYLE / LIGHTING / PALETTE REFERENCE** | DJ-028. It is a 384×216 still reference and is not the world geometry source. |
| `street_source.png` | **COMPOSITION / CRAFT REFERENCE** | DJ-027/DJ-032. It guides pixel craft and Track A side-wall composition; do not assume its ground bands or coordinates are surveyed geography. |
| Candidate 06 | **DIRECTOR-ACCEPTED PROOF DIRECTION ONLY** | Acceptance covers the visible local Post Office look/door placement. It is not a complete frontage survey, a global environment style sample, production fit, live-game promotion, or Slice 1 approval. See `docs/POST_OFFICE_CANDIDATE_06_FIT_REVIEW_2026-12-12.md`. |
| Production metric-to-screen transform, actor physical height, actual doors/curbs, and camera framing | **OPEN** | Preserve `null`/unknowns in `metric_world.json`. Use the already measured geography; no per-screen scale, local geometry bends, or design-to-fit edits. |
| DJ-033 image and stitching workflow | **APPROVED PROCESS CONSTRAINTS; TOOL OUTPUT NOT PRE-APPROVED** | Keep its no-raw-SDXL/building and no-code-drawn-final-art rules. Generator/model/version availability is checked per task; record what was actually used. Every generated or stitched result still must pass source, connector, visual and technical QA. The recent source-locked full-intersection visual FAIL demonstrates that method compliance alone is insufficient. |
| Slice/global art promotion | **NOT APPROVED BY THIS RECONCILIATION** | All eight slice approvals remain Josh-owned; no proof automatically promotes. |

## Source-of-truth order for a future Art Director

1. Josh’s latest explicit decision and later superseding entry in `docs/DECISION_JOURNAL.md`.
2. `studio_data/DECISIONS.md` index and current `docs/VISUAL_STYLE_ETHOS.md`, after stale phrases are marked as historical rather than repeated as active rules.
3. `studio_data/master_palette.json` for global color ramps; `studio_data/eb_materials.json` for material-specific measured cluster/grid guidance.
4. Approved reference images only for the role assigned above; named local proof approvals stay local to that proof.
5. Runtime observations and metric geography are checked independently and never inferred from a style plate.

## Still-open implementation work

- Add a small versioned style-contract artifact derived from this table, without duplicating palette values. Each token must name its source and scope.
- Resolve the physical world-to-screen transform and scale through the existing measured study before full-corridor rendered art. The current Track A look is settled; a new camera/framing decision is not.
- Then build a whole-corridor proof from metric topology and compatible connector modules. The present walk remains behavior PASS 38/0 and visual FAIL until a fresh complete-corridor visual review passes.
