Recovered historical record on 2026-12-11 from Git HEAD 039174fd0227bac5dfb908ba8c5215aa1dc024e4. The readable mirror contained identical bytes. The dated record follows intact. Current runtime observations, proof identity and review priorities are in docs/AUDIT_STATUS.md. Current operating and visual constraints are in docs/ARCHITECTURE_OWNERSHIP.md and docs/VISUAL_STYLE_ETHOS.md.

# Decision Journal

**Project:** Lina Siete Stories (`Lina Siete Studio`)  
**Seeded:** 2026-12-03 (Phase 0 Initialization)

---

### DJ-001 — Fixed-Angle Oblique 2.5D Pixel-Art RPG in Godot 4.7.2
- **Status:** Locked (Director + Gemini + ChatGPT sign-off)
- **Decision:** Build *Lina Siete Stories* in Godot `4.7.2` as a 2D world drawn from a fixed oblique angle showing roofs, fronts, and side walls together on a continuous walking plane, retiring free-orbit 3D, Forward+, Blender character sculpting, and VRM pipelines.
- **Pros:** Crisp visual readability on a 16 GB MacBook Air M4 (`~140 FPS` potential vs. heavy 3D shader/VRAM budgets), zero AI-3D character uncanny-valley failures, faster art iteration, and strong alignment with EarthBound / Mother 3 / Stardew Valley inspiration.
- **Cons:** Leaves behind 3D GLB assets and cel-outline shaders built in `Jackson_Heights_3D_Studio` / `nbp` Styles #3–#4; requires hand-authored or tightly curated 2D oblique pixel art.
- **Why:** R&D across Styles #2, #3, and #4 proved 2D pixel art scored highest (`7.0/10` vs. `4.7` and `3.5`) while staying lightweight, sharp, and maintainable solo.

---

### DJ-002 — Stardew Proportions + Mother 3 Soul + Zero-Mixel Rendering
- **Status:** Locked
- **Decision:** Pair *Stardew Valley* world proportions (`~16×32` to `24×36` px characters) with *Mother 3* emotional framing, bold outlines, snappy walk cycles, emotes, and dialogue portraits, enforcing strict zero-mixel rendering (`default_texture_filter=0`, 2D pixel snap, integer-friendly scaling).
- **Pros:** Walking sprites stay readable from across the sidewalk (curly hair silhouette, glasses glint/frame hint, outfit silhouette/color) while fine details (earrings, straps, sunflower embroidery) shine in dialogue portraits without cluttering world pixels.
- **Cons:** Mixing resolutions or scaling UI sprites arbitrarily is disallowed; portrait art adds a second art deliverable per major character.
- **Why:** Directly resolves `nbp` Style #2's *Game Boy Pocket Color* flatness feedback while keeping pixels coherent and expressive.

---

### DJ-003 — Jusselia Molina Modular Paper-Doll Wardrobe (`V1` & `V3`)
- **Status:** Locked
- **Decision:** Implement Jusselia Molina's wardrobe (`V1` black crewneck + olive backpack; `V3` red embroidered sunflower dress) as a modular Paper-Doll sprite rig (`game/assets/sprites/jusselia_modular/`), phased as: dev preview toggle in Slice 1 -> production closet, Quick-Swap, banter, and flavor perks in Slice 4 -> save persistence in Slice 5.
- **Pros:** Lets the Director verify both iconic outfits immediately in Slice 1 without blocking Slice 1 on full closet UI, shop economy, or save serialization.
- **Cons:** Modular layers require careful anchor/palette alignment across animations.
- **Why:** Prevents scope bloat in Slice 1 while preserving visual variety and expressive character identity later.

---

### DJ-004 — Spencer as Full Party Member (Slice 5) + Citi Bike Basket (Slice 7)
- **Status:** Locked
- **Decision:** Keep Spencer (fluffy light-brown poodle/doodle) as a full party member with single-file follow, battle participation, and *Mother 3* Boney-style comic relief starting in Slice 5, and place him in the Citi Bike front basket during Slice 7 transit.
- **Pros:** Avoids complex follower corner-pathing and party save state during Slices 1–4 while giving Spencer genuine mechanical and emotional presence once the core loop is proven.
- **Cons:** Slice 1–4 playtests focus on Jusselia solo (aside from optional visual reference studies).
- **Why:** Matches the proven 8-slice dependency order so follower physics and party battle balance land cleanly together.

---

### DJ-005 — Grounded Slice 1 Geography & Real-Place / Fictional-Actor Separation
- **Status:** Locked (with Open Photo Gate `DG-01`)
- **Decision:** Lock `78-02 37th Ave` US Post Office front door (`OSM way/280533570`) and its real south blockfront for Slice 1 (`~3-minute walk`, `1 usable door`), choosing two neighboring façades strictly from dated street photos and mapped entrances (never assuming Lety Bakery or K & L Deli sit next door). Keep Q66/78th St strictly on Northern Blvd, keep any fictional Notario storefront distinct from real businesses, flag any deliberate geographic compression for Josh, and fictionalize all case villains, victims, witnesses, and prices.
- **Pros:** Respects real Jackson Heights geography and business owners while keeping private cultural storytelling authentic and legally clean.
- **Cons:** Requires supplying dated street photos of `78-02` and its real south-blockfront neighbors before Slice 1 building art locks (missing in Inputs 1–3).
- **Why:** Eliminates inherited prototype shortcuts where non-adjacent businesses were placed side-by-side on the Post Office block.
- **2026-12-03 DG-01 Neighbor Lock (Josh):** Confirmed `78-02 37th Ave` US Post Office (`way/280533570`) + west loading yard (`way/1258249859`) span 100% of the 78th–79th St south blockfront, and locked Slice 1's two immediate cross-street corner neighbors: **`77-02 37th Ave` P.S. 69Q** (west across 78th St, BBL `4012880001`) and **Robert Morris Apartments / `79-06` Juancho Valdez Coffee & `79-28` Seba Seba** (east across 79th St, BBL `4012900001`). `data_reference/` stays local-only in Git (`.gitignore`); Slice 1 building art waits until dated neighbor photos are reviewed/approved by Josh.

---

### DJ-006 — Case #1 Legal & Ethical Canon ($1,500 Notario Ring + Pending Clinic Review)
- **Status:** Locked (`Supervising Clinic Review: PENDING`)
- **Decision:** Frame Case #1 around **$1,500 stakes** where the neighbor stops **before** buying or mailing payment, supported by the scammer's written demand + discoverable lack of authorization, anchored by **NY Judiciary Law § 478** and **NY General Business Law § 460-d** (legal advice vs. clerical assistance; player must prove claim + service + lack of authority — price alone fails). Supervising clinic review stays **`PENDING`** until an actual reviewer and date exist. In Slice 6's cellar, the superintendent's key grants **room access only**, releasing a **redacted ledger extract** to the supervising clinic.
- **Pros:** Accurate, ethical legal education; eliminates `nbp`'s prototype flaw where collecting any two clues auto-unlocked the win; respects privacy/privilege in the Slice 6 cellar beat.
- **Cons:** Requires real supervising clinic review before finalizing public-facing legal phrasing (`DG-03`).
- **Why:** Reflects real CUNY Law clinic standards and Director Josh's preventive-aid story goal.

---

### DJ-007 — Core RPG Loop: Open Corkboard, Rolling Resolve, Caretaking Cash, Save Spots Only
- **Status:** Locked
- **Decision:** Use an Open Corkboard with strict logical validation (Slice 2), rolling Resolve turn-based battles with `Pushback` / `Cite Law` / `Queens Power` / `Bag` (Slice 3), caretaking cash + local shops (Slice 4), and classic in-world **Save Spots Only** (Slice 5).
- **Pros:** Distinct *Mother 3* mechanical identity blended seamlessly with legal-aid deduction; prevents save-scumming and trivial guessing.
- **Cons:** Requires clear tutorialization of rolling digits and Save Spot locations so players never lose unfair progress.
- **Why:** Creates cohesive rhythm between neighborhood exploration, evidence synthesis, and verbal/legal confrontation.

---

### DJ-008 — Rescoped v1.0 Episode 1 vs. v2.0+ Full Queens + `"world_layer"` Tag
- **Status:** Locked
- **Decision:** Scope v1.0 (Slices 7–8) to a focused, deeply crafted **Episode 1 in the Jackson Heights core** (`~60–90 min` estimated, pending fresh playtests), deferring East Elmhurst, Corona, blocks south/SW/SE of Roosevelt Ave, Apt 4B (`32-66 80th St`), and any **Underworld / Historical Time-Travel layer** (reserved via `"world_layer"` map tag) to v2.0+.
- **Pros:** Realistic, shippable v1.0 milestone that avoids multi-neighborhood sprawl before Episode 1 is proven fun.
- **Cons:** East Elmhurst and Corona wait until after v1.0 sign-off.
- **Why:** Keeps Slice 7 and Slice 8 achievable while preserving forward compatibility via the `"world_layer"` tag.

---

### DJ-009 — BGM & SFX Included in Slice 8 (Retiring Legacy No-Music Rule)
- **Status:** Locked
- **Decision:** Include background music and expressive sound effects in Slice 8 (with independent audio level sliders and full track credits), formally superseding `Jackson_Heights_3D_Studio` D-16's no-score rule.
- **Pros:** Essential to achieving *Mother 3* emotional warmth, battle energy, and neighborhood atmosphere.
- **Cons:** Requires sourcing/composing properly licensed audio tracks with clear credit records.
- **Why:** Music was only banned during the 3D shader/render bottleneck audit and is vital for a 2.5D RPG.

---

### DJ-010 — Zero Paid APIs, Slice-by-Slice Tooling, Atomic Lock & Command Station Reuse
- **Status:** Locked
- **Decision:** Operate strictly with zero paid APIs/billing and zero heavy local AI weights; install zero plugins/tools in Phase 0 (deferring `godot-ai`, Phantom Camera 2D, Universal LPC, OpenPixel Mode 3, Sprite-stacking, Animation Principles until their slice opens); enforce `state/active_writer.lock`, independent read-only verification, and reuse of the existing Lina Siete Studio command station (`studio/app.js`, `studio/roadmap.json`, `state/studio-state.json`, `docs/2.5D-plan.pdf`).
- **Pros:** Zero surprise costs, clean Godot 4.7.2 shell free of unused plugin clutter, deterministic recovery bundles, and no lost Director state.
- **Cons:** Extra preflight discipline and manual/curated workflows instead of paid cloud generators.
- **Why:** Protects budget, M4 hardware stability, and studio trust across multi-agent sessions.


---

### DJ-011 — Painterly V3 Appearance Master

- **Decision (Josh, 2026-12-03).** The 64×186 full-body continuation of the approved V3 portrait is the visual master for Jusselia. Earlier V3 sprite studies are historical proofs.
- **Application.** Carry the painterly character treatment into other outfits, the cast, and the materials and lighting of the world. Use the [painterly art direction](PAINTERLY_ART_DIRECTION.md) and [first Godot street proof](../proofs/slice1/painterly_world/post_office_1x.png).
- **Pending.** Director review of the 1152×648 look test, production viewport and animation, and the live Slice 1 gate.

### DJ-012 — Preserve both painterly wardrobe masters

Josh locked the painterly V3 red sunflower dress and V1 campus outfit on 2026-12-03. Their source portraits, full-body cels, reconstruction commands, capture proofs and hashes are recorded in the [painterly art direction](PAINTERLY_ART_DIRECTION.md#locked-painterly-originals). Both outfits keep the original bust pixels and share a foot anchor. The red-dress pixel studies explore production density. Josh retains the density decision and all eight slice gates.

---

### DJ-013 — *Cozy Grove* 2D Ink & Watercolor Storybook Pivot (earlier prototype direction)

- **Status:** Locked by Director Josh (2026-12-03T20:01-05:00); supersedes pixel-art/zero-mixel visual constraints in `DJ-01`, `DJ-02`, `DJ-011`, and `DJ-012` (those pixel-art artifacts remain preserved cleanly in git history and `proofs/slice1/`).
- **Decision:** Pivot the entire visual direction of *Lina Siete Stories* to the exact **hand-drawn ink-and-watercolor aesthetic of *Cozy Grove*** (Spry Fox) in Godot `4.7.2` HD 2D (`1280×720`+ linear/mipmap filtering, `Skeleton2D` cutout paper-doll rigs, subtle watercolor paper grain + `.gdshader` edge bleed, soft ground shadow blobs, and optional grayscale-to-color progress bloom), retaining all Jackson Heights canon, 8-slice architecture, Case #1 (`$1,500` Notario Ring), Spencer, Rolling Resolve, and zero-paid-API guardrails.
- **Why:** Low-res pixel grids repeatedly stripped warmth and facial expression from Jusselia, whereas Director Josh's own preferred character turnarounds (`05_target_character_v1_backpack.JPG`, `07_target_character_v3_red_dress.JPG`) and concept illustration (`ref_lina_siete_post_office_concept.jpg`) already live in a warm ink-and-watercolor storybook register. Cutout `Skeleton2D` animation also unblocks modular `V1`/`V3` outfits and expressive motion without crude procedural pixel hacks.
- **Next Gate:** Pause Slice 1 art generation until the free built-in image generator quota resets (~9:00 PM EST / `01:59 UTC`), then generate cohesive *Cozy Grove* watercolor assets for Jusselia (`V1`/`V3`), `78-02` Post Office, `77-02` P.S. 69Q, `79-06` Robert Morris, and street props before running live Godot Slice 1 verification.

### DJ-014 — Director reopens the art direction

**Closed by Josh on December 5, 2026.** His DJ-027 visual verdict below selects the production style.

On December 3, 2026, Josh clarified that he loves how painterly V3 Jusselia looks and still wants the neighborhood to feel like EarthBound. He may revisit any visual choice. Preserve both wardrobe originals and their recipes. Treat the watercolor rig, the percentage studies and the new street as options. Earlier mentions of a locked art style in DJ-011 through DJ-013 describe the decisions at those times. Production style and camera density remain open.

The [78th Street still](../proofs/slice1/78th_street_study/post_office_1x.png) changes the surroundings and framing while keeping her exact V3 sprite. The mailbox and waiting pigeon are staged for the scene. Josh authorized this one experiment. Slice 1 awaits separate review.

### DJ-015 — Gameplay informs the next art decision

On December 4, 2026, Josh clarified that his concern covers both movement and the broader gameplay loop. He loves the new street but wants to establish what is practical and comfortable to play before committing further to an art pipeline. Review controllable prototypes for pace, camera distance, animation, collision, interaction readability and transitions before expanding final art.

The [separate Godot street test](../proofs/slice1/playable_street/README.md) places the existing painterly idle cel and earlier provisional walk cycle on the new street. It includes a brief pigeon/mailbox interaction and a functional Post Office doorway with exact position restoration. The older lobby is a layout placeholder. Matching side/back cycles and the scheduled case/battle loop remain open work.

The art direction remains open under DJ-014. The test supplies practical evidence for the next discussion, with Director play review and DG-02 calibration pending.

### DJ-016 — Optional directional motion and full-street framing

On December 4, 2026, Josh asked to continue the gameplay-first test after reviewing its animation and camera limitations. The isolated street now has a generated front/side/back motion draft, retains facing on stops, and shows the full building in a wide camera preset. Z compares this composition with a closer 1.0 zoom view. T compares the directional draft with the earlier walk cycle. The original portrait-continuation image supplies front idle.

The built-in image generator used the original V3 cel and portrait as references. Source sheet, measured regions and exact prompt are recorded in `proofs/slice1/directional_motion/`. Its appearance differs from the original in places and remains a draft. The wide camera rescales the image. Judge likeness, pixel density, foot contact and reading distance through play. Matching lobby art remains pending.

The final real-time scripted tour measured about 112 mean FPS and 8.33 ms p95 frame time on the M4 at a 1152×648 viewport. The first 60 physics ticks were excluded. This simple scene measurement is recorded in `proofs/slice1/playable_street/frame_times_v2.json`; shipping performance and Director control-feel review remain open under DG-02. Art direction and all slice gates remain open.

### DJ-017 — Eight-pose horizontal walk and planted-shoe control

On December 4, 2026, Josh authorized a focused side-view walk study to address missing weight and foot contact. The authored plan specifies contact/down/passing/up for each support phase. Built-in image generation rendered the artwork against the original master and pose guide, followed by a targeted correction of lifted-foot positions.

Calibration aligns selected shoe references at drawing changes. Held drawings still slipped, so the implementation adds a textured leg mesh that compensates for travel between poses while preserving the upper image. This is a combination of eight drawings and controlled deformation. The fixed-camera comparison shows the earlier four-pose cycle first, followed by the new study at the same 140-pixel/second speed.

The actual mesh-reference check sampled both horizontal directions across all eight poses and measured a maximum 0.669677734375 world-pixel horizontal drift, including drawing-position rounding. This measures a selected shoe point. Whole-sole anatomy, likeness, support-leg continuity and stop transitions still require review. Vertical and diagonal motion retain earlier drafts.

The sources, exact prompts, pose plan, measured frame data, contact report, real-time timing, video and 1×/4× portrait sheet are preserved in `proofs/slice1/grounded_side_walk/`. Press N in the isolated playable street to compare the side-walk options. The broad art direction and all slice gates remain open.

### DJ-018 — Side-walk cadence and stop comparison

The builder adjusted how long the eight drawings hold, reduced deformation on the free leg and added a brief visual settle after horizontal release. The input stops the body immediately and the existing stride resumes after a quick pause in the same direction. A new painterly side idle follows the settle. It is a draft cel with visible differences from Jusselia’s original portrait.

The standalone playtest opens on this pass. N cycles through the new pass and the two earlier side walks. The fixed-camera proof repeats the same inputs and speed for the two eight-pose versions. Director play review, art direction and DG-02 remain open. [Side-walk refinement and evidence](../proofs/slice1/side_walk_refinement/README.md)

### DJ-019 — Carry the planted shoe into side idle

The builder aligned the existing idle drawing to the shoe supporting Jusselia at horizontal release. The physics stop and the 100 ms settle keep the previous timing. Wide stops can keep a wider stance, and the idle drawing still changes the arms and dress. Refined mode opens with the aligned stop. The fixed-camera proof compares the earlier and current idle on the same inputs. Director play review and art direction remain open. [Stop comparison and evidence](../proofs/slice1/side_walk_stop/README.md)

### DJ-020 — Size-versus-shape silhouettes and a captured variation brief

On December 4, 2026, the builder placed three standing versions of Jusselia on the same Post Office sidewalk: A (current), B (uniformly smaller) and C (same height as B, original head with a compressed dress and legs). Each was made at two-thirds and half size. Josh said he loves the street and the oversized pigeon. He is open to a chunkier, EarthBound-style Jusselia and wants to see 5–10 clearly different mockups, each made by its own agent with its own style rules, before deciding. Low usage meant the mockups were captured as a brief rather than generated. No art direction or gate is approved. [A/B/C study](../proofs/slice1/silhouette_scale_study/README.md) · [Variation brief](../proofs/slice1/silhouette_scale_study/NEXT_VARIATIONS_BRIEF.md)

### DJ-021 — Slice 1 is set after the 2025 Post Office ramp

On December 4, 2026, Josh confirmed the scene is set after the 2025 accessibility work at `78-02 37th Ave`. The walk therefore shows the post office as it exists now, not as it appears in the locked 2011–2019 photo set.

A joint USPS and U.S. Access Board site review placed an ADA-compliant ramp in the garden area to the right of the main entrance, with construction starting May 30, 2025 and expected completion June 30, 2025. The left-hand entrance door was upgraded with an automatic opening system. The Jackson Heights Beautification Group garden was preserved and expanded rather than removed. Source: QNS, June 11, 2025. Recorded with the architectural and naming evidence in [the Slice 1 grounding addendum](../data_reference/photos/GROUNDING_ADDENDUM_2026-12-04.md).

Consequences for the art: the ramp belongs on the right side of the entrance inside the garden strip, and the left door reads as automatic. The current sprite in `game/assets/buildings/post_office_78_02_main.png` shows a diagonal element to the left of the steps whose intent is unconfirmed; it is not established as a ramp. No sprite edits have been made and the scene remains unbuilt against this decision.

Also recorded but not decided: the building's legal name since Public Law 114-200 (2016) is the Jeanne and Jules Manford Post Office Building. Whether that name appears in-game is still open, as is how the Julio Rivera corner honorific is conveyed. Art direction and all slice gates remain open.

---

### DJ-022 — Retire 'Cozy' / Cozy Grove Watercolor Direction

- **Status:** Locked by Director Josh (2026-12-05); retires the "cozy" framing and `DJ-013` *Cozy Grove* watercolor direction as active targets. Final art medium remains **OPEN** under `DJ-014`, and all slice gates remain open (`0 of 8`).
- **Decision:** Director Josh officially retired the "cozy" framing and the `DJ-013` *Cozy Grove* watercolor direction. The replacement tone and creative direction is **Grounded Queens + EarthBound / Mother 3 Quirky Edge** — a lived-in, sharp, satirical Jackson Heights civic-law vibe built on real-world grit and humor, never precious or "cozy."
- **Guardrail:** Final art medium remains **OPEN** under `DJ-014` (do not lock pixel vs. ink vs. other media yet). Keep existing historical docs, proofs, and archives intact without rewriting history; simply stop referencing "cozy" or *Cozy Grove* as active targets going forward.


### DJ-023 — Unified vertical style slice and Jusselia likeness

Josh chose Option A, a single playing-size pixel-art frame with Jusselia and the 78-02 Post Office on one pixel grid. The proof follows DJ-021 for the automatic left door and the ramp in the garden to the right of the entrance. Compare the doorway and Jusselia at a ratio of 1.10–1.35. Use Josh’s selected crisp dark-outlined 20-lens study sprite as the exact style and proportion anchor. Josh confirmed **#19 Ink-Outlined Mother 3**. [Unified vertical style proof](../proofs/slice1/unified_vertical_style_slice/README.md)

For Jusselia, Josh directed a lighter warm complexion and true-black curls, with cool dark-slate highlights where needed. Keep her round glasses, warm expression, yellow sunflower earring, red embroidered sunflower dress and brown flats. DJ-014 remains open and the slice approvals stand at 0 of 8.


### DJ-024 — Mother 3 oblique-angle reset

Josh chose Option A. Keep the exact #19 Ink-Outlined Mother 3 sprite as the likeness anchor and remap only its skin and hair colors. Use an elevated three-quarter oblique camera for the 78-02 Post Office, with a visible roof and sidewalk plane, an automatic left door cue, and the accessible ramp in the right-hand garden under DJ-021. The proof measures a 1.16× doorway-to-character height ratio. Final art medium remains open under DJ-014. Slice approvals stand at 0 of 8. [Oblique still and palette proof](../proofs/slice1/mother3_oblique_style_slice/README.md)


### DJ-025 — Wide oblique and closer warm-lit A/B

Josh requested two matched stills for review. A uses the wide DJ-024 oblique Post Office plate. B uses the closer warm-lit street with the right-garden ramp and automatic left-door cue from DJ-021. Both use the same newly drawn 40-pixel Jusselia, with compact proportions, readable glasses, lighter warm skin and black curls. The palettes follow each frame’s lighting. The DJ-024 exact #19 sprite remains the anchor for that separate proof. Final art medium remains open under DJ-014. Slice approvals stand at 0 of 8. [A/B comparison and measurements](../proofs/slice1/mother3_ab_background_test/README.md)


### DJ-026 — Favorite sprite as the native ruler

Josh asked to use #19 at 1:1 in a closer oblique Post Office frame, with a deterministic palette swap for lighter warm skin and true-black hair. The source check found a 1-pixel exact period and a 1,453-pixel visible height. Josh confirmed retaining exact #19 on a 9,216 × 5,184 base. The closer entrance frame places the palette-swapped sprite at 1:1 and measures the doorway at 1.1576× her height. The frieze and automatic-door caption are rendered directly on the output grid. Art medium remains open under DJ-014. Slice approvals stand at 0 of 8. [Source check](../proofs/slice1/native_ruler_street_slice/README.md)

#### DJ-026 addendum — Director’s attached favorite

Josh identified the sprite in his correction attachment as his chosen likeness for this proof. The earlier #19 attribution was a source-selection error. The rebuilt still uses a 35 × 69 extraction of the chunky, flat-shaded Jusselia with round glasses, a square yellow earring and four sunflowers. Josh requested lighter warm skin and black curls. The original JPEG is preserved byte-for-byte. The corrected mockup places her at 1:1 on a 384 × 216 street. Visual review is pending under DJ-014, with 0 of 8 slices approved. [Source comparison and corrected street](../proofs/slice1/native_ruler_street_slice/README.md)

### DJ-027 — Warm afternoon lighting and oblique street depth

Josh locked the corrected 35 × 69 Jusselia and the 384 × 216 street grid for this polish pass. The 78-02 entrance study keeps the doorway at 1.174× her height and places warm upper-left light against cool violet-slate shadows. Sky reflections, stone bevels, layered garden shrubs and contact shadows give the entrance and sidewalk more depth. The before-and-after proof keeps the sprite and camera registered. Director visual review is pending. Final art medium remains open under DJ-014, and 0 of 8 slices are approved. [Playing-size comparison](../proofs/slice1/native_ruler_street_slice/polish_before_after_playing_size.png)

#### DJ-027 visual verdict — style locked, four-direction walk authorized

On December 5, 2026, Director Josh selected Option A and closed DJ-014. The approved reference is the warm afternoon street at 78-02 with the 35 × 69 Jusselia at 1:1 on the 384 × 216 grid. The DJ-022 tone carries forward. Josh authorized a four-direction walk test on that exact grid. The new profile, back view and step timing await motion review. Slice 1 remains active, with 0 of 8 slices approved. [Approved street](../proofs/slice1/native_ruler_street_slice/native_ruler_playing_size.png) · [Walk test](../proofs/slice1/native_walk_test/README.md)

---

### DJ-028 — Interior Floor-Plan Fidelity Scope (I1-C) & Master Visual Style Ethos

- **Date / Status:** Locked by Director Josh on December 6, 2026. Formal slice approvals remain **`0 of 8`** in `state/studio-state.json` (while `DJ-027` closed `DJ-014` for the still visual direction on 2026-12-05, live Godot clip/motion sign-off and Slice 1 approval remain open under `DG-02`).
- **Decision I1-C (Interior Floor-Plan Fidelity Scope):** Match real-world interior floor plans and spatial layouts **ONLY** for **Named Hero Locations, Public Buildings, and Chain Stores** — e.g., `78-02 37th Ave` US Post Office lobby, `Apt 4B` at `32-66 80th St`, `P.S. 69Q`, CUNY School of Law Clinic, public libraries/courts, Starbucks, and CVS. Keep independent local shops, neighborhood cafés, general residential rooms, and fictional case rooms (including any fictional Notario storefront — kept strictly distinct from real businesses — and Slice 6's cellar) as flexible, readable 2.5D RPG interiors.
- **Master Visual Style Ethos (`docs/VISUAL_STYLE_ETHOS.md`):** Archived the Director's golden-hour `street.png` reference as [`data_reference/style_targets/street_ethos_target.png`](../data_reference/style_targets/street_ethos_target.png) (`384 × 216`, SHA-256 `de6d337e300b41c03df2131a45cb610a4f6d2bb5c1fff34f01942ffa0dd2e768`, `37/37` manifest parity) and locked [`docs/VISUAL_STYLE_ETHOS.md`](VISUAL_STYLE_ETHOS.md) as the permanent rendering canon for **all exterior streets and all indoor scenes**:
  - **Perspective & Framing:** Elevated 2.5D oblique front-elevation (straight-on architectural back walls paired with tilted walkable ground/floor planes revealing steps, furniture tops, counter overhangs, and cast shadows).
  - **Tinted Architectural Linework:** `1 px–2 px` deep warm plum / espresso-brown outlines (`#3B2D38`–`#4A373B` / `#392E40`) for primary structures and softer warm terracotta/tan strokes for brick mortar and floor joints — zero stark `#000000` architectural outlines or anti-aliased blur.
  - **Golden-Hour Warmth + Cool Lavender-Slate Shadows:** Warm sunlit terracotta, sandstone, and buff-cream highlights paired with muted lavender-slate / dusty periwinkle cast shadows (`#8B899E`–`#9E97AC` / `#8C8091` + `#B3A0A0`) and muted civic blues/greens — zero harsh neon or muddy grey.
  - **Clean, Low-Noise Pixel Craft & Zero-Mixel Grid:** Crisp 2–3 tone cel pixel planes, simplified diagonal glass reflections, deliberate lived-in Queens details (hairline sidewalk cracks, storm grates, bilingual notices, brass PO boxes, scuffed warm terrazzo in the `78-02` lobby), and strict `100%` nearest-neighbor `1:1` integer grid parity across walls, floors, props, UI badges, and character sprites.
- **Agent Rule Sync:** Added mandatory visual-ethos and `I1-C` guardrails to both `GEMINI.md` and `AGENTS.md` (byte-identical) and created the synchronized decision index [`studio_data/DECISIONS.md`](../studio_data/DECISIONS.md).

---

### DJ-029 — Path 2 Mixed-Resolution Direction (HD `1280 × 720` Wide 2.5D Oblique World + `2×` Chunky `32 × 53` Pixel Sprites)

- **Date / Status:** Locked by Director Josh on December 6, 2026 (`Path 2` chosen from `proofs/slice1/three_path_crispness_compare/three_paths_comparison.png`). Formal slice approvals remain **`0 of 8`** in `state/studio-state.json` pending live Godot walk review and `DG-02`.
- **World / Environments:** Render exteriors and interiors at full crisp **HD `1280 × 720` (16:9)** in elevated **2.5D Oblique** wide exploration framing, anchored to Panel `#19` + `DJ-021` right-garden ADA ramp ([`version_b_street_source.png`](../proofs/slice1/mother3_ab_background_test/version_b_street_source.png)) and governed by `DJ-028`'s golden-hour warmth, tinted plum/espresso linework, cool lavender-slate cast shadows, and `I1-C` interior floor-plan scope. Keeps sharp `"78 St"` signage, `"UNITED STATES POST OFFICE"` / `"JACKSON HEIGHTS 11372"` lettering, mailbox logos, roofs, and architectural depth without pixel-downsampling blur.
- **Characters:** Use our locked **Mother 3 `32 × 53` pixel sprites** (`proofs/slice1/native_walk_test_mother3/walk_atlas.png`: Chili Red sunflower dress + Sheer Lavender glasses + jet-black curls) scaled cleanly at **`2×` nearest-neighbor (`TEXTURE_FILTER_NEAREST`, `64 × 106` px on `1280 × 720` = `14.7%` frame height, `1.36×` doorway clearance)** with zero character blur.
- **Explicit Supersession:** Intentionally supersedes the strict `1:1` background-to-character zero-mixel grid rule (`DJ-002`, `DJ-027`, and `DJ-028` Section 6) and retires the zoomed-in `384 × 216` doorway crop (`street.png`) as the camera framing target, while retaining [`docs/VISUAL_STYLE_ETHOS.md`](VISUAL_STYLE_ETHOS.md) and [`data_reference/style_targets/street_ethos_target.png`](../data_reference/style_targets/street_ethos_target.png) for palette, lighting, linework, and `I1-C` indoor rules.
- **Live Proof:** Standalone Godot 4.7.2 Path 2 walk test in [`proofs/slice1/path2_hd_oblique_walk/`](../proofs/slice1/path2_hd_oblique_walk/README.md).

---

### DJ-030 — Canonical `384 × 216` Zero-Mixel Slice 1 Promotion, `V1`/`V3` Toggle, Craft Linters & `DG-06` Pre-Slice 2 Brief

- **Date / Status:** Promoted `2026-12-06` (`game/Play_Lina Siete.command`). Formal slice approvals remain **`0 of 8`** in `state/studio-state.json` pending Director Josh's hands-on playtest sign-off (`DG-02` measured on Apple M4, closure owned by Josh).
- **Supersedes `DJ-029` Path 2 Draft Note:** Returns live `game/` Slice 1 to the strict **`384 × 216` native zero-mixel `DJ-027` pixel grid** displayed at exact **`3×` integer nearest-neighbor (`1,152 × 648`)** with `scale_mode="integer"`, `default_texture_filter=0`, and pixel-snapped transforms (`game/project.godot`).
- **Promoted Data-Driven `game/` Slice 1:**
  - `game/scenes/slice1_m3_main.tscn`, `game/scripts/slice1_m3_world.gd`, `game/data/slice1_world.json`, `GameState` (`game/scripts/game_state.gd`), and `AudioManager` (`game/scripts/audio_manager.gd`).
  - Full walkable south 37th Ave block (`77-02` P.S. 69Q → `78-02` US Post Office → `79-02` Robert Morris, `1152 × 216`) + enterable rectangular `78-02` Post Office Lobby (`576 × 216`) featuring bold blue stanchions, Mother 3-scaled clerks/neighbor, brass P.O. boxes, and the inspectable 1940 Giuseppe Mangravite mural (`Development of Jackson Heights`), grounded in 5 archived public-archive reference photos (`data_reference/photos/`).
  - **V1 ↔ V3 Modular Wardrobe Preview (`DJ-003`):** Added Mother 3 `V1` Option A (**Classic Black-Yoke Lavender Purple 1996 Retro Nuptse + Drenched Gray Beats Solo 4 headphones, glasses off, no backpack, plumb-aligned charcoal joggers & trail boots**) sprites & walk atlas (`walk_atlas_v1.png`) paired with `V3`'s locked Chili Red sunflower dress (`#10 Sheer Lavender` glasses intact), with live `Tab`/`F2` toggle and `GameState` save/load persistence.
- **Mechanical Craft Governance:** Enforced via `studio_data/world_metrics.json`, `studio_data/master_palette.json`, `scripts/pixel_kit.py`, `scripts/art_lint.py` (hero binary-alpha/scale, AST anti-primitive `.ellipse()` ban, mandatory Jusselia-in-scene previews, and 360° hero-building photo refs), and `tests/test_art_architecture.py`.
- **Pre-Slice 2 `DG-06` Legal Brief:** Archived [`data_reference/research/legal/DG-06_pre_slice2_legal_brief.md`](../data_reference/research/legal/DG-06_pre_slice2_legal_brief.md) covering `NY Jud. Law §§ 478, 484, 485, 485-a`, `NY GBL §§ 460-a..i`, `NY Exec. Law § 135-b`, `NY GBL § 349(h)`, `NYC Admin. Code §§ 20-771..778`, clerical-assistance boundaries, and ONA/AG/DCWP referral channels. **`DG-03` (`Supervising Clinic Review: PENDING`) remains open.**

---

### DJ-031 — Restored Path 2 (`1280 × 720` Wide Oblique + `2×` Mother 3 Sprites) Promotion into `game/` with Option A `V1`/`V3` Toggle & Colab-Grounded Block Expansion

- **Date / Status:** Promoted `2026-12-06` by Director Josh's direction (`"its way too zoomed in ... your new V1/V3 Tab toggle straight into path2_hd_oblique_walk first so you can playtest Option A at that wide zoom immediately, then promote Path 2 as game/ and expand 1280 × 720 wide oblique art to P.S. 69Q, Robert Morris, and the 78-02 lobby"`). Formal slice approvals remain **`0 of 8`** in `state/studio-state.json` pending hands-on playtest & `DG-02` sign-off (`DG-03` remains **`PENDING`**).
- **Stage 1 (`proofs/slice1/path2_hd_oblique_walk/`):** Added Option A `V1` (`walk_atlas_v1.png`, default) + `V3` (`walk_atlas.png`) + `Tab`/`F2` live toggle + top-left HUD pill + `PASS` headless & Apple M4 verification (`live_godot_frame_v1.png`, `live_godot_frame_v3.png`).
- **Stage 2 (Colab `T4` + Local Hand-Polish):** Used remote Colab `Tesla T4` SDXL Img2Img (`213.8s`, 9 raw plates downloaded, session stopped & verified empty) to render grounded `1280 × 720` oblique architectural candidates for `77-02` P.S. 69Q, `79-02`–`79-28` Robert Morris Apartments, and the `78-02` US Post Office Lobby, then hand-polished seamless `78th St` & `79th St` intersections (`street_block_3840x720.png`), crisp typography (`PUBLIC SCHOOL 69`, `37 AV · HISTORIC DIST`, `JULIO RIVERA CORNER`, `79 St`, `STAMPS`, `PARCELS`, `CERTIFIED`, `P.O. BOXES`, `EXIT`), composite 1940 Peppino Mangravite mural (`post_office_lobby_1280x720.png` + `mural_1940_inspect.png`), `2×` nearest-neighbor Mother 3 clerks & neighbor (`scripts/pixel_kit.py`), and transparent Y-Sort foreground cutouts (`fg_mailbox.png`, `fg_lobby_stanchions.png`, `fg_lobby_vestibule.png`).
- **Stage 3 (`game/` Path 2 Promotion — Superseding `DJ-030`'s `384 × 216` Crop):**
  - Switched `game/project.godot` back to Path 2 (`1280 × 720`, `canvas_items`, `keep`, `default_texture_filter=1` Linear environments paired with `PixelActorNode` `TEXTURE_FILTER_NEAREST` at `2×` = `64 × 106` px = `14.7%` height).
  - Updated `game/data/slice1_world.json`, `GameState` (default `equipped_wardrobe = "v1"`), `slice1_m3_world.gd`, `studio_data/world_metrics.json`, `scripts/art_lint.py`, and `tests/test_art_architecture.py`.
  - Measured on Apple M4 Metal (`--bench-dg02`): **`60.00 mean FPS`**, **`16.667 ms` mean**, **`16.949 ms` p95**, and **`0.000 px` doorway return drift**.

---

### DJ-032 — Track A Locked: True *EarthBound* 3/4 Side-Wall Oblique (`1280 × 720` + `2×` Sprites) & Frozen Track B (`2:1` Isometric Checkpoint)

- **Date / Status:** Directed by Director Josh on `2026-12-06` (`"lets go with the earthbound look but save this as a critical decision point in case i want to split off and come back to create the game under this seperate track"` → `"i like number 1"` after reviewing [`three_angles_v1_comparison.png`](../proofs/slice1/projection_and_history_review/three_angles_v1_comparison.png)). Formal slice approvals remain **`0 of 8`** in `state/studio-state.json` pending hands-on playtest & `DG-02` sign-off (`DG-03` remains **`PENDING`**).
- **Track B Critical Decision Point (Frozen Alternate Isometric Fork):**
  - Preserved our playable `1280 × 720` **2:1 Isometric Corner** sandbox ([`proofs/slice1/iso_corner_walk/`](../proofs/slice1/iso_corner_walk/Play.command)) in [`docs/TRACK_B_ISOMETRIC_CHECKPOINT.md`](TRACK_B_ISOMETRIC_CHECKPOINT.md), archived into [`archive/track-b-isometric-checkpoint-2026-12-06.zip`](../archive/track-b-isometric-checkpoint-2026-12-06.zip) (`21` files, `39,918,362` bytes, SHA-256 `b28b832cb611e726...`, verified via `unzip -t`), and indexed with full SHA-256 checksums in [`studio_data/track_b_isometric_manifest.json`](../studio_data/track_b_isometric_manifest.json).
- **Track A World Expansion & `game/` Promotion (`proofs/slice1/earthbound_3q_block/` -> `game/`):**
  - Anchored `78-02` US Post Office directly to Director Josh's selected Number 1 **True *EarthBound* 3/4 Side-Wall Oblique** plate ([`street_source.png`](../proofs/slice1/mother3_oblique_style_slice/street_source.png): horizontal front wall + full roof + diagonal `45°` receding right brick side wall on a straight sidewalk, leveled cleanly at curb `y = 658..671` & asphalt `y = 672..720`).
  - Executed remote Colab `Tesla T4` SDXL Img2Img batch ([`colab_generate_eb3q.py`](../proofs/slice1/earthbound_3q_block/colab_generate_eb3q.py), `254.2s`, 6 `1280 × 720` raw plates generated for `77-02` P.S. 69Q and `79-02`–`79-28` Robert Morris Apartments; session terminated and `colab sessions` confirmed empty).
  - Hand-polished & stitched [`street_block_eb_3840x720.png`](../proofs/slice1/earthbound_3q_block/street_block_eb_3840x720.png), extracted transparent Y-Sort [`fg_mailbox.png`](../proofs/slice1/earthbound_3q_block/fg_mailbox.png), verified seamless `x = 1280` (`78th St`) & `x = 2560` (`79th St`) intersections ([`eb_seams_1x.png`](../proofs/slice1/earthbound_3q_block/eb_seams_1x.png)) + Jusselia scale check ([`eb_street_jusselia_scale_check.png`](../proofs/slice1/earthbound_3q_block/eb_street_jusselia_scale_check.png)), and promoted directly into `game/` (`game/data/slice1_world.json`, `game/scripts/slice1_m3_world.gd`, `game/assets/slice1_path2/`).
- **Observed Verification (`Apple M4 Metal`):** Passed both `godot --headless --path game -- --verify` and graphical `--verify` (`PASS`, `0.000 px` lobby return drift, 5 live captures `live_eb_*.png`), and `--bench-dg02` measured **`60.00 mean FPS`**, **`16.667 ms` mean**, **`16.880 ms` p95** across 360 frames at `1280 × 720`.

---

### DJ-033 — Post-Codex Zero-Paid-API Art Playbook (Zero SDXL Pixel Buildings, 2-Pass Seam Workflow & Colab Style-LoRA) + Scoped Godot 4.7 Skills Install (`DG-04`)

- **Date / Status:** Directed by Director Josh on `2026-12-07` (`"Lock the post-Codex art playbook in our rules/docs"` + `"Install and verify awesome-gamedev-agent-skills (the free Godot 4.7.2 agent skills repo) under our slice-by-slice tool gate"`). Formal slice approvals remain **`0 of 8`** in `state/studio-state.json` (`DG-03` remains **`PENDING`**).
- **1. Post-Codex Zero-Paid-API Art Playbook (`docs/VISUAL_STYLE_ETHOS.md` §9, `GEMINI.md` / `AGENTS.md` §§4 & 6):**
  - **Ban Raw/Base SDXL for Track A Pixel Buildings:** Extends the existing character SDXL restriction so raw/base `SDXL` is permanently banned for Track A pixel-art buildings/environments too, alongside the zero-exception `.polygon()` AST ban and ban on code-drawn Python buildings as final game art (`art_lint.py`).
  - **Primary Generator + 2-Pass Seam Stitching (`pixelchennai` MIT Pattern):** Use Gemini Pro's included **Nano Banana (`gemini-3.1-flash-image`)** across quota windows (next reset `2026-12-10T20:59:27Z`, or active trial ImageGen) anchored `1:1` to `street_source.png` and `data_reference/photos/`, adopting `rcdexta/pixelchennai`'s **2-pass overlapping neighbor-edge seam workflow** for street intersections (`78th St`, `79th St`, future blocks).
  - **Colab Open-Model Style-LoRA Scaling (`pixelchennai` Phase 2 Pattern):** Once `4–6+` Nano Banana Jackson Heights landmark plates are approved, train a lightweight style LoRA on an open image-edit model (e.g., `Qwen-Image-Edit`) remotely on prepaid **Colab GPUs** (keeping model weights off the 16 GB MacBook Air M4), gated by `4×` Material Parity Proof inspection (`eb_material_parity_4x.png`).
- **2. Scoped `awesome-gamedev-agent-skills` Install & Local Verification (`DG-04`):**
  - Installed **`29` Godot 4.7.2 + 2D RPG / Asset / UI / Audio / Dialogue / Docs skills** from [`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0, pinned commit `523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10` in `skills-lock.json`) into workspace `.agents/skills/` (skipping Unreal, Unity, Roblox, Three.js, Phaser, PixiJS, Ebitengine, Godot 3D/C#/Multiplayer, and unrelated genre/store skills).
  - Verified locally: `29/29` `SKILL.md` frontmatter & content checks passed, `check_godot_project.py game` passed (`0 errors, 0 warnings in 59 files checked`), `asset_report.py` verified `walk_atlas_v1.png`, and `godot --headless --path game -- --verify` + `art_lint.py` + `unittest` (`20/20`) all passed.
  - **Remaining Deferred Tools Stay Uninstalled (`DG-04`):** `godot-ai`, `Phantom Camera 2D`, `Universal LPC`, `OpenPixel Mode 3`, `Sprite-stacking`, and `Animation Principles` remain **uninstalled** until their respective approved slices open.
