# Current isolated proof view — B selected and rendered, 2026-12-14

The full source-massing build exposed an orientation conflict not covered by the earlier ruler's arithmetic/wireframe review: the original matrix views the south-of-avenue Post Office from its rear. After a labeled massing comparison and separate independent confirmation, Josh chose **B — show the street-facing entrance**. The new proof-only matrix is `[[s,+q,0],[0,-q,-s]]`, s=106/1.63, q=s/sqrt(2); source coordinates, actor size and canonical production fields remain unchanged. [Decision](../proofs/worldbuilding/dwb04_connected_corridor_2026-12-14/framing_decision.json).

The [57-second native preview](https://drive.google.com/file/d/1OZCH9NK6u4q--qHwWBZrNOl2UnRFebEY/view?usp=drivesdk) passed [independent provisional-render review](../proofs/worldbuilding/dwb04_connected_corridor_2026-12-14/INDEPENDENT_REVIEW.md). This is not empirical calibration, finished production style/source reconstruction, gameplay/accessibility acceptance or a production-camera decision. Older matrix/next-step records below remain historical.

---

# Current working-ruler review — accepted 2026-12-14

The [fresh independent review](../proofs/worldbuilding/dwb02_working_ruler_2026-12-14/INDEPENDENT_REVIEW.md) accepts the editable 1.63 m / 106 px matrix for isolated proof work. Arithmetic, source-frame sign, both held-out predictions, all six native/4× diagrams and 1,690 protected hashes passed. No empirical calibration or whole-corridor art/play/access verdict is claimed. [D-WB-04 preparation](../proofs/worldbuilding/dwb04_connected_corridor_2026-12-14/WORK_ORDER.md) pins graph v2, transform v1 and style contract v1; its next task is a complete metric layout and shared connector manifest. Canonical camera/actor fields remain null. Earlier pending-review summaries below are historical.

---

# Latest Director direction — 2026-12-14

Josh now authorizes the editable **1.63 m / 106 px working actor convention** and a close-enough proof transform. The [65.0306748466 px/m proposal](../proofs/worldbuilding/dwb02_working_ruler_2026-12-14/README.md) is ready for independent review with reserved 80th/off-axis consistency checks. Measured-pixel correspondence remains unavailable and is not claimed. Do not restart records discovery to hold up this working proposal. Production fields stay unchanged; corridor prep follows review. Earlier unresolved-height/source-discovery statements below describe the earlier same-day evidence state and are superseded as next-work instructions.

---

# World-to-screen transform evidence readiness — 2026-12-14

**Status: D-WB-02 remains open. No metric transform or physical actor height has been selected.** This is a source and readiness review only; it does not approve a camera, alter art/runtime, or promote a slice.

## What is established

- The current `metric_world.json` frame records 37th Avenue source vertices for OSM nodes 42816022 / 42816026 / 42816029 / 42816032 at (x,y) 0.000,0.000 / 85.107,0.013 / 164.489,0.002 / 243.196,0.000 m. Source-polyline arc lengths are 85.107 / 79.382 / 78.707 m. These are approximate mapped centerline measurements, not curb or survey control points; source edit dates and sidewalk/grade/datum limits remain documented in Scope 1. Historical foundation notes preserve an older frame's 84.989 / 79.272 / 78.598 m values; those values must not be mixed with the current `metric_world.json` vertices.
- The selected Track A family has a 1280×720 viewport and 2× actor display. Jusselia is 106 px tall on screen. `studio_data/world_metrics.json` and `data_reference/digital_twin/metric_world.json` keep `camera_transform`, `actor_height_m`, and `door_height_m` null.
- Dated source records include rooftop-height fields for selected buildings, but they do not provide a measured entrance height or source-to-pixel anchor correspondence. Existing physical building values retain their age, identity, and vertical-datum cautions.

## Online architectural-record check — 2026-12-14

- The National Park Service asset page for the Jackson Heights Station nomination resolves to a one-page placeholder stating that the nomination PDF has not yet been digitized. The online catalog metadata identifies the property and listing, but supplies no measured drawings or door dimensions.
- The NYC Landmarks Preservation Commission's Jackson Heights Historic District designation PDF describes the 1936–37 original section, 1964 eastern addition, and entrance composition. It provides a documentary façade photograph, not a measured elevation or survey.
- The National Archives describes federal post-office building photo/drawing series in Record Group 28 and a general federal-building plan collection in Record Group 121. A property-specific digitized plan or image record did not surface in the catalog search; these finding aids are leads, not evidence that Jackson Heights drawings are held or scanned.
- NYC Department of Buildings guidance says plan/drawing records can be requested through DOB NOW: BIS Options; availability is reported by email and pickup is at the borough office. No request was submitted. This is a possible route to measured plans, not evidence currently available to the project.
- These records do not supply a Track A image-to-ground correspondence or a physical height for the fictional actor.

Sources checked: [NPS asset record](https://npgallery.nps.gov/AssetDetail/NRIS/88002504) and its [undigitized PDF placeholder](https://npgallery.nps.gov/GetAsset/5581e07e-e25b-4891-8c79-ceda8ee7a206); [NYC LPC designation PDF, post office description and photograph](https://s-media.nyc.gov/agencies/lpc/lp/1831.pdf#page=115); NARA's [federal building record guide](https://www.archives.gov/research/guide-fed-records/groups/121.html) and [post office photo collection guide](https://www.archives.gov/research/guides/still-pictures-guide); [NYC DOB drawing/record request guidance](https://www.nyc.gov/site/buildings/dob/find-building-data.page).

## What is still missing

| D-WB-02 requirement | Finding |
| --- | --- |
| Source-backed ground anchors and distances | Partial: current source vertices and along-line distances are listed in the plan diagnostic with OSM accuracy limits. Curb/approach-plane points and survey accuracy are not established. |
| Track A pixel-to-metric correspondence | Missing: no ground-anchor pixel coordinates or common transform is recorded for the current Track A art. The inspected game strip and style reference are visual plates, not metric calibration points. The existing camera-comparison page is a map/height diagnostic, not a Track A gameplay render. The isolated Godot corridor greybox uses manually authored `TILE = 32 px` and local tile constants without a link to `metric_world.json`, so it supplies no metric correspondence. |
| Jusselia physical-height convention | Explicitly unresolved by Josh on 2026-12-14: 106 px remains a display measurement; no source supplies a physical height for this fictional character. No height was inferred or selected. |
| Held-out-location check | Missing: no transform candidate or independent pixel observations exist. Reprojecting another source point from the same inputs is a mathematical implementation check, not independent visual validation. |
| Existing A/B/C camera study | Useful context only. It offers alternatives and a producer suggestion, but no option is approved and it does not establish the selected Track A metric transform. |

## Illustrative arithmetic only

The historical stored foundation note assumes a 2.3 m door shown at 150 px. That assumption yields 65.217 px/m and implies a 1.625 m Jusselia. The 2.3 m door is not measured and the route length in that note belongs to an older metric frame; none of those values is calibration evidence or a recommendation.

The previously shared chat comparison showed three purely hypothetical heights. With the 106 px display fixed, `display_px / assumed_height_m` gives 70.7, 66.3, or 62.4 px/m. Its avenue-span callouts used the historical 79.272 m interval from the older frame, so those pixel spans are not current-source estimates. None of these examples is measured, selected, or approved, and they do not define a camera transform.

## Next proof boundary

A source-linked equal-scale plan diagnostic is built at [metric_greybox_2026-12-14](../proofs/worldbuilding/metric_greybox_2026-12-14/README.md). It lists current-frame OSM node anchors, displays source footprint polygons and actual avenue/cross-street polylines, labels 77th–79th as candidate fit anchors, and reserves 80th plus a 78th Street off-axis point. A fresh read-only reviewer passed its source-coordinate and arc-length checks after finding and correcting a mixed-frame issue. No fit, projection, extrusion, or camera was built; it is an arithmetic/source diagnostic only.

A genuine held-out visual check still needs independent pixel observations of the held-out anchors. No current project source provides them. A fresh reviewer completed this one bounded proof review; no ongoing production Independent Verifier or World Architect role is staffed. No candidate transform has been built or selected.

**Current source gate:** The bounded public-source pass found no digitized dimensioned plan and no independent Track A pixel-to-ground anchor. Josh chose a best-effort provisional estimate rather than pursuing the optional DOB drawings request; none was submitted. Estimates remain in isolated proof documents, not canonical source records or `world_metrics.json`. Josh left Jusselia height unresolved; the reviewed plan diagnostic has no actor-height or camera-scale parameter. This status does not select a camera, authorize art, or approve a slice. Real visual calibration and separate integration/promotion gates remain open.

## DWB24 anchor discovery follow-up — 2026-12-14

The project-local source recheck found no newly added Track A render or measured ground control. Recent corridor feature notes are text-only route evidence. The earlier same-day public-source screen had already checked NPS, LPC, NARA and DOB drawing leads; no new lead appeared, so those searches were not repeated. No valid same-location ground/pixel pair was found. OSM centerline nodes remain approximate map anchors, not survey points. Track A references remain image-relative. D-WB-02 remains open; transform, actor height and door height remain null. See [the follow-up record](../proofs/worldbuilding/metric_greybox_2026-12-14/dwb24_anchor_discovery_followup_2026-12-14.md).

## Protected state and route

Graph v2 passed a fresh independent review after explicitly materializing all 419 source area IDs. The graph remains a candidate; no integration is authorized. All 419 areas, 12,502 archived footprints, 1,349 canonical observations, and 419 synthetic manhole placeholders remain protected. The external Antigravity read-only request was rejected by automatic review because it would transmit multiple private project files to Gemini; no project files were sent and no workaround was attempted. This was a data-egress gate, not a quota limit.


## Director-authorized estimate fallback — 2026-12-14

Josh directed best-effort estimates from available project geometry, public material, and comparable properties when building measurements are unavailable; apply this as the reusable approach for future buildings. The first bounded estimate is recorded at [provisional building estimates](../proofs/worldbuilding/provisional_building_estimates_2026-12-14/README.md). It uses the city's photogrammetric footprint and source-reported roof height, plus LPC's nine-bay original façade/four-bay 1964 addition description. These remain proof-only estimates; the source geometry record and canonical observations were not changed. No DOB request was filed after Josh chose this route. The world-to-screen transform and Jusselia's physical height remain null because the estimate provides no Track A pixel anchors and the height choice remains explicitly unresolved.


## Track A pixel-anchor source screen — 2026-12-14

A local provenance screen of the available 1280×720 and full-block references found no paired pixel/metric point. The older `path2_hd_oblique_walk` plate is explicitly Lanczos-resized from a concept still; its 1280×720 viewport and movement are authored in image pixels. The current playable-street proof uses an art plate and a 1152×648 viewport; its camera zoom is measured against that plate, not `metric_world.json`. The Work Order 2 candidate positions the native Post Office plate at a pixel x-coordinate and preserves anchor pixels, but records no metric location for that origin. The 2021 Google Street View screenshot and 2026 Post Office photograph are photographic references, not Track A renders. None can define a transform or held-out correspondence.

**Result:** D-WB-02 remains blocked on a same-location Track A pixel observation tied to a known metric anchor. The building estimates can support isolated massing proofs only. Independent feature-source work continued with a proof-only P.S. 69Q estimate at [77-02 37th Avenue](../proofs/worldbuilding/provisional_building_estimates_2026-12-14/77-02_37th_avenue_ps69q.md); this also supplies no pixel anchor. Jusselia's physical height and the production transform remain null.
