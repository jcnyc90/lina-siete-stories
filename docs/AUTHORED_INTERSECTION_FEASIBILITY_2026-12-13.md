# Authored intersection feasibility brief — 2026-12-13

**Disposition: planning only.** This is a source-read-only proposal for a distinct authored two-pass intersection patch. It does not make a fourth crop-based connector attempt, generate art, edit runtime files, or complete the five-step block task. The current isolated proof remains behavior PASS (38/0), coherent visual FAIL; the connector retry cap remains three.

## Observed problem

The fresh review and the actual 1280×720 captures identify two visible failures:

- `proofs/slice1/block_walk_v1_2026-12-13/evidence/seam_west.png`: repeated cream lane bars cross the climbing street; the canopy resets in vertical strips around screen x=528, 648 and 768.
- `proofs/slice1/block_walk_v1_2026-12-13/evidence/seam_east.png`: the street wedge is improved, but the canopy/sky contour resets around x=800; `evidence/east_street_join_4x.png` shows clipped triangular lane marks.

The current `scripts/build_runtime_assets.py` fills the 320px gaps at integer world intervals `[1280,1600)` and `[4709,5029)` by copying one-pixel columns from P.S. 69Q / Robert Morris and tiling a small asphalt crop. That preserves authored source pixels, but creates repeated road marks and abrupt foliage cadence. Do not rerun or extend that method.

## Feasibility basis

DJ-033 and `docs/SLICE1_FLANKING_PLATES_CHECKLIST.md` call for a second, separately authored bridge pass that sees both finished neighbor edges. The earlier Work Order 2 builder made 680×720 output canvases from 1219×1290 intersection references by nearest-neighbor resampling and assembled them through opaque cut paths selected by an automated RGB-difference search. This is a mechanical precedent only, not proof of this method's success: candidate hash `311d0d5f…` received a visual PASS, while the current official Work Order 2 candidate hash `904bd17d…` received VISUAL FAIL. This proposal instead uses hand-authored, source-aware semantic masks; that distinct approach is still unproven. The source plates, accepted Post Office core, actor, runtime and approval state remain read-only inputs.

Current placements from the saved block builder:

- P.S. 69Q: normalized to 1280×720 with nearest-neighbor at world `(0,20)`.
- Post Office: staged image is 3109×720 at `(1600,-14)`.
- Robert Morris: 1672×941 at `(5029,-185)`.
- Existing 106px Jusselia actor remains a separate, unchanged runtime overlay.

## Exact authoring canvases and neighbor overlaps

Make two distinct 680×720 pass-two canvases. Each contains a 180px crop from each finished neighbor, with the 320px new street mouth between them. Coordinates below are half-open; input positions include the current world offsets above.

| Join | Canvas world x | Left neighbor overlap (canvas x 0–179) | New street mouth (canvas x 180–499) | Right neighbor overlap (canvas x 500–679) |
|---|---:|---|---|---|
| West / 78th St | `[1100,1780)` | P.S. 69Q world `[1100,1280)`; normalized source x `[1100,1280)` | world `[1280,1600)` | Post Office source x `[0,180)`; world `[1600,1780)` |
| East / 79th St | `[4529,5209)` | Post Office source x `[2929,3109)`; world `[4529,4709)` | world `[4709,5029)` | Robert Morris source x `[0,180)`; world `[5029,5209)` |

For the west patch, take pixels from the actual runtime input `proofs/slice1/earthbound_3q_block/regenerated_sources/ps69_closeup.png`, first normalized exactly as the runtime builder does (nearest-neighbor to 1280×720); do not substitute `ps69_1280x720.png`, which is not pixel-identical to that runtime-normalized source. For the east patch, use the actual runtime input `regenerated_sources/robert_morris_doors.png` at its native 1672×941 size. The Post Office source is the staged 3109×720 `post_office_full_9bay.png`. Apply each input's current placement transform, including the source-y offsets; do not stretch, reframe, or move a neighbor to fit. The join patch must be a separately authored image pass, not a row/column tile, mirror repeat, whole-block redraw, or code-drawn scenery.

## Hard preservation and cut-mask contract

Author one hard, 1-bit cut mask per join on the same 680×720 grid; no feather, blur, fractional resampling, or color-key guess. Pixels outside the allowed bands below are source-locked. Within a band, a hand-authored opaque cut path may replace only pixels needed for an actual street/sky/curb transition; the outermost 64px of each neighbor overlap remains byte-for-byte from that neighbor.

- **West maximum write band:** canvas x `[64,616)` (world `[1164,1716)`). Keep P.S. 69Q's outer reference strip at canvas `[0,64)` unchanged. Keep the Post Office source from x `[116,3109)` unchanged: within this canvas, Post Office canvas x `[616,680)` is locked. The only Post Office pixels the west join can touch are source x `[0,116)`.
- **East maximum write band:** canvas x `[64,616)` (world `[4593,5145)`). Keep the Post Office source from x `[0,2993)` unchanged: within this canvas, Post Office canvas x `[0,64)` is locked. The only Post Office pixels the east join can touch are source x `[2993,3109)`. Keep Robert Morris canvas x `[616,680)` unchanged.
- In both joins, every pixel outside these bands remains identical to the current neighboring plate. Compare the assembled source against the inputs and record exact protected-region equality. If either edge crop places an important Post Office entrance, AUTO sign, stair, ramp, rail or other accepted core pixel inside the proposed write mask, shrink or route the cut path around it; never widen the Post Office mask into the locked core. Preserve the approved central Post Office core at source x `[128,2981)` for the full height.
- Composite the authored bridge using opaque, irregular cut paths that land inside the 180px overlaps. Do not use cosine feathering or a straight full-height boundary. A cut path must respect building/garden silhouettes, curb returns and any visible crosswalk; it cannot cut through an entrance, ramp, window, wall contour or lane stripe.

These bounds are the maximum permissible write regions, not a direction to consume every pixel in them. Preserve all visible architecture and garden features inside the write bands too; the edge strips are not disposable just because they are near a plate boundary. Hand-trace the `KEEP`/`WRITE` mask against the actual source crops before any art is produced. The currently available overlap permits at most 116px of modification on each Post Office outer edge and at most 116px on the other neighbor edge, but wall contours, the west garden, curbs or crossings may leave less usable space. If those protected features leave no clean transition area wide enough to bridge the gap, report the method infeasible and stop; do not widen a mask into architecture, landscaping, the protected Post Office core or an accepted detail.

## Pass-two content and rejection criteria

Each 680×720 patch should depict one coherent side-street mouth joining the two existing avenue edges. Let the two edge crops control their own wall, sky, curb, sidewalk and road colors. Bridge the visible gap with one continuous road plane and one continuous curb/sidewalk transition. Draw the canopy as a single irregular authored silhouette where foliage is needed, with the sky opening following that silhouette; do not repeat, mirror, or tile canopy columns. Inspect existing marks in both references before deciding where a lane dash or ladder crossing belongs. Continue a mark only when its full trajectory is supported by both views; otherwise leave it out. Never create multiple evenly spaced cream bars as a substitute for a crosswalk.

Reject a candidate at normal 1× playing size if a viewer can spot a vertical plate boundary, repeated horizontal road bars, a canopy/sky reset, a duplicated or clipped crossing, a curb/sidewalk jump, a material or pixel-scale change, or an altered/missing Post Office core detail. Reject at 4× if the cut leaves a color fringe, transparent slit, one-pixel gap, clipped marking, or off-grid softened edge. Reject if the unchanged 106px Jusselia is resized, repainted, obscured, or no longer reads naturally on the same sidewalk in the actual 1280×720 proof view.

## Proposed next authorized deliverable

If the repository still authorizes a distinct authored-intersection pass after feasibility review, make one isolated `authored_intersections_v1` proof folder under the existing block-walk package containing the two bridge images, hand-authored masks, source-coordinate/hash manifest, composite previews, and normal/4× QA. Do not replace the failed package assets or touch `game/`, approved art, camera selection, actor files, promotion state or slice approvals. A fresh independent visual review must inspect the composite, not just confirm the masks or image generation succeeded. Any normal-size failure stops this distinct method at its first reviewed attempt and returns a concise blocker; it does not restart the exhausted crop-based repair loop.

## Evidence inspected

- Current 1× failures: `proofs/slice1/block_walk_v1_2026-12-13/evidence/seam_west.png` and `seam_east.png`; current 4× east failure: `evidence/east_street_join_4x.png`.
- Current staged Post Office: `proofs/slice1/block_walk_v1_2026-12-13/step2_full_post_office/post_office_full_9bay.png` (3109×720). Its accepted main entrance and access ramp are visibly well inside the protected central region.
- Exact current runtime inputs: `proofs/slice1/earthbound_3q_block/regenerated_sources/ps69_closeup.png` (1672×941, nearest-normalized to 1280×720 by the current builder), `regenerated_sources/robert_morris_doors.png` (1672×941 native), and `proofs/slice1/block_walk_v1_2026-12-13/step2_full_post_office/post_office_full_9bay.png` (3109×720). `ps69_1280x720.png` is a different Work Order 2 plate and must not stand in for the runtime-normalized school source.

No image generator or builder was run for this proposal. Antigravity CLI could not start because sandbox log/socket access was denied, and CUA reported the Mac locked before it could open the Antigravity app. A fresh independent read-only Codex reviewer returned PASS WITH LIMITS; see [review](AUTHORED_INTERSECTION_FEASIBILITY_REVIEW_2026-12-13.md). The reviewer confirmed the coordinates and distinct method, and requires source-aware mask inspection before any future image generation.

## External source inspection follow-up — 2026-12-13

A sandboxed Antigravity Carbon High batch inspected the actual source/capture images through read_file; its first print timed out without a response. A status-only continuation on matching Carbon Low/Low returned [the compact receipt](verification/gemini_mask_inspection_2026-12-13.json). It reports no denied tools and no source writes. West is reported feasible, with approximate canvas x70–592 available around the protected school/PO silhouette. East is feasible with a tight left contour: the PO side wall occupies roughly canvas x64–172, leaving the central gap and right overlap available while the wall must remain KEEP. These are externally reported visual estimates, not measured exact masks or a visual PASS.

The next authorized planning artifact is exact source-aware 1-bit KEEP/WRITE masks and crop/overlay QA in a new isolated mask_feasibility folder, preserving every source architectural/garden pixel. No pass-two image generation, failed connector replacement, runtime edit or production promotion follows until the masks are verified. Do not restart the exhausted column/tile loop. Use Gemini/Antigravity for this bounded action batch and ChatGPT for one targeted evidence review.
