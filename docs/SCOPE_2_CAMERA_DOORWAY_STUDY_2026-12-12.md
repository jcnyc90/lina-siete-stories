# Scope 2 camera and doorway study — 79th Street & 37th Avenue

**Status:** prepared for a Director-facing choice; no camera selected and no
game, art, collision, approval state or runtime files changed.

## Plain-English purpose

This study answers one question before any new frontage art is made:

> How should one consistent game view show a real Jackson Heights block, a
> usable doorway, and a readable Jusselia without independently shrinking or
> stretching buildings?

The existing diagnostic comparison is available here:

[Open the measured camera comparison](../proofs/slice1/foundation_check_2026-12-11/camera-comparison.html)

It is a map/height diagnostic, not finished gameplay art. The existing
playable and candidate strips remain useful visual references:

- [Current playable strip](../game/assets/slice1_path2/street_block_3840x720.png)
- [Held Work Order 2 candidate](../proofs/slice1/earthbound_3q_block/street_block_eb_3840x720.png)
- [Post Office 2026 exterior reference](../data_reference/photos/78-02_37th_Ave_po_exterior_2026_cc0.jpg)
- [Post Office to Robert Morris corridor reference](../data_reference/photos/78-02_79-02_37th_Ave_po_to_robert_morris_2011-07-10.jpg)

## Measured foundation used by every option

These values come from the repaired Scope 1 metric world and the foundation
check. They are map/source measurements, not a legal survey:

| Element | Current source value |
| --- | ---: |
| 77th → 78th along 37th Avenue | 84.99 m |
| 78th → 79th along 37th Avenue | 79.27 m |
| 79th → 80th along 37th Avenue | 78.60 m |
| 77th → 80th total | 242.86 m |
| P.S. 69Q roof height | 23.20 m / 5 lot-reported floors |
| 78-02 Post Office roof height | 6.20 m / 1 lot-reported floor |
| Robert Morris component roof height | 19.90 m / 6 lot-reported floors |
| Jusselia display height | 106 px; physical height intentionally unset |
| Camera transform | intentionally unset |

The same local metric frame is used for buildings, roads and source props.
There are no per-screen longitude scales and no prop nudges in this study.

## Three visible alternatives

### A — Consistent scrolling 3/4 oblique

**Producer recommendation for the next prototype.** Keep the current
EarthBound/Mother 3-style oblique language, but make the world continuous and
let the camera scroll across the real 77th–80th geometry. The doorway becomes a
close, readable interaction point while the full school and apartment heights
remain truthful in the larger world.

- Best for: digital-twin fidelity plus a walkable RPG.
- Tradeoff: not every landmark fits in one screen; the player discovers the
  block by walking.
- Required proof: one greybox intersection at 79th/37th, one doorway
  threshold, one actor scale, one continuous projection.

### B — Uniform zoom-out

Zoom the complete measured scene out as one unit so more of the school,
Post Office and Robert Morris fit together. Buildings and streets remain in
relationship because everything scales together.

- Best for: seeing the whole block as a single composition.
- Tradeoff: Jusselia, signs and doorway details become smaller and less
  readable; the pixel presentation may need a deliberate new scale decision.
- Required proof: the same greybox and actor rendered at the shared zoom, with
  doorway interaction still legible.

### C — Balanced axonometric / orthographic

Use a more map-like view that shows the numbered streets and the avenue more
evenly. This may clarify the neighborhood layout and reduce the feeling of a
flat painted strip.

- Best for: geography and block orientation.
- Tradeoff: it changes the current 3/4 side-wall art language, occlusion,
  controls and building construction. It is the largest art-direction change.
- Required proof: a fresh isolated greybox, not a claim that the current art
  can simply be rotated.

## Doorway rules shared by all three

The 2026 exterior reference confirms the visible architectural sequence:
fanlight and eagle above a glazed entrance, flanking pilasters, front steps,
garden/railings, and the post-2025 accessible ramp on the right side. The
photo does **not** supply a reliable physical door measurement, so the study
does not convert the 106 px actor into meters or enlarge the door to fit her.

The eventual prototype must show:

1. the complete usable door leaf and threshold,
2. Jusselia's feet grounded on the same approach plane,
3. the right-side ramp in the present-day reference version,
4. camera framing that does not hide the entrance or fake a doorway scale,
5. the same world-to-screen transform for the actor, building, props and
   collision/interaction point.

## Decision boundary

No option is approved by this document. Selecting one authorizes only a
greybox camera/doorway prototype. It does not authorize final art, a camera
rewrite across the whole game, asset promotion, or Slice 1 approval.

**★ Producer suggestion:** prototype **A** first because it preserves the
project's current visual language while fixing the specific failure the
foundation check found: independently scaled screens. B remains the clearest
whole-block comparison; C remains the strongest geography experiment.

## Technical owner and Director role

Agents own the source data, projection math, collision wiring, test logs and
comparison receipts. Josh only needs to look at the visible prototype and
answer which experience best serves the game.

Source records: [Scope 1 independent review](SCOPE_1_INDEPENDENT_REVIEW_2026-12-12.md),
[foundation check](FOUNDATION_CHECK_2026-12-11.md), and
[grounding addendum](../data_reference/photos/GROUNDING_ADDENDUM_2026-12-04.md).
