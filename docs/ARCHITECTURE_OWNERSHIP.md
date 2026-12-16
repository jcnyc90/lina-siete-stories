# Lina Siete Studio — architecture ownership and change gate

For map and environment production, the role contracts and end-to-end gates in [WORLD_BUILDING_SYSTEM.md](WORLD_BUILDING_SYSTEM.md) are canonical. They expand these owners without changing Josh’s approval authority or the single-writer rule.

## Owners

| Responsibility | Owner |
| --- | --- |
| Keep one current 2D architecture, reconcile specs and handoffs, limit scope, and assign fixes | Studio Producer (Gemini when acting in that role) |
| Implement one scoped change and provide its current-tree tests and visual evidence | Implementing agent |
| Independently inspect the current tree and rendered result, returning PASS or FAIL | Fresh-context read-only verifier |
| Review visible results, choose the final art direction and approve a slice | Josh, Game Director; no code/data review required |

The Director's sign-off does not replace engineering verification. A producer
cannot use a builder's self-check as an independent verifier verdict.
Josh is not the technical verifier: agents inspect code, data, schemas, hashes,
test logs and provenance, then provide a plain-English handoff. Josh is asked
to judge the visible/playable result and the creative tradeoffs only.

## Change sequence

1. Record the starting commit and dirty-tree inventory. Identify the current
   canonical spec and affected runtime assets. Resolve contradictory values
   before implementation; do not silently choose one.
2. Make one scoped change in the writable project. Proof builds stay in
   `proofs/`; no build script promotes them into `game/` by default.
3. Run the architecture guard and applicable code tests. Produce fresh 1× and
   4× visual comparisons for visual changes, including the playable scene.
4. Independent verifier checks the actual changed tree and returns a written
   verdict. A red check or visible mismatch blocks promotion.
5. After visual review, explicitly promote the accepted asset and verify a
   fresh live Godot capture. Josh alone records final slice approval.
6. Update the handoff, status, source hashes, and decision record to describe
   the newly observed state. Do not carry forward old PASS text.

## Current authority and status

`docs/AUDIT_STATUS.md` holds the current audit dispositions and exact candidate identity. `state/studio-state.json` records slice approvals, which Josh owns. `studio_data/deferred_gates.json` records the named deferred gates. `docs/VISUAL_STYLE_ETHOS.md` and the visual QA skill express the current visual constraints. The restored decision journal and charter preserve dated historical records.

The current runtime is the 2D game/ project with a 3840 × 720 street, 1680 × 720 scrolling lobby, and 106 px Jusselia. Its new-state wardrobe defaults to V3. The Work Order 2 proof and its candidate_captures/ are the current review target. The top-level live_eb_*.png files show the earlier playable asset. New features, art promotion and Slice 1 approval remain paused pending independent review and Josh.

## Read-only verification

A strict read-only reviewer reads the applicable scripts before executing them. Disable Python bytecode writes. The architecture guard and art lint can run read-only. Full unittest discovery creates temporary fixtures, and Godot --verify writes save fixtures and captures. Under a strict no-file-writes contract, record those commands as write-dependent and inspect the existing builder evidence. A write-denied fixture error is an environment limitation. Fresh runtime captures are produced by an authorized builder in an isolated runtime.

Each review records live HEAD, Git status, candidate and playable hashes. A date-stamped snapshot in an older handoff supplies provenance. The reviewer establishes the current tree directly. Documentation repairs and automated checks establish their stated coverage. Independent visual acceptance and final slice approval are separate recorded decisions.

The raw records above are for agent traceability. They are not a reading
assignment for Josh. A review is not complete until its owner states plainly
whether Josh needs to make a decision and, if so, shows the visible evidence
needed for that decision.
