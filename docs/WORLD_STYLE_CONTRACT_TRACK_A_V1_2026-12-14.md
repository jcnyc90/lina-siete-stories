# Track A world style contract — v1

**State:** Documentation contract derived from existing approved direction. This records the current contract; it creates no new creative decision, camera choice, asset approval, or slice approval. Josh remains the sole creative Director and approver.

## Authority and scope

| Rule family | Status | Source of truth |
|---|---|---|
| Grounded Queens setting with *EarthBound* / *Mother 3* tone | `locked_by_director` | DJ-022; `docs/VISUAL_STYLE_ETHOS.md` |
| Warm-lit oblique pixel still direction | `locked_by_director` | DJ-027 final verdict; `docs/WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md` |
| Track A True *EarthBound* 3/4 side-wall oblique composition, 1280×720 environment presentation, 2× nearest-neighbor actor sprites | `locked_by_director` | DJ-032; current `docs/DECISION_JOURNAL.md`; `docs/VISUAL_STYLE_ETHOS.md` |
| Palette, material clusters, lighting, outlines and surface craft | `derived_from_approved_reference` | `data_reference/style_targets/street_ethos_target.png`; `proofs/slice1/mother3_oblique_style_slice/street_source.png`; `studio_data/master_palette.json`; `studio_data/eb_materials.json`; `docs/VISUAL_STYLE_ETHOS.md` |
| Candidate 06 Post Office look and visible door placement | `prototype_only` | `docs/POST_OFFICE_CANDIDATE_06_FIT_REVIEW_2026-12-12.md`; `docs/POST_OFFICE_FRONTAGE_EVIDENCE_REGISTER_2026-12-12.md` |
| World-to-screen transform, actor physical height, exact metric door/ramp/camera framing and reusable seam solutions | `open` | `docs/WORLD_TRANSFORM_EVIDENCE_READINESS_2026-12-14.md`; current source-specific evidence registers |

Do not revive older `medium open` statements as current status. DJ-027 closes DJ-014 for the approved still-style direction; DJ-032 selects Track A. Those decisions lock a rendering family, not a measured world transform or all future visible details.

## Build rules

- **Pixel structure:** Follow the approved source's chunky, deliberate clusters and crisp stepped edges. At final gameplay display, keep major architectural edges and minor trim within the pixel weights described in `docs/VISUAL_STYLE_ETHOS.md`; use nearest-neighbor integer scaling for the actor sprites. Do not blur, smooth-resize, or mix a filtered high-resolution plate with nearest-neighbor sprites without a reviewed parity proof.
- **Light and color:** Keep the warm upper-left late-afternoon light and cool lavender-slate shadow relationship in the approved reference. Read global color roles from `studio_data/master_palette.json`; read measured material clusters and parity relationships from `studio_data/eb_materials.json`. Do not copy swatches into this contract or create a competing palette.
- **Line and material:** Use the warm plum/espresso architectural ink and restrained brick/stone/glass clusters documented in the ethos and material sources. Pure black is not architectural ink. Preserve clean low-noise pixel planes; use the existing source-specific material parity proof procedure before assembling brick façades.
- **Architecture:** Render front and receding side planes consistently with Track A's side-wall oblique presentation. A façade source image may guide craft and appearance; use mapped geometry and its confidence/status for footprint claims. Never infer exact dimensions or location from style-reference pixels.
- **Unknown detail:** Use generic non-assertive treatment when a feature is unsupported. When Josh has authorized estimates, keep them in dated proof documents with method, range, confidence, and `estimated`/`synthetic` state; do not overwrite observed records or promote estimates into `world_metrics.json`. Preserve decisions he explicitly left unresolved.
- **Connectors:** Before material detail, declare module bounds and every neighboring port in shared world coordinates. Keep road, sidewalk, curb/ramp, crosswalk, façade, side wall, garden, and foreground overlaps separate. Inspect assembled joins at normal gameplay size and 4×; a correct isolated crop is not a complete corridor pass.
- **Evidence labels:** Every packet distinguishes `locked_by_director`, `derived_from_approved_reference`, `prototype_only`, and `open`. Cite the exact decision or source artifact. Keep the graph, metric geometry, screen projection, and decorative art as separate layers.

## Proof and approval boundary

A style-consistent proof is still only a proof. It must pass separate source, geometry, continuity, visual, playability/accessibility, and technical checks. Script lint cannot certify a visual PASS; a 4× sheet cannot certify normal-size readability by itself. Use the current project QA criteria and fresh review roles where the gate requires them. Josh sees a phone-friendly normal-size visual only when an actual creative choice or formal Director gate is ready.

No rule here changes the live game, production camera, actor metrics, source geometry, artwork, asset promotion, visual FAIL status, behavior PASS (38/0), or 0/8 slice approvals.
