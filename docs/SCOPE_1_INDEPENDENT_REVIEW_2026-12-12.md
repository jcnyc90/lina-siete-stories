# Scope 1 independent source/metric review — December 12, 2026

## Plain-English result

**PASS WITH LIMITS for the bounded Scope 1 data repair.** The source-field,
identity-join, shared-metric-frame and zero-displacement protections behave as
claimed in the active project. This does **not** approve artwork, prove a
digital twin, select a camera, validate current tenants, or approve Slice 1.
Josh does not need to inspect the raw technical evidence for this review.

## What was checked

- Read the Scope 1 report, active digital-twin scripts, generated outputs and
  the 17 direct Scope 1 regression tests.
- Rechecked the active project with:
  - `scripts/architecture_guard.py .` — PASS, exit 0.
  - `scripts/art_lint.py` — PASS, exit 0. This does not overturn the existing
    Work Order 2 VISUAL FAIL.
  - `python3 -m unittest discover -s tests -v` — 24 tests, all passed, exit 0.
- Independently inspected the generated summary values:
  - 59 source footprint features in the corridor index.
  - 96 identity candidates, with 73 explicitly unresolved.
  - 123 located street-prop observations and 60 unlocated records.
  - Exact BBL joins for the three anchor lots; no nearest-centroid fallback.
  - One shared WGS84-to-metric frame for buildings, roads and located props.
  - Zero prop displacement; screen coordinates and camera transform remain
    unset.
  - Street grade, doorway dimensions, facade bays, tree height/canopy,
    tenant validity and current complete OSM coverage remain explicit unknowns.

## Limits that remain open

The outputs are source observations and candidates, not a field survey or a
current storefront census. The cached MapPLUTO source has an unknown original
retrieval date. Overpass coverage was unavailable during the pipeline run.
The metric world intentionally has no camera transform or actor height yet.
Those gaps must be resolved or clearly bounded before using the data to make a
visual claim about the real neighborhood.

## Boundary and next step

This review clears the technical Scope 1 repair for planning purposes only. It
does not authorize Scope 2, camera selection, art generation, promotion or
Slice 1 approval. The next bounded agent task is to prepare the measured
79th Street / 37th Avenue camera-and-doorway study; Josh should receive the
visible alternatives and a plain-English choice, not the implementation
receipts.
