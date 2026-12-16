# Candidate 06 Post Office fit review — 2026-12-12

**Scope:** Read-only comparison after Josh approved Candidate 06 as a proof direction. This review does not modify the plate, game, camera, assets, or approval state.

## Sources inspected

- Approved proof: `proofs/slice1/earthbound_3q_block/wo3/post_office_frontage_candidate_06.png`
- Dated exterior: `data_reference/photos/78-02_37th_Ave_po_exterior_2026_cc0.jpg`
- Older corridor view: `data_reference/photos/78-02_79-02_37th_Ave_po_to_robert_morris_2011-07-10.jpg`
- 2019 local photos: `data_reference/photos/78-02_37th_Ave_po_01_facade_sw_2019-11-22.jpg`, `78-02_37th_Ave_po_03_main_entrance_2019-11-22.jpg`, and `78-02_37th_Ave_po_07_facade_se_79th_2019-11-22.jpg`
- Isolated Option A prototype: `proofs/slice1/option_a_79th/{plan,door,ramp}.png`
- `studio_data/world_metrics.json` and `data_reference/digital_twin/metric_world.json`

## Direct visual findings

Candidate 06 carries the approved detailed pixel-art language. The named Post Office sign, eagle and fanlight, “JACKSON HEIGHTS 11372,” brick/stone contrast, entrance steps, and right-side ramp are legible. These features make it a useful style and entrance reference.

The 2026 photo shows the street-facing building continuing beyond the central entrance in both directions; two windows are visible on each side of it. Candidate 06 shows one front window on each side and places an exposed right end wall immediately beyond that window. The 2011 corridor view shows a continuing frontage. The 2019 southwest and southeast photos show the actual ends near 78th and 79th Streets; the southeast corner is farther along the frontage than Candidate 06 depicts. The proof's roof and end-wall placement therefore cannot be adopted as mapped geometry.

The 2019 entrance photo shows a symmetric pair of older doors, similar in broad arrangement to Candidate 06. The 2026 photo shows a changed, visibly asymmetric glazed entrance with an automatic left door. The later photo governs a 2026 scene. The ramp's shape and landing read visually, but their lengths, rise, clearance, and relation to the actual entrance are not measured by these images.

## Scale and mapping limit

The identified Post Office source footprint (BIN 4029915, BBL 4012890001) has an axis-aligned local-frame envelope of about **47.08 × 27.48 m** and a reported roof height above ground of **6.20 m**. The envelope is for the complete source polygon, **not** a measured facade width or doorway dimension. `metric_world.json` has no selected camera transform or actor physical height. `world_metrics.json` keeps the 106 px actor and 137.8–174.9 px door diagnostic separate from physical measurements. Candidate 06 has not been positioned against this footprint or Jusselia under one world-to-screen transform. A fit claim cannot be made yet.

## Result and next technical step

**Approved proof direction; production fit unverified.** Preserve Candidate 06 as the style reference. For a 2026 scene, use the 2026 entrance and ramp evidence over the older door arrangement. For later visual work, use the dated sources to show the complete frontage and eastern continuation; label exact openings and doorway dimensions as unknown where they are. Use the existing Option A distance only as a trial reference. Place Jusselia, threshold, ramp, source footprint, and entrance marker in the same coordinate frame. Review that visual at normal size; do not infer a production camera or promotion from this study.

## Full-frontage layout draft

The [proof-only layout sheet](../proofs/slice1/earthbound_3q_block/wo3/full_frontage_layout_study_01.html) plots the complete mapped footprint between 78th and 79th Streets beside the dated photos and approved proof. Its six local references resolve and its source polygon has 11 vertices. The local browser preview was blocked by browser policy, so the HTML has **not** received a visual review. It remains a draft for Josh to open on this Mac. It does not locate the exact doorway or establish a camera transform.

## Entrance and bay evidence follow-up

The [frontage evidence register](POST_OFFICE_FRONTAGE_EVIDENCE_REGISTER_2026-12-12.md) separates the 2026 cropped view, older corner/door photos, the historical nine-bay description, and the unsurveyed footprint. No local map field locates the entrance or measures its door and ramp. The landmark description places the original, main-entrance section west of the 1964 eastern addition and notes a separate secondary eastern entrance. This orients the doorway qualitatively but gives no metre coordinate. Bay positions remain provisional.

## Director clarification after this review

Josh accepts the visible main-door placement in Candidate 06 and does not want a missing survey coordinate to stop reasonable game work. The exact coordinate remains unknown as a technical fact, while door position is no longer a proof-direction blocker. Check the longer facade, 2026 door treatment, ramp, and character scale at normal size for noticeable or play-relevant differences. This clarification does not select a production camera or authorize integration, promotion, or Slice 1 approval.

## Isolated character-scale check

The [proof-only Jusselia overlay](../proofs/slice1/earthbound_3q_block/wo3/candidate_06_actor_scale_qa.png) composites the existing Option A V3 atlas front frame at 2× (72 × 108 px) onto Candidate 06 at a trial sidewalk position. At normal size, the actor and entrance remain readable. The overlay does not establish a physical actor height, shared world transform, production camera, or final doorway dimensions.
