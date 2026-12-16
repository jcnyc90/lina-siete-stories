## Current next task — representative scene; Josh is not blocking — 2026-12-14

The provisional corridor is an internal technical study. Josh explained that missing intended assets make these reviews almost impossible, so its Director review request is withdrawn. Agents must complete a small representative section and source/dimension checks before asking him to judge the visible result. The approved art direction and prior proof-only B selection remain; no new approval follows. [Work order](../proofs/worldbuilding/dwb04_connected_corridor_2026-12-14/REPRESENTATIVE_REVIEW_WORK_ORDER.md). Earlier awaiting-feedback wording below is historical.

## Delivered first provisional corridor — 2026-12-14

[Drive video](https://drive.google.com/file/d/1OZCH9NK6u4q--qHwWBZrNOl2UnRFebEY/view?usp=drivesdk) and [proof record](../proofs/worldbuilding/dwb04_connected_corridor_2026-12-14/README.md) are ready for Josh's visible review. View B is explicitly selected for this isolated proof; the source/actor scale stays unchanged. Independent review passes the provisional render after corrected 77th corners, wide-wall visibility and endpoint foot clearance. D-WB-04 geometry/interfaces and first render are built; finished two-sided kit/art acceptance remains open. D-WB-05 production visual FAIL remains. No worker continues, and no promotion, live camera/runtime or slice approval follows.

## Historical preparation execution handoff — 2026-12-14

D-WB-02 passed fresh independent review as a proof convention. D-WB-04 preparation now exists: [work order](../proofs/worldbuilding/dwb04_connected_corridor_2026-12-14/WORK_ORDER.md), 28 pinned inputs, and an exact source seed. The next bounded task is the metric-layout/connector build. Isolated corridor art, independent whole-corridor QA and the normal-size Drive MP4 remain required. No worker is active after handoff; no new Josh choice, scheduler restart, production integration or approval follows. Earlier proposal-stage next steps below are historical.

# World building — assignments, decisions and completion plan

**Updated:** 2026-12-14  
**Authority:** Josh is Game Director. `docs/WORLD_BUILDING_SYSTEM.md` defines production roles and gates; `studio_data/relay_handoff.json.agent_failover_protocol.next_action` remains the single active task. This plan does not approve art, camera, runtime, promotion or a slice.

## Assigned now

| Function | Current owner | Boundary |
| --- | --- | --- |
| Game Director / final creative and slice decisions | Josh | Owns any new visual choice, asset promotion and all slice approvals. |
| Acting World Art Director + World Production Lead | Codex, current session | Keeps the approved style contract coherent, prepares small concrete creative choices, coordinates one writer, and hands off. Cannot change style or approve work. |
| Temporary World Data Steward | Codex, current derived-graph task | Maintains IDs/counts/provenance for this graph only; no canonical merges or source-geometry edits. |
| Environment Artist, Technical Artist, World Architect, Engine Integration, Performance/Streaming, Level/Accessibility, Neighborhood Context Research, Independent Verifier | Unassigned functions | Staff only when the dependency below is met; don't report as working or finished. A separate reviewer completed one bounded greybox source/math check; that did not staff an ongoing production role. The builder and independent verifier must be different owners. |

## Current decision register

| ID | Question | Status / owner | Decision rule / evidence needed |
| --- | --- | --- | --- |
| D-WB-01 | Is global art direction locked? | **Resolved by Josh:** DJ-027 closes DJ-014 for the warm-lit oblique pixel-art still direction; DJ-032 selects Track A 1280×720 plus 2× nearest-neighbor sprites. | Use [the reconciliation](WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md). Preserve older conflicting phrases as dated history; update current status summaries only. Candidate 06 remains local proof direction. |
| D-WB-02 | What is the metric-world-to-screen transform and actor physical height? | **Accepted by fresh independent review for isolated proof work.** Josh authorizes 1.63 m / 106 px, editable later; one 65.0306748466 px/m fixed oblique matrix. | [Packet](../proofs/worldbuilding/dwb02_working_ruler_2026-12-14/README.md): 80th + off-axis consistency checks PASS in builder session; empirical calibration not claimed. [Independent review](../proofs/worldbuilding/dwb02_working_ruler_2026-12-14/INDEPENDENT_REVIEW.md) passed source/math, native/4× and protected-state checks. Keep production fields unchanged; no dwb25+ records loop. |
| D-WB-03 | What graph connects all roads, blocks, intersections and crossings? | **Graph v2 technical review passed; integration remains blocked by separate world-build gates.** A stable internal graph comes from the 542 project-contained road polylines and archived pedestrian geometry. It explicitly contains all 419 sorted area IDs; frontage relations are name-only for 418 labeled areas. IDs are deterministic for exact input hashes, not upstream OSM IDs. See the [review record](../proofs/opening/the_letter_v1_2026-12-13/evidence/world_network_connector_coverage_2026-12-14/README.md). | A separate fresh verifier checked topology, provenance, exact shared-vertex behavior, and the explicit 419-ID set. Exact shared vertices create candidates only; 0.1-unit cross-layer matches remain unconnected. Face-to-road relations stay name-only. The graph remains candidate-only and has not been integrated. Importing upstream OSM IDs is optional follow-up. |
| D-WB-04 | What does the first repeatable corridor kit need to prove? | **First provisional connected render delivered.** Metric layout, 77 modules/connectors, native/4× evidence and Drive MP4 are built. Final kit/source/style/play acceptance remains open. | Pin graph v2, transform v1 and style contract v1; one 77th–80th connected metric layout; shared connector coordinates, module manifest, traversal intent, sources/estimates, sequential owners and fresh verifier. [Handoff](../proofs/worldbuilding/dwb02_working_ruler_2026-12-14/README.md). |
| D-WB-05 | Is the whole-block visual ready? | **No — visual FAIL remains.** Josh owns no new decision until a new complete proof exists. | Do not retry closed crop/one-shot methods. Build a new continuous connector-led proof only after prerequisites; independent verifier first, then show Josh the actual normal-size view. |
| D-WB-06 | How will neighborhood-scale detail fit runtime? | **Open, later gate.** Performance/Streaming Engineer unassigned until connector kit and first corridor pass. | Measure memory, load time, draw calls and frame time against 12,502 footprints and target hardware; chunk/cull without silently reducing in-bound coverage. |
| D-WB-07 | Which storefronts, street fixtures, ramps and doors can be asserted? | **Per-feature evidence decision.** Data steward/researcher records source and date; unknowns remain unknown. | Never turn provisional filings, a generic facade, the 419 synthetic manhole proof, or an unconfirmed red lamp into an observed fact. Use generic labeled presentation when allowed. |

## Completion sequence

1. **Derived graph:** Built from project-contained archived road and pedestrian geometry, with deterministic project-local IDs and recorded input hashes. It is not a reconstruction of upstream OSM IDs.
2. **Independent graph review — complete with limits:** Candidate v2 passed fresh checks for hashes, topology/counts, ID/reference integrity, all 419 explicit area IDs, candidate-only precision matches, name-only frontage relations, and protected counts. Keep it unintegrated; if exact upstream OSM IDs later matter, obtain an authorized source snapshot and add a separate audited mapping.
3. **Working ruler review:** Josh’s latest direction replaces mandatory records discovery for this proof. Use the proposed 1.63 m / 106 px convention and fixed matrix; fresh independent verifier checks source axes, arithmetic, held-out predictions, native/4× consistency and protected state. No measured-fit claim. Stop here for review; no automatic dwb25+ source tasks.
4. **Style/connector kit:** World Art Director issues the versioned contract against DJ-027/DJ-032, palette/material authorities and approved reference images; Artist + Technical Artist create one isolated, connected corridor proof.
5. **Route/accessibility and independent QA:** Level/Accessibility Designer reviews movement, crossings, entrances and unknowns; fresh verifier separates geometry/source/style/playability/performance verdicts.
6. **Director review:** Show Josh actual normal-size visuals or a playable proof only at a genuine creative decision or formal gate. Josh decides; technical evidence stays agent-owned.
7. **Performance, integration and scale:** Only after corridor proof and gates pass, staff Engine Integration and Performance/Streaming. Preserve all 419 areas, 12,502 footprints, 1,349 canonical observations and separately synthetic 419 manhole placeholders.
8. **Promotion:** Explicit authorization, fresh live capture, audit/relay update and Director approval where required. No proof is promoted by its own builder.

## Historical proposal-stage blocker / Josh action

Josh authorized an editable 1.63 m / 106 px actor convention for a proof-only ruler. Candidate s=65.0306748466 px/m uses one fixed oblique matrix; held-out 80th Street and the 78th Street off-axis point pass builder consistency checks without refitting. This is not empirical calibration or independent acceptance. Production metrics/camera remain unchanged and null where previously null. Tall buildings and the ~15,815 px 77th–80th span require crops/scrolling, never per-screen shrinking. Whole-block visual FAIL and 0/8 slice approvals remain unchanged.

Independent read-only review of the D-WB-02 working ruler; after acceptance, prepare D-WB-04 / D-WB-05 connected corridor prerequisites. STOP for review; no automatic dwb25+ records/crossing/agency/anchor checks. No new Josh decision is needed for the technical review. The exact handoff is in [the packet](../proofs/worldbuilding/dwb02_working_ruler_2026-12-14/README.md). No corridor build is started.

## D-WB-02 latest Director direction — 2026-12-14

This latest instruction supersedes earlier same-day unresolved-height and mandatory measured-anchor-discovery summaries. Use a close-enough proof convention; do not silently turn it into canonical measurements or production settings. Uniform scale does not mean every building fits one screen. Held-out checks are predictions and translation-invariance checks, not independent observed art matches. Canonical `camera_transform`, actor and door fields are untouched.

## Director direction on missing building dimensions — 2026-12-14

Josh chose best-effort provisional estimates based on available project sources, public records/images and comparable properties when measured building detail cannot be found, including for future buildings. Record ranges, evidence, method, confidence and synthetic/provisional status in isolated proof documents. This authorizes no changes to canonical observed data, metric runtime files, camera, art promotion, geometry, or slices. The 78-02 37th Avenue estimate is documented at [provisional building estimates](../proofs/worldbuilding/provisional_building_estimates_2026-12-14/README.md).


**Track A contract documentation — 2026-12-14:** [Style contract v1](WORLD_STYLE_CONTRACT_TRACK_A_V1_2026-12-14.md) now records the existing locked/derived/prototype/open rules and points to the canonical source files. It is a document-only synthesis; it does not close D-WB-02 or authorize a corridor build. D-WB-04 remains pending until the world-to-screen evidence gate and its other prerequisites are satisfied.


## Director quality target — close-enough twin (2026-12-14)

Josh clarified: “a close enough twin is perfect for me.” This sets a practical fidelity threshold for the Roosevelt route and future world-building. Keep all in-bound areas/features represented. Use available public/project records and sensible, confidence-labeled estimates for missing dimensions. Routine property-record, frontage, and station-point discrepancies do not need to be resolved when they do not materially affect what players recognize, how they orient or move, play, accessibility/safety, or period identity. Record the conflict and move forward at proof level. D-WB-02 remains required for production camera/runtime calibration; this clarification does not change its technical evidence gate or any promotion/slice gate.
