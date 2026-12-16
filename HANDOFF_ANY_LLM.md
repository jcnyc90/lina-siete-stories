# Handoff Guide for Any LLM / Builder (`HANDOFF_ANY_LLM.md`)

**Use this guide when switching builders (Antigravity ↔ Codex) or running Antigravity single-writer fallback.**

---

## Current handoff

1. Read `docs/AUDIT_STATUS.md` for the audit dispositions, current candidate hash and review prompt.
2. Read `docs/ARCHITECTURE_OWNERSHIP.md`, `.agents/verifier.md` and the visual QA skill for the applicable role and write boundary.
3. Read the completed independent review result in `docs/AUDIT_STATUS.md`. Work Order 2 received VISUAL FAIL in fresh thread `01a2671f-c17d-7ea2-b755-399a42f0c1b4`. Any further correction or broader audit work follows its own scoped task. Josh's direct visual decision remains pending.

The remaining sections preserve historical generation prompts and reviews. Their dated values and commands describe earlier work. Current work follows the audit register and active standards above.

---

## Reference Prompts (Historical 429 Blocker Superseded by Newer Plates & Calibrated Proof)

**Note:** Newer flanking plates (`ps69_flank_new.jpg`, `robert_morris_flank_new.jpg`) and calibrated proof (`street_block_eb_3840x720.png`) already exist in `proofs/slice1/earthbound_3q_block/`. Keep `build_all(promote_to_game=False)` and do **not** touch `game/` until independent 2D review and Director Josh's playable-size visual review pass (`docs/ARCHITECTURE_OWNERSHIP.md`, `docs/SLICE1_FLANKING_PLATES_CHECKLIST.md`).

### 1. Regeneration Prompt — `ps69_1280x720.png` (`77-02 37th Ave` · P.S. 69Q, Screen 0)

- **Reference Inputs:**
  - **Style, Palette & Ground Anchor (`1:1`):** `proofs/slice1/earthbound_3q_block/po_1280x720.png` + `proofs/slice1/mother3_oblique_style_slice/street_source.png`
  - **Layout/Massing Guide Only (do NOT copy smudged diffusion texture):** `proofs/slice1/earthbound_3q_block/qwen_edit_test/ps69_v1_s101.png`
  - **`DG-01` Photos (`data_reference/photos/`):** `77-02_37th_Ave_ps69_main_portal_stone_2026-01-28.jpg`, `77-02_37th_Ave_ps69_78th_corner_julio_rivera_2016.jpg`, `78th_37th_Ave_julio_rivera_corner_sign_2016.jpg`, `77-02_37th_Ave_ps69_east_78th_yard_2007-11-30.jpg`, `77-02_37th_Ave_ps69_78th_yard_gate_2026-01-28.jpg`
- **Exact Prompt:**
  ```text
  Full-bleed 1280x720 (16:9) 2.5D EarthBound / Mother 3 3/4 side-wall oblique pixel-art street plate of P.S. 69Q (77-02 37th Ave, Jackson Heights, Queens), matching po_1280x720.png and street_source.png 1:1 in craft, palette, lighting, and ground framing. Use ps69_v1_s101.png strictly for architectural massing and the DG-01 photos for real-world details. Render crisp ~3-4 px chunky art-pixel clusters with ~16 px warm sunlit terracotta-red brick courses, stepped #392E40 plum-charcoal outlines (zero pure #000000 architectural lines), warm upper-left golden-hour sunlight, and cool lavender-slate (#8B899E-#9E97AC) cast shadows. True 3/4 side-wall oblique geometry: flat horizontal front brick facade, full dark-slate flat roof deck with parapet and rooftop vents receding upward-right, and a clean 45-degree receding right brick side wall meeting the roof seamlessly. Feature the carved cream limestone entrance portal with crisp readable "PUBLIC SCHOOL 69" lintel, recessed dark double doors and limestone steps centered around x=380..574 (doorway height ~140-170 px), four tall arched limestone-framed windows above the portal, red-brick classroom wings with white multi-pane sash windows, low black wrought-iron yard fence, and at the right 78th St corner a silver street pole with brown "37 AV" / "HIST DISTRICT" blade above green "JULIO RIVERA" blade plus a small sunlit yellow newspaper box. Full-bleed edge-to-edge environment matching po_1280x720.png: lush chunky-pixel green oak foliage filling the upper-left and upper-right background, landscaped garden beds with low limestone curb, green bushes, and pink flowers along the front foundation and 45-degree right side wall, light warm-gray concrete sidewalk slabs with diagonal expansion joints (y=566..657), granite curb (y=658..671), and dark charcoal asphalt with dashed white lane markings at the bottom (y=672..720). Zero people, zero cars, zero soft diffusion gradients or painterly smudge.
  ```

### 2. Regeneration Prompt — `robert_morris_1280x720.png` (`79-02`–`79-28 37th Ave` · Robert Morris Apartments, Screen 2)

- **Reference Inputs:**
  - **Style, Palette & Ground Anchor (`1:1`):** `proofs/slice1/earthbound_3q_block/po_1280x720.png` + `proofs/slice1/mother3_oblique_style_slice/street_source.png`
  - **Layout/Massing Guide Only (do NOT copy smudged diffusion texture):** `proofs/slice1/earthbound_3q_block/qwen_edit_test/robert_morris_v1_s303.png`
  - **`DG-01` Photos (`data_reference/photos/`):** `79-02_79-28_37th_Ave_robert_morris_storefront_bay_2015-12-30.jpg`, `79-02_79-28_37th_Ave_robert_morris_arch_doorway_2006-04-15.jpg`, `78-02_79-02_37th_Ave_po_to_robert_morris_2011-07-10.jpg`
- **Exact Prompt:**
  ```text
  Full-bleed 1280x720 (16:9) 2.5D EarthBound / Mother 3 3/4 side-wall oblique pixel-art street plate of 79-02 Robert Morris Apartments (79-02 to 79-28 37th Ave, Jackson Heights, Queens), matching po_1280x720.png and street_source.png 1:1 in craft, palette, lighting, and ground framing. Use robert_morris_v1_s303.png strictly for architectural massing and the DG-01 photos for real-world details. Render crisp ~3-4 px chunky art-pixel clusters with ~16 px warm golden-hour red-brown tapestry brick courses, stepped #392E40 plum-charcoal outlines (zero pure #000000 architectural lines), warm upper-left golden-hour sunlight, and cool lavender-slate (#8B899E-#9E97AC) cast shadows. True 3/4 side-wall oblique geometry: flat horizontal front facade, limestone cornice, full dark-slate flat roof receding upward-right with parapet and subtle rooftop vents, and a clean 45-degree receding right brick side wall meeting the roof seamlessly. Feature two upper residential stories with white multi-pane sash windows and a vertical soldier-course brick frieze above a centered pointed Tudor-arched limestone apartment entry ("79-02", aligned around local x=588..694, doorway height ~140-170 px) with double wood doors and leaded stained-glass transom, flanked by symmetrical ground-floor Tudor recessed storefront bays with warm brick bases, leaded glass transoms, muted forest-green awning on the left, and deep-burgundy awning on the right (clean fictional signage or blank trim, zero garbled phone numbers). Full-bleed edge-to-edge environment matching po_1280x720.png: lush chunky-pixel green street-tree foliage framing the upper-left and upper-right corners (no bare empty sky gaps), landscaped garden beds with low limestone curb, green shrubs, and pink flowers along the 45-degree right side wall and building base edges, light warm-gray concrete sidewalk slabs with diagonal expansion joints (y=566..657), granite curb (y=658..671), and dark charcoal asphalt with dashed white lane markings at the bottom (y=672..720). Zero people, zero cars, zero soft diffusion gradients or painterly smudge.
  ```

### 3. Post-Generation Seam & QA Commands (Before Touching `game/`)

1. Run `DJ-033` 2-pass neighbor-edge seam bridging across `x = 1280` (`78th St`) and `x = 2560` (`79th St`).
2. Rebuild `eb_material_parity_4x.png`, `eb_seams_1x.png`, and `eb_street_jusselia_scale_check.png` and inspect at `1×` + `4×`.
3. Run `/opt/homebrew/bin/python3 scripts/art_lint.py` and `/opt/homebrew/bin/python3 -m unittest discover -s tests -v`.

---

## Historical Director review

Promoted `game/` Slice 1 (`DJ-032` **Track A: True *EarthBound* 3/4 Side-Wall Oblique**, with alternate **Track B: True `2:1` Isometric Corner** frozen as Critical Decision Point in [`docs/TRACK_B_ISOMETRIC_CHECKPOINT.md`](docs/TRACK_B_ISOMETRIC_CHECKPOINT.md) + [`archive/track-b-isometric-checkpoint-2026-12-06.zip`](archive/track-b-isometric-checkpoint-2026-12-06.zip)) runs at `1280 × 720` HD 3/4 side-wall oblique (`canvas_items`, Linear environments) across `3,840 × 720` `37th Ave` (`77-02` P.S. 69Q -> `78-02` US Post Office anchored to [`street_source.png`](proofs/slice1/mother3_oblique_style_slice/street_source.png) -> `79-02` Robert Morris) + `1,280 × 720` enterable `78-02` Lobby with the 1940 Mangravite mural, paired with Mother 3 `32/28 × 53` Jusselia rendered crisp at `2×` `TEXTURE_FILTER_NEAREST` (`64 × 106` px = `14.7%` height; Option A `V1` Black-Yoke Lavender Nuptse + Drenched Gray Beats Solo 4, glasses off, no backpack [default] & `V3` Chili Red dress w/ `#10 Sheer Lavender` glasses). Launch [`game/Play_Lina Siete.command`](game/Play_Lina Siete.command) (or frozen Track B [`proofs/slice1/iso_corner_walk/Play.command`](proofs/slice1/iso_corner_walk/Play.command); WASD/Arrows walk, Shift dash, E/Enter/Space interact/enter door, `Tab`/`F2` toggle `V1`↔`V3`). Slice approvals remain `0 of 8` pending Josh's live playtest and `DG-02` sign-off; Pre-Slice 2 legal research is archived in [`data_reference/research/legal/DG-06_pre_slice2_legal_brief.md`](data_reference/research/legal/DG-06_pre_slice2_legal_brief.md) (`DG-03` clinic reviewer remains `PENDING`).

## Historical review — December 4 standing studies

The eight standing Jusselia mockups are ready. Josh can choose any combination for a short-step walk comparison. The builder and independent reviewer recommend trying 02 Mother 3 and 04 Painterly chibi with the same inputs. [Playing-size comparison](proofs/slice1/jusselia_style_study/review_playing_size.png) · [Individual full-street views and 4× details](proofs/slice1/jusselia_style_study/README.md)

## Josh’s question for Antigravity

> What would we have to change to make Jusselia’s walk feel more like EarthBound’s? I want a compact silhouette in motion, small foot swings, and a quick, simple repeating rhythm. I still love how she looks in the painterly red dress.

**Start with the horizontal walk.** The current version uses eight drawings, a roughly 124-world-pixel cycle, and a 100 ms settle. Its long leg reach, visible arm swing, and passing poses give each step a lot of attention. The planted-shoe stop in `c9d7ed9` is the baseline to compare. [Current stop comparison](proofs/slice1/side_walk_stop/comparison.mp4) · [Nintendo’s EarthBound footage](https://www.youtube.com/watch?v=KXQqhRETBeE)

**Josh’s latest concern.** He suspects Jusselia’s on-screen size and body proportions are the main reasons the walk feels different from EarthBound. He is questioning whether the current full-body shape fits that movement style. This is an open visual question.

**Question for AG.** How much comes from her size relative to the street, and how much comes from the shape of the figure? Compare three standing silhouettes on the same Post Office sidewalk at the same camera and foot position. A is the current Jusselia. B is the same drawing scaled down uniformly. C is the same displayed height as B, with shorter legs and a larger head relative to the body. Keep her painterly curls, glasses and red sunflower dress recognizable. Judge each at playing size against the doorway and mailbox. The older proportion studies also changed rendering and street density, so they can supply references. [Earlier red-dress study](proofs/slice1/red_dress_pixel_study/README.md)

Once Josh has seen the silhouettes, the four-pose, short-step cycle is a separate timing experiment. The earlier suggestion was 80–95 world pixels per two steps at 140 world pixels per second. Production proportions and art direction remain Josh’s decision.

## Continue from the December 4 side-walk stop study

Slice 1 remains open with 0 of 8 gates approved. Josh asked to keep improving Jusselia’s walk. The latest pass carries the planted shoe position into the side idle in the isolated street proof. DJ-019 records the update. Josh’s gameplay-first review order is in DJ-015.

- Watch [the fixed-camera stop comparison](proofs/slice1/side_walk_stop/comparison.mp4) and read [the stop study](proofs/slice1/side_walk_stop/README.md). Both halves use identical inputs at 140 world pixels per second. The earlier centered idle plays first.
- Launch [Play.command](proofs/slice1/playable_street/Play.command). Reopen any window left running from a prior pass to load the new code. WASD/arrows move, E interacts, N cycles three side-walk versions, T switches broader animation drafts, Z compares framing, V changes pace, C switches follow/fixed tracking, and R resets position.
- The [earlier cadence comparison](proofs/slice1/side_walk_refinement/README.md) covers pose timing and the first settle pass. The original painterly V3 and V1 masters and their recipes are in [the painterly art direction](docs/PAINTERLY_ART_DIRECTION.md). The street Josh liked is [the 78th Street still](proofs/slice1/78th_street_study/post_office_1x.png).
- Start the next play review with quick taps, sustained stops and reversals at playing size. The registered shoe landmark moved less than 0.01 world pixels at the idle switch in 48 sampled release cases. The arms and dress still change at the switch, and a stop can leave a wider or visibly leaning stance. Keyboard feel, preferred camera and DG-02 await review. Other directional drafts and lobby art remain provisional.

Josh authorized preserving the existing dirty checkout and committing scoped work. Check the inventory and stage only your changes. The isolated playtest uses its own Godot project under proofs/. Acquire the atomic writer lock before editing. Art direction and slice approvals remain with Josh.

---

## 1. Authoritative Paths
- **Single Writable Root:** `"/Users/computer/Desktop/Lina Siete Studio"`
- **Strictly Read-Only Archives (ZERO writes, ZERO git writes):**
  1. `"/Users/computer/Desktop/Game inspiration/Jackson_Heights_3D_Studio"`
  2. `"/Users/computer/Desktop/Game inspiration/Neighborhood Prototype (nbp)"`
  3. `"/Users/computer/Desktop/Lina Siete AI Studio "` *(note single trailing space)*
  4. `"/Users/computer/Documents/Codex/2026-12-02/jackson-heights-3d-studio/outputs/Lina Siete Studio"`

## 2. Mandatory Startup Reading Order
1. `HANDOFF_ANY_LLM.md` (this document)
2. `AGENTS.md`
3. `STATUS_BOARD.md`
4. `studio_data/deferred_gates.json`
5. `studio_data/relay_handoff.json`
6. `state/studio-state.json`
7. `docs/GAME_BIBLE.md`
8. `docs/WHAT_FINISHED_MEANS.md`

Then read `docs/DECISION_JOURNAL.md` through DJ-019 and the current proof README above.

## 3. Single-Writer Lock Protocol
- Before modifying ANY project file, check `state/active_writer.lock` and `git status --short`.
- Acquire `state/active_writer.lock` atomically (`O_CREAT | O_EXCL`), recording `writer_id`, `pid`, `timestamp`, and active slice/phase.
- If a lock exists from an active writer, **STOP**. Only clean a stale lock after verifying zero matching writer PIDs exist.
- Release `state/active_writer.lock` cleanly at handoff or completion.

## 4. Non-Negotiable Red Lines
- **Zero paid APIs**, zero billing enabled, zero heavy local AI model weights. Exception: remote Colab compute on the Director's prepaid credits is allowed and encouraged for environment art and GPU batches; see `AGENTS.md` Section 6.
- **Zero premature plugins:** install slice tools (`godot-ai`, Phantom Camera 2D, Universal LPC, OpenPixel Mode 3, Sprite-stacking, Animation Principles) **only when their approved slice starts**.
- **One slice at a time:** `state/studio-state.json` (`gates`) is authoritative. Only Josh approves slice gates.
- **Preserve legacy baseline:** Never alter `docs/2.5D-plan.pdf`, `studio/app.js` (unless authorized), `proofs/restored-runtime/`, or `archive/main-runtime-f52608e.zip`.

## 5. Refreshing the Read-Only Drive Mirror & Closing a Session
1. Run `python3 -m unittest discover -s tests -v`.
2. Update `studio_data/relay_handoff.json` (`last_agent`, `role`, `status`, `timestamp`, `files_touched`, `exact_next_step`, `open_blockers`) and `STATUS_BOARD.md`.
3. Run `python3 scripts/export_readable_audit_mirror.py` to refresh `studio_data/readable_code_mirror/`.
4. Release `state/active_writer.lock`.
5. For an independent Mentor sanity check, read `docs/OG_MENTOR_CHARTER.md` or use `/mentor` / `Mentor check` / `OG Mentor`.
