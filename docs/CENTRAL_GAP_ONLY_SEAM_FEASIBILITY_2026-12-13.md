# Central-gap-only seam feasibility — 2026-12-13

**Disposition: planning proposal only.** The corrected overlap masks preserve all visible foliage and architecture, but the two-pass overlap-cut method is infeasible. This distinct proof-only experiment would create art only in each existing 320×720 gap. It would not repaint or reframe any neighboring plate. No image has been generated and no proof/runtime/game file has changed under this proposal.

## Exact openings

- **West / 78th St:** world x `[1280,1600)`, canvas x `[180,500)`, 320×720. Adjacent source edges are the runtime-normalized P.S. 69Q plate ending at world x 1280, y offset +20, and the 3109×720 Post Office beginning at world x 1600, y offset −14.
- **East / 79th St:** world x `[4709,5029)`, canvas x `[180,500)`, 320×720. Adjacent source edges are the Post Office ending at world x 4709 and native Robert Morris beginning at world x 5029, y offset −185.
- Use the exact runtime inputs listed in the corrected-mask manifest. Provide the image model with source edge crops as visual references; treat each full neighboring plate and all existing foliage, building, curb and crossing pixels as locked.

## Proposed one-shot proof method

Generate one bounded bridge image per opening at the current 1280×720 proof scale. Compose each result only into its exact 320×720 opening in a new proof-only candidate. The source plates stay byte-identical. Do not extend an output into either neighbor, edit an edge crop, move a plate, resize a building, alter actor/camera framing, or modify `game/`.

The image must continue the scene visible at both cut edges: canopy and sky where they meet, street slope and curb at ground level, and any road or crosswalk marks that enter the opening. Inspect the complete block at normal size and the two vertical joins at 4×. Verify by hashes that the candidate differs from the accepted inputs only inside the two exact openings. Create one candidate per opening; if either has a visible butt seam, mismatched canopy, broken curb, or repeated road marks, mark the method failed and stop without a repair loop.

## Main risk and gate

There is no editable overlap. The generated pixels must meet the two fixed edge columns directly; a seam cannot be hidden by repainting adjacent foliage. A clean edge match is uncertain, so this method requires a fresh independent check of the proposal before image generation, followed by a visual review of any candidate. If the image tool cannot produce an appropriately sized image without a style-damaging resize, stop before generation.

This is isolated proof work only. It does not select or promote a production camera, change the live game, approve a slice, or relax the three-attempt crop-based repair cap. The existing playable walkthrough remains unchanged until a complete block candidate passes review.

## Independent feasibility review

**Verdict: PASS WITH LIMITS** from fresh-context read-only reviewer `/root/review_gap_only_proposal`, at HEAD `039174fd0227bac5dfb908ba8c5215aa1dc024e4`. One proof candidate per join is reasonable as a bounded visual probe. The exact 320×720 openings match the runtime placements, and a patch inserted strictly into each gap can leave all neighbor plates byte-identical.

The risk remains high at the fixed vertical edges: full-bleed canopy reaches the P.S. 69Q edge for 304 rows and the Robert Morris edge for 345 rows. There is no overlap to hide a mismatch. Treat output as unproven and stop if any butt seam is visible at normal size, or if suitable output sizing requires a style-damaging resize.
