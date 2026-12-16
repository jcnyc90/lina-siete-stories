# Foundation check — geography, proportions, and camera

December 11, 2026. Active project: `/Users/computer/Desktop/Lina Siete Studio`.

**Verdict: FOUNDATION FAIL for the claim that the current candidate is a proportionally consistent digital twin.** This check diagnoses the existing foundation; it does not approve a camera, rewrite Work Order 3, promote art, or change the playable game.

The narrow Work Order 3 draft should remain on hold. Correct the source-to-world pipeline and demonstrate a measured camera study before authorizing another frontage-art correction pass.

## Scope, evidence, and limits

Read the current collaboration log, operating rules, architecture ownership, visual ethos, metrics, flanking checklist, prior visual findings, Work Order 2 prompts/builders, runtime drawing/movement/data, GIS dossiers, local OSM geometry, NYC data caches, and extraction/mapping scripts. Directly inspected the local Post Office photograph labeled 2026, the 2011 corridor photograph, the canonical anchor and candidate images already reviewed in this conversation. The filename/date of a photograph is not independent proof of its capture date.

Queried public OSM way geometry and NYC Building Footprints fields on December 11. Raw responses and reproducible numerical evidence are under `proofs/slice1/foundation_check_2026-12-11/`. Building outlines in the diagnostic comparison remain the existing project-cache outlines; they are not a newly surveyed complete block model. The local tangent-plane calculations are suitable for diagnosing scale and topology, not legal survey dimensions.

Authoritative cross-checks:

- [NYC school directory: P.S. 069](https://www.schools.nyc.gov/schools/Q069) confirms its address.
- [USPS: Jackson Heights](https://tools.usps.com/locations/home.htm?location=1368177) confirms the Post Office address.
- [NYC LPC designation report, printed pp. 108–109 / PDF pp. 115–116](https://s-media.nyc.gov/agencies/lpc/lp/1831.pdf#page=115) describes the school as five stories, Robert Morris as six stories with its avenue storefronts, and a 1964 eastern/rear Post Office addition. This is historical architectural evidence, not current tenant verification.
- [NYC Building Footprints API query](https://data.cityofnewyork.us/resource/5zhs-2jue.json?%24where=bin%20in(%274029915%27,%274029968%27,%274029892%27,%274029936%27)&%24select=bin,ground_elevation,height_roof,base_bbl,last_edited_date) supplies the field names and stored height/elevation values checked here. Its records have older edit dates; a live retrieval is not a fresh survey.
- [OSM 37th Avenue](https://www.openstreetmap.org/way/670330452), [78th Street](https://www.openstreetmap.org/way/806485305), and [79th Street](https://www.openstreetmap.org/way/693087494) supply centerline geometry. Attribution: OpenStreetMap contributors, ODbL. Mapped centerlines do not establish curb radii or precise street widths.

## Findings

### F1 — Blocking: geometry is authored to fit independent screens

`map_street_props_to_world.py:25–29` maps three different longitude spans to approximately one screen each. Those mappings are about 16.6, 20.8, and 28.2 pixels per east-west meter at this latitude. They are not one continuous metric transformation. The avenue itself is rotated relative to east-west, which longitude-only mapping also ignores.

Live OSM intersection positions, measured along the avenue from 77th Street, are approximately:

| Intersection | Along avenue |
| --- | ---: |
| 77th Street | 0.00 m |
| 78th Street | 84.99 m |
| 79th Street | 164.26 m |
| 80th Street | 242.86 m |

The target includes the Robert Morris frontage reaching toward 80th Street, while several pipeline descriptions and the extraction bounding box call this a 77th–79th Street corridor. Scope and data coverage need to describe the same area.

The queried 78th Street nodes across a 112.77 m near-intersection span deviate at most 0.135 m from their endpoint chord. The selected 79th Street nodes cover 56.06 m and deviate at most 0.007 m. These are characteristics of the checked mapped polylines, not claims of centimeter survey accuracy. They support nearly straight through-streets, not the candidate's visually winding/vanishing alley treatment. Other streets can have real local offsets; do not impose an ideal grid where source geometry differs.

**Required change:** Build continuous source geometry in local meters, preserving real connections, block lengths, setbacks, and both sides of each crossing. Apply one documented projection and scale. Do not invent bends to hide plate seams. Generate background art after the measured layout is fixed.

### F2 — Blocking: measured data is silently replaced, then described as verified

The fetched and cached NYC schema uses `ground_elevation`, `height_roof`, and `mappluto_bbl`. `extract_corridor_dossiers.py:388–392` reads `groundelev` and `heightroof`; `match_mappluto` also checks a mismatched alternate BBL spelling. All 19 existing dossiers use the same 52-foot fallback ground elevation. The geography summary then treats their identical fallback values as measured zero relief and calls the corridor verified flat.

The live API returns stored ground elevations 65, 63, and 62 feet for the school, Post Office, and Robert Morris component respectively. These are different building locations and older records; they do not by themselves specify a sidewalk grade. Their significance here is that real source values exist and differ from the universal fallback.

The hardcoded USGS anchor coordinates are also not consistently the actual feature centroids or intended entrance/survey points. For example, the Post Office USGS point is near the 78th Street crossing, while the building centroid is farther east. Point identity must be checked before drawing elevation conclusions.

An extra school-name override uses BIN 4029936, whereas the checked school is BIN 4029892. The live query identifies 4029936 as a different BBL. This is a latent misidentification condition, not a claim that the currently named school dossier has the wrong BIN.

**Required change:** Normalize current schemas, validate coverage and BIN/BBL identity, carry value-level source/date/confidence, and mark unavailable data unknown. Missing fields must not turn into a verified physical fact. Retire the generated flatness conclusion until the relevant curb/ground samples are checked. A nearly level gameplay corridor may still be a deliberate display approximation, but must be labeled and agreed.

### F3 — Blocking: world dimensions, door rules, and viewport framing disagree

`world_metrics.json` claims to be the single source of truth but contains door heights [72,160] and old sidewalk/curb bands. The active ethos uses approximately 135–175-pixel doors, a 106-pixel hero, and different ground bands. Current tests check that selected values exist; they do not reconcile these relationships.

`compute_rpg_translation` deliberately caps wall heights. Its school and civic values imply about 6.9 and 18.1 pixels per physical meter respectively, using the dossiers' own dimensions. Those separate scales precede the additional compression in generation prompts. The candidate gives Robert Morris a complete roof over only three apartment window rows and a shop floor, despite the six-story source identity.

Illustrative calculation — **not a selected physical height for Josh/Jusselia or a surveyed doorway**: assume a 2.3 m door represented by 150 px. One common vertical scale is then 65.22 px/m and the 106 px hero represents 1.625 m. At that scale:

| Object | Source/assumption | Projected vertical pixels before depth effects |
| --- | ---: | ---: |
| School height | 23.2 m dossier / 76.12 ft NYC field | 1,513 px |
| Post Office height | about 6.20 m / 20.35 ft NYC field | 405 px |
| Robert Morris height | about 19.90 m / 65.28 ft NYC field | 1,298 px |
| 77th–80th avenue span | 242.86 m mapped centerlines | about 15,839 px along the front-wall axis |

A 720-pixel frame cannot show the whole school at that close scale. Fitting its height into a 540-pixel building allowance by uniformly zooming the scene makes the same hero about 38 px tall and the same door about 54 px tall. That is a coherent alternative, but changes the current 106 px showcase target and pixel presentation. Fitting buildings independently while leaving the actor fixed is not equivalent to uniform zoom.

**Required change:** Store world geometry in physical units with one projection; define Jusselia's intended world-scale convention separately from her sprite dimensions. Preserve her likeness while testing scale. Let the camera crop/scroll or uniformly zoom the complete scene. Do not enlarge real door leaves through fixed transoms or into decorative arches merely to satisfy an arbitrary sprite ratio. Verify usable leaves and thresholds against dated references.

### F4 — Blocking: real prop metadata does not ensure real placement or scale

Six of 15 runtime-manifest props have displaced X positions (63–268 px in magnitude), with four additional placement changes in the candidate (45–288 px in magnitude). A prop can be moved more than once. Keeping GPS fields or left-to-right order does not preserve its displayed physical location.

The builder fixes tree heights to 116/142/178 px, about 1.1–1.7 times Jusselia. Source tiers come from trunk diameter, not measured canopy height or crown width. Under the illustrative common scale above, those crowns/trunks represent entire trees about 1.8–2.7 m tall. That cannot establish the scale of the particular real street trees.

**Required change:** Retain source locations. Solve readability through camera, actor pose, occlusion, or a clearly approved exception rather than silently moving planting pits. Collect or estimate height/canopy/trunk dimensions with explicit uncertainty and dated reference images. Verify street trees and background trees in the same frame. Fix angular foliage craft after these dimensions are coherent.

### F5 — High: place identity and architecture need a verified inventory

The old playable art has CAFÉ DE LA 37 and LIBRERIA QUISQUEYA awnings. No evidence here verifies those as real tenants at those locations. The newer prompts explicitly suppress shop lettering; this explains omission, not Director authorization. The missing on-facade Robert Morris name remains untraced. A HUD label does not establish a real building sign.

The roster also mixes facilities/programs with storefronts: the school has four school/camp-related entries counted as storefronts. The Robert Morris dossier includes Queens Community House at 37-06 **77 Street**, apparently admitted by matching only a house-number token and the text '37', despite this dossier's 80 Street address. Radius/BIN/BBL joins and address normalization need review before any label is painted. The existing raw roster is research evidence, not a verified tenant-by-door inventory.

The Post Office art anchor preserves a selected look, but its four-window composition and door/window treatment are not proof of the complete present-day frontage. The local photo labeled 2026 shows a different door assembly and finer window subdivision; the historical record describes a substantial eastern addition. Camera cropping can omit a wing; it cannot justify drawing a false end wall where a frontage continues.

**Required change:** Separate craft/style references from geographic/architectural authority. Establish a dated, door-by-door frontage register with building, address range, entrances, bays, signs, tenant identity, photo, and uncertainty. Include complete Post Office addition and Robert Morris component/lot coverage. Use a common pixel craft and lighting convention while preserving each real facade's brick bond, trim, and identity; copying one pilaster texture everywhere is not architectural fidelity. Keep unknown labels unresolved; do not replace erased fiction with new invented facts. Historical photos, current business records, and a chosen story-world date must be distinguished.

### F6 — High: the runtime camera cannot repair baked image geometry

`slice1_m3_world.gd:932–991` moves a horizontal image offset and draws one precomposed background. It has no world-space camera projection that can recover missing floors, change building proportions, or rotate a flattened street into verified geometry. Collision bounds, door triggers, HUD zones, and props are authored separately in pixels. `DEPTH_SCALE=0.70` affects movement; it does not establish a common geometry transform.

**Recommendation A:** Keep the current 2D/pixel-art medium and test one consistent metric oblique projection with actual source geometry. Use a larger scrolling world; consider vertical framing/look-up or controlled occlusion, and begin with one intersection/doorway rather than three completed plates. Ground geometry may be foreshortened consistently; every object uses the same documented transform. Inverse projection must connect input, positions, collision, and interactions.

**Alternative B:** Uniformly zoom out the whole scene to see more architecture. This preserves relationships but reduces actor/sign readability and requires a deliberate sprite/pixel-grid decision.

**Alternative C:** A balanced axonometric or orthographic camera can show the grid more evenly, but changes facade angles, controls, occlusion, and art construction. It requires a fresh isolated layout proof. It does not automatically require a 3D engine or justify a project-wide rewrite.

No option is implemented or approved. The comparison in `camera-comparison.html` changes the projection of the same checked geometry; it is a diagnostic map/height diagram, not a rendered gameplay camera, street-width survey, or final art proof. Its height example is illustrative. It does not simulate depth sorting or landmark visibility.

### F7 — High: acceptance checks and handoffs overstate their coverage

The architecture guard checks selected governance strings, paths, and builder conditions. Art lint checks selected sprite properties, AST calls, vertical seams, sky bands, and limited material statistics. The seven tests cover art/schema/checker behavior. None establishes complete street topology, measured block lengths, frontage inventory, all-object proportions, or current tenant truth.

**Required change:** Add separate source-validity, world-geometry, proportion, camera/readability, pixel-craft, and runtime gates with stated coverage. Add meaningful regressions for schema mismatch, fallback-as-fact, wrong-address joins, nonuniform mapping, moved props, and view-dependent distortion when the corrective code is scoped. Preserve the independent review and Josh-owned approval boundary. Do not create another paperwork gate for routine questions or burden Josh with technical routing.

## Ordered change plan and likely file scope

| Order | Change | Likely files / acceptance evidence |
| --- | --- | --- |
| 1 | Repair source validation and identity joins | `scripts/digital_twin/{common,extract_corridor_dossiers,extract_queens_geography}.py`; fixtures/tests for actual schema, unknown values, exact address/BIN/BBL joins; regenerated dossiers retain source confidence. |
| 2 | Define shared metric world data and fidelity/date contract | `studio_data/world_metrics.json`, visual ethos/checklist and mirrors, world data schema; remove contradictory door/ground values and compression rules. Exact facade bays, curb widths/radii, tree dimensions, and reference date remain explicit research gaps. |
| 3 | Produce one isolated measured layout/camera study | New proofs only. Compare recommendation A with B/C using the same geometry and actors. Show plan overlay, true floor count, threshold contact, trees, signs, crossings, and a short walk/occlusion capture. No finished generated buildings yet. |
| 4 | Rewrite Work Order 3 against the chosen foundation | Masonry, foliage and transoms remain open; restore source-faithful door assemblies and place identity; candidate camera/layout bounds derive from the study. New independent review required. |
| 5 | Integrate an accepted candidate explicitly | Later separate scope for runtime projection/collision/interaction data, asset promotion and fresh captures. Josh retains visual/slice approvals. |

Existing recovery, case-validation, release-delivery, Spencer and production-cost audit findings remain open. This geography check does not close them. Continue the running collaboration log; broader chat-history synthesis remains a separate pending research scope.

## Verification and protected state

Starting HEAD: `039174fd0227bac5dfb908ba8c5215aa1dc024e4`. Exact starting Git status and content hashes are saved as `baseline.json` in the proof directory; the tree was already dirty.

Expected protected SHA-256 values:

- Playable street: `881114334130c7ec5c9bfbee7e5f4f1b17a9f6eff20c2812599b86b468026b0f`.
- Work Order 2 candidate: `904bd17d92e5db4ffef2bc3cef0a7540aec6e6da29be93f8c867fb3765d25b62`.
- Canonical Post Office source: `1067f6f8cabd37f566cea52c8745e9448c55ae682916211d44d181a5480294c0`.
- Approval state: `a8e0dd0cb3d58e8a5cf9bebcfd6ab8006de6bf4ca092a4201b11972e43ba36ef`.

No existing art, game code/data, GIS source files, metrics, or tests were corrected in this task. Only the report, evidence, shared log, current audit/relay pointers, and derived readable mirror are authorized outputs. No Godot process or artwork-generation tool was run. The diagnostic controls were opened and exercised in the browser; both map and common-scale changes rendered. File-preservation results and fresh existing-check outputs are recorded in `checks.json`. A script PASS does not change the FOUNDATION FAIL.
