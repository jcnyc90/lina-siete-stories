# Scope 1 implementation and verification — December 12, 2026

**Status: implemented, builder checks PASS; fresh independent review REQUIRED.** This is the bounded source/identity/metric-world repair, not acceptance of a digital twin, camera, artwork or slice. Active root: `/Users/computer/Desktop/Lina Siete Studio`. Original authorization: Josh's “Auth scope 1 and 79th and 37” in Gemini “Foundation and Work Order Review” (`c_8ea4280bf8d7af5f`), directly inspected before implementation. No subagents were launched.

## Tree identity and protected state

Starting HEAD `039174fd0227bac5dfb908ba8c5215aa1dc024e4`; starting `git status --short`: 125 entries, including pre-existing modified/deleted files. Exact starting status and all 1,046 protected game/proofs/state file hashes are in `data_reference/digital_twin/scope1_verification/baseline.json`. Existing dirty work was preserved. No commit or index mutation was performed. Final HEAD/status/hash comparison is recorded in `scope1_verification/final_integrity.json` after lock release.

| Protected file | SHA-256 observed before and during final documentation |
| --- | --- |
| `game/assets/slice1_path2/street_block_3840x720.png` | `881114334130c7ec5c9bfbee7e5f4f1b17a9f6eff20c2812599b86b468026b0f` |
| `proofs/slice1/earthbound_3q_block/street_block_eb_3840x720.png` | `904bd17d92e5db4ffef2bc3cef0a7540aec6e6da29be93f8c867fb3765d25b62` |
| `proofs/slice1/mother3_oblique_style_slice/street_source.png` | `1067f6f8cabd37f566cea52c8745e9448c55ae682916211d44d181a5480294c0` |
| `state/studio-state.json` | `a8e0dd0cb3d58e8a5cf9bebcfd6ab8006de6bf4ca092a4201b11972e43ba36ef` |

The temporary writer lock is the only intentional state/ lifecycle operation. It is released at the stop boundary. Protected hashes and complete game/, proofs/ and state/ inventories must match the baseline afterward. Archives were only read; no lock or Git command was run inside them.

## Changes

- All seven allowed digital_twin scripts now separate source facts from rendering. NYC `5zhs-2jue` metadata is captured and every exposed column inventoried. Correct fields: `ground_elevation`, `height_roof`, `base_bbl`, `mappluto_bbl`, `construction_year`. Source/date/confidence accompany normalized fields; unknown values remain null. Missing schema blocks extraction. Roof heights of zero are unknown. Legacy aliases are documented rather than silently accepted.
- No 52 ft elevation fallback, “verified flat” claim, guessed per-building tile heights, or inferred pixel camera geometry. Building base minima are not sidewalk-grade samples. Legacy unsourced regulatory/setback/geology assertions are retired from current dossiers and preserved as historical output under `scope1_legacy/` with a hash manifest.
- School identity uses BIN `4029892`. Address resemblance cannot relabel BIN `4029936`. Exact BBL joins replace nearest-centroid parcel matching. Full intersecting footprint features and all queried members of anchor lots are retained, including multipart geometry. Corridor coverage is explicitly 77th–80th Street. Anchor-lot source completeness does not prove a historically phased addition, exact facade bays or complete architectural measurement.
- Retail candidates and civic programs are separate. Matching checks normalized street identity, BIN/BBL and actual polygon-edge proximity rather than house-number substring/centroid radius. Shared-lot ambiguity is retained as unresolved. A matching BIN with conflicting geocode is explicitly flagged; it does not establish a facade bay. Tenant validity on the reference date remains unknown; unmatched does not mean vacant and does not authorize blank signs.
- One WGS84 local tangent frame in meters, rotated along the mapped 37th Avenue heading, stores every footprint, centerline and located source prop. No per-screen longitude maps or forbidden-band/spacing nudges. Metric area and centroids use the same frame. Geometry extends beyond the query rectangle when the source feature/anchor lot does; no source polygon is cropped to fit a screen.
- `map_street_props_to_world.py` now writes `data_reference/digital_twin/metric_street_props.json`, never `game/`. DBH is retained as trunk evidence; height/canopy are explicit unknowns, without size caps. Independent source observations are not silently dropped based on proximity.
- Pixel compatibility values remain separate in `world_metrics.json`. 106 × [1.30,1.65] = [137.8,174.9] px is a readability diagnostic, not a measurement or permission to alter real doors. Old ground bands describe the preserved image, not elevations. Both ethos/checklist mirrors remain byte-identical; conflicting current flat-ground/diagonal-alley/scale language was reconciled. The Post Office anchor supplies pixel craft and lighting only.
- Added 17 source/identity/geometry regressions, alongside the existing seven tests. No existing checker or visual baseline was loosened. `game/`, approval state, WO2 art, the WO3 draft and runtime camera were untouched.

## Regenerated evidence

59 source footprint features and five source street polylines; 96 identity candidates, 73 unresolved; 123 located prop observations and 60 unlocated records, all with zero placement adjustment. Counts are source observations, not a current census of distinct real objects or verified active storefronts.

At the three anchor BINs, corrected NYC ground / roof-above-ground fields are respectively: school 65 / 76.12 ft, Post Office 63 / 20.35 ft, Robert Morris 62 / 65.28 ft. Lot-reported floors are 5 / 1 / 6; these remain source/lot evidence, not a facade survey. Physical building heights are approximately 23.20 / 6.20 / 19.90 m. Current art has not been resized or rebuilt.

See `building_schema_audit.json`, `source_manifest.json`, `corridor_index.json`, `metric_world.json`, `metric_street_props.json`, `storefront_inventory.json`, `queens_geography.json`, and indexed JSON/Markdown briefs under `data_reference/digital_twin/`. Prior source files/cache were retained; superseded generated dossiers are isolated under `scope1_legacy/`. Current scripts use the index instead of globbing historical dossiers.

## Commands and execution boundary

All project Python runs used `PYTHONDONTWRITEBYTECODE=1`; Git reads used `GIT_OPTIONAL_LOCKS=0` or `--no-optional-locks`. Builder authorization permits temporary unittest fixtures. No Godot run, save creation, capture generation, image generation, candidate rebuild or game promotion was executed. This is builder verification, not a fresh independent verdict.

Preflight / baton:

```text
GIT_OPTIONAL_LOCKS=0 PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 scripts/writer_lock.py status
CLEAR: /Users/computer/Desktop/Lina Siete Studio/state/active_writer.lock is not held.
exit_code=0

PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 scripts/writer_lock.py acquire --writer codex --task scope1-source-metric-repairs-and-provenance
ACQUIRED: /Users/computer/Desktop/Lina Siete Studio/state/active_writer.lock (writer_id=codex, pid=58352)
exit_code=0
```

Source regeneration:

```text
PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 -u scripts/digital_twin/run_pipeline.py
[Stage 1] 59 full footprint features, 96 identity candidates, 73 unresolved; no pixel geometry.
[Roads] 5 source polylines in the same metric frame; curbs/widths unknown.
[SOURCE UNAVAILABLE] overpass_street_furniture_37th_77_80: The read operation timed out
[HISTORICAL SOURCE] Overpass unavailable; retaining cached OSM observations with unknown original date and incomplete 77th–80th coverage.
[Stage 2] Wrote street_furniture.json: {'street_trees': 107, 'fire_hydrants': 10, 'bus_stops_and_shelters': 0, 'dot_parking_signs': 60, 'osm_sidewalk_fixtures': 6}
[Metric props] 123 located source observations; 60 unlocated; zero displacement; no game/ writes.
[Geography] 59 source base elevations; street grade unknown.
[Briefs] 59 evidence briefs; camera/art production paused.
SOURCE/METRIC CHECK PASS: covered anchor-lot source features, explicit unknowns and zero prop displacement. No visual, survey, camera or tenant-date acceptance implied.
exit_code=0
```

An earlier pipeline run exposed the old shelter schema errors (HTTP 400 for `the_geom` and numeric comparisons on text latitude/longitude). The corrected query uses the live `location1` point field, and the captured result is empty for this envelope. It is a shelter-only dataset, not evidence that no bus stops exist. Two bounded Overpass requests timed out; no further Overpass retry was made. Legacy OSM observations were retained with explicit historical/unknown-date status. The final deterministic local refresh after feature/geocode-status refinements used the captured source cache, returned `LOCAL METRIC REGEN: []`, and exit 0; no additional network query was necessary.

An initial unittest run was mistakenly started before generation finished: two generated-data checks failed, and one arithmetic check used overly strict floating-point equality. That assertion was corrected to an approximate arithmetic comparison. All final tests below ran against completed final data and passed. This earlier failure is not concealed by the final receipt.

Exact final check commands, output and exit codes are in [verification.log](../data_reference/digital_twin/scope1_verification/verification.log) and machine-readable `commands.json`:

- `/opt/homebrew/bin/python3 scripts/architecture_guard.py .` → `ARCHITECTURE GUARD: PASS`, exit 0.
- `/opt/homebrew/bin/python3 scripts/art_lint.py` → `ART LINT PASSED`, exit 0.
- `/opt/homebrew/bin/python3 scripts/art_lint.py --plate proofs/slice1/earthbound_3q_block/street_block_eb_3840x720.png` → `ART LINT PASSED`, exit 0. This does not overturn the candidate's independent VISUAL FAIL.
- `/opt/homebrew/bin/python3 -m unittest discover -s tests -v` → `Ran 24 tests in 0.769s`, `OK`, exit 0.

The architecture guard covers selected governance/runtime conditions. Art lint covers its stated craft/asset checks. New tests cover schema drift, missing-source truth, wrong BIN/street/lot joins, shared-lot ambiguity, civic separation, edge distance, uniform projection, preserved road nodes, geocode conflict reporting, unknown canopy/height and zero silent prop displacement. None establishes surveyed geometry, current tenant dates, visual acceptance or a selected world-to-camera transform.

Final handoff procedure, with output recorded in `scope1_verification/handoff_completion.json`:

```text
PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 scripts/export_readable_audit_mirror.py
PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 scripts/writer_lock.py release
GIT_OPTIONAL_LOCKS=0 PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 scripts/writer_lock.py status
```

The exporter is run once after this substantive handoff. Its existing missing `studio/roadmap.json` reference remains a prior open issue, not silently repaired here.

## Remaining research gaps and stop boundary

- Reference date, exact facade bays, phased Post Office 1964 addition, curb widths/radii, surveyed street/sidewalk grade, source accuracy and any datum reconciliation, doorway height/width/steps and approach clearance.
- Actor physical reference height versus stylized body design, then one shared world-to-camera transform. A 106 px sprite is not a height in meters.
- Current tree survival, height and canopy; fixture identity/deduplication, exact benches/bus stops/current routes. Sixty sign records have no located point. Overpass full-corridor coverage remains unavailable; historical cached OSM observations are not a substitute for a current survey.
- Tenant dates, signage, architectural name evidence and 73 unresolved identity candidates. No invented or blank replacement signs are approved.
- Original current-2D recovery/checkpoint, inference/case validation, release delivery, Spencer, production-cost and DG-03 legal-review dispositions remain open.

**Stop after Scope 1.** It is ready for fresh independent source/metric review. Scope 2 remains the next pending bounded study at **79th Street & 37th Avenue** once that review is resolved and its measured inputs/unknowns are explicit. A footprint blockout may use source envelopes, but real doorway clearance cannot be claimed until doorway/approach evidence exists. Camera selection, art generation, narrow WO3 rewriting, promotion, Slice 1 approval and Josh's direct visual decision remain pending. The existing FOUNDATION FAIL/VISUAL FAIL do not become PASS merely because these builder checks passed.
