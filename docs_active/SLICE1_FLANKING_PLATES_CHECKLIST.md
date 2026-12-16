# Slice 1 Flanking Plates Regeneration & Promotion Checklist (`77-02` P.S. 69Q & `79-02` Robert Morris)

## Scope 1 foundation priority — December 12, 2026

Physical geometry is stored in meters separately from the existing runtime pixel settings. The current candidate's horizontal ground bands, diagonal streets, cropped/compressed buildings and native Post Office proportions are historical artwork constraints, not verified geography or an approved future camera. Do not reproduce them as metric truth. The Post Office anchor governs pixel craft and lighting only. Street grade, curb geometry and real door dimensions require evidence; no source point may be moved silently for clearance.

The 106 px sprite times the diagnostic door/hero range [1.30, 1.65] gives [137.8, 174.9] px. This supersedes earlier 72–160 or approximate 135–175 claims as a readability diagnostic only. Never resize an actual doorway, opening, building or tree to force this ratio. Actor physical height and a common camera transform remain open for the separately scoped 79th Street & 37th Avenue study. Existing game/ art, candidate art and approvals remain unchanged; all art production, promotion and Work Order 3 rewriting remain paused pending fresh independent source/metric review.


Current status and candidate identity are recorded in `docs/AUDIT_STATUS.md`. Read that register before choosing work. `docs/ARCHITECTURE_OWNERSHIP.md` defines responsibilities and the change sequence. The current visual constraints are in `docs/VISUAL_STYLE_ETHOS.md` and `.agents/skills/visual-director-qa/SKILL.md`. Dated decision records preserve their historical wording. `docs_active/` copies of the ethos and checklist mirror their `docs/` counterparts. Josh's current instructions govern the authorized task.

The December 11 Work Order 2 candidate is awaiting review. The dated quota trigger below records the earlier regeneration workflow. Select the current candidate through `docs/AUDIT_STATUS.md`.

**Historical Target Trigger:** Post-quota reset on **`2026-12-10T20:59:27Z`** (`3:59:27 PM EST`, Dec 10, 2026) for Nano Banana (`gemini-3.1-flash-image`), or earlier via **Codex ImageGen**  
**Active Canon:** `DJ-022` (*Grounded Queens + EarthBound / Mother 3 Quirky Edge*), `DJ-028` (`I1-C`), `DJ-032` Track A (`1280 × 720` True *EarthBound* 3/4 Side-Wall Oblique + `2×` Mother 3 Sprites), `DJ-033` (Zero Raw/Base SDXL, 2-Pass Seam Workflow, Remote Colab Style-LoRA)  
**Gate Status:** `0 of 8` slices approved in `state/studio-state.json` (Director Josh owns all gate approvals; `DG-03` clinic review remains `PENDING`)

---

## 1. Builder Pre-Flight Lock & Hard Bans

- [ ] **Acquire writer lock:** Run `git status --short` and `python3 scripts/writer_lock.py status`, then acquire via `python3 scripts/writer_lock.py acquire --writer <your_agent_name>`.
- [ ] **Zero raw/base `SDXL` (`DJ-033`):** Do NOT use raw/base `SDXL` or painterly Img2Img for Track A pixel-art buildings.
- [ ] **Zero code-drawn final buildings or `.polygon()` calls:** Python/Pillow is restricted to grid snapping, palette alignment, seam stitching, foreground cutouts, and QA sheets (`scripts/art_lint.py` bans `.polygon()` everywhere with zero exceptions).
- [ ] **Zero paid APIs & zero heavy local weights:** Keep all generation on included Gemini Pro / Codex ImageGen (or approved remote Colab Style-LoRA after `4–6+` plates are approved). Leave the 4 historical archives strictly read-only.

---

## 2. `1:1` Chunky Pixel-Craft & Track A Geometry Anchor (Screen 1 = Master Ruler)

Anchor **Screen 0 (`77-02` P.S. 69Q)** and **Screen 2 (`79-02`–`79-28` Robert Morris)** strictly to:
- **Primary Style & Projection Plates:** `proofs/slice1/mother3_oblique_style_slice/street_source.png` (`1672 × 941`) and `proofs/slice1/earthbound_3q_block/po_1280x720.png` (`1280 × 720`).
- **Palette & Material Specs:** `data_reference/style_targets/street_ethos_target.png` (`384 × 216`), `studio_data/eb_materials.json`, `studio_data/master_palette.json`, and `studio_data/world_metrics.json`.

Every flanking plate **MUST** match `street_source.png` / `po_1280x720.png` on all 7 craft invariants:
1. **Chunky pixel cluster size:** Crisp `~3–4 px` art-pixel blocks at `1280 × 720` (no soft diffusion gradients or painterly smudge).
2. **Brick course rhythm:** `8 px` single brick courses (`16 px` 2-course running-bond repeat, `16 px` brick length) measured directly from `po_1280x720.png` (`street_source.png` at `1280 × 720`, warm sunlit terracotta front wall + shaded plum-terracotta receding side wall) and reconciled in `studio_data/eb_materials.json`.
3. **Stepped plum-charcoal outlines:** `3–4 px` stepped `#392E40` / `#352630`–`#4A373B` primary contours; **zero pure `#000000` architectural outlines**.
4. **True *EarthBound* 3/4 side-wall oblique geometry:** Flat horizontal front facade + roof deck or lower roof ledge receding upward-right + clean **`45°` receding right brick side wall**. Maintain the 106 px hero and 137.8–174.9 px diagnostic doorway range, never a physical measurement. Tall wings continue above the viewport. Show a complete roof when it fits that scale. For the held Work Order 2 candidate, the Post Office remains at native 1280 × 720 proportions. Future measured geometry cannot be derived from that image.
5. **Lighting & cast shadows:** Upper-left golden-hour sunlight paired with cool lavender-slate cast shadows (`#8B899E`–`#9E97AC` / `#8C8091`).
6. **Authentic sidewalk, curb & asphalt:** Match `street_source.png` / `po_1280x720.png`'s chunky concrete sidewalk slabs, granite curb, and dark asphalt (never a flat beige code-drawn band), for the held Work Order 2 art only, registered to Track A's legacy image bands (`body_ink_y = 566`, sidewalk `y = 566..657`, `expansion_joint_y = 576`, curb `y = 658..671`, asphalt `y = 672..720`), with **zero people and zero cars**.
7. **Doorway & collision compatibility:** Align entrances to `game/data/slice1_world.json` (`walk_bounds: [48, 566, 3744, 88]`; `ps69` notch `x = 380..574`, `po_door` `x = 1760..1918`, `robert_morris` `x = 3148..3254`, updating `slice1_world.json` explicitly only if doorway centers shift) with the diagnostic `1.30×–1.65×` ratio beside 106 px Jusselia reported separately from actual source doorway dimensions. Never resize source geometry to force the ratio; these legacy collision coordinates await a separate camera study.

---

## 3. Strict Role of Qwen Massing Guides & `DG-01` Photos

> **IMPORTANT:** `proofs/slice1/earthbound_3q_block/qwen_edit_test/ps69_v1_s101.png` (`1280 × 720`) and `proofs/slice1/earthbound_3q_block/qwen_edit_test/robert_morris_v1_s303.png` (`1280 × 720`) failed `4×` material parity (`qwen_material_parity_4x.png` shows smudged diffusion bricks and soft edges). Use them **strictly as architectural layout/massing guides** alongside `DG-01` photos — **NEVER promote smudged `4×` Qwen outputs directly into `game/`.**

### Screen 0 — `77-02 37th Ave` · P.S. 69Q
- **Layout/Massing Guide:** `proofs/slice1/earthbound_3q_block/qwen_edit_test/ps69_v1_s101.png`
- **`DG-01` Reference Photos (`data_reference/photos/`):**
  - `77-02_37th_Ave_ps69_main_portal_stone_2026-01-28.jpg`
  - `77-02_37th_Ave_ps69_78th_corner_julio_rivera_2016.jpg`
  - `78th_37th_Ave_julio_rivera_corner_sign_2016.jpg`
  - `77-02_37th_Ave_ps69_east_78th_yard_2007-11-30.jpg`
  - `77-02_37th_Ave_ps69_78th_yard_gate_2026-01-28.jpg`
  - `37th_Ave_78th_79th_corridor_po_ps69_2015-10-18.jpg`
- **Must-Match Landmarks:** Carved cream limestone entrance portal (`PUBLIC SCHOOL 69`), four tall arched limestone-framed windows above the doors, warm red-brick classroom wings with white multi-pane sash windows, low black wrought-iron yard fence, lush chunky-pixel oak trees/foliage, `78th St` corner pole (`37 AV` / `HIST DISTRICT` brown blade above green `JULIO RIVERA` blade), and sunlit yellow newspaper box.

### Screen 2 — `79-02`–`79-28 37th Ave` · Robert Morris Apartments
- **Layout/Massing Guide:** `proofs/slice1/earthbound_3q_block/qwen_edit_test/robert_morris_v1_s303.png`
- **`DG-01` Reference Photos (`data_reference/photos/`):**
  - `79-02_79-28_37th_Ave_robert_morris_storefront_bay_2015-12-30.jpg`
  - `79-02_79-28_37th_Ave_robert_morris_arch_doorway_2006-04-15.jpg`
  - `78-02_79-02_37th_Ave_po_to_robert_morris_2011-07-10.jpg`
- **Must-Match Landmarks:** 1929 red-brown tapestry brick with vertical soldier-course upper frieze, limestone cornice + flat dark slate roof + `45°` receding right brick side wall, multi-pane residential sash windows, centered pointed Tudor-arched apartment entry (`79-02`), and ground-floor Tudor recessed storefront bays with leaded glass transoms and muted forest-green / deep-burgundy awnings (zero garbled phone numbers; keep any fictional Notario storefront strictly distinct from real businesses).

---

## 4. Two-Pass Regeneration & Seam Stitching Workflow (`DJ-033`)

- [ ] **Pass 1 — Regenerate Primary `1280 × 720` Flanking Plates:**
  Run Nano Banana (`gemini-3.1-flash-image` after `2026-12-10T20:59:27Z`) or Codex ImageGen for `77-02` P.S. 69Q and `79-02` Robert Morris, supplying `street_source.png` / `po_1280x720.png` (`1:1` chunky style & sidewalk anchor) + the respective Qwen massing guide (`ps69_v1_s101.png` or `robert_morris_v1_s303.png`) + `DG-01` photos. Save raw plates under `proofs/slice1/earthbound_3q_block/`.
- [ ] **Pass 2 — `rcdexta/pixelchennai` Overlapping Neighbor-Edge Seam Workflow:**
  Generate/bridge both cross-street intersections by passing the finished left and right neighbor edge crops directly as image references so sidewalk slabs, curbs, asphalt, trees, and brick values match continuously:
  - **Seam #1 (`x = 1280`, `78th St` / Julio Rivera Corner):** Screen 0 (`77-02` P.S. 69Q) right edge ↔ Screen 1 (`78-02` Post Office) left edge.
  - **Seam #2 (`x = 2560`, `79th St`):** Screen 1 (`78-02` Post Office) right edge ↔ Screen 2 (`79-02` Robert Morris) left edge.
- [ ] **Deterministic Assembly Only:**
  Snap to integer grid, align palette tokens (`studio_data/eb_materials.json` / `master_palette.json`), clean any garbled chunky pixel signage, stitch into `proofs/slice1/earthbound_3q_block/street_block_eb_3840x720.png`, and keep Y-Sort `fg_mailbox.png` cleanly layered (`pos: [1427, 538]`, `base_y: 650`).

---

## 5. Mandatory Pre-Promotion QA, Visual Review & `game/` Checks (Gate BEFORE Touching `game/`)

> All QA sheets (`eb_material_parity_4x.png`, `eb_seams_1x.png`, `eb_street_jusselia_scale_check.png`) and Director visual review **MUST pass BEFORE modifying `game/`** — keeping `0` `.polygon()` calls, zero code-drawn final buildings, and zero raw/base `SDXL`.

- [ ] **Assembled-source integrity:** Sample the final assembled 3840 × 720 candidate and its full prop/actor comparison. Record source image names, source crop coordinates and hashes in the manifest. Include both the school portal-right wall and the apartment side below the windows. Preserve every crop at 4× nearest-neighbor.
- [ ] **`4×` Material Parity Proof:** Rebuild `proofs/slice1/earthbound_3q_block/eb_material_parity_4x.png` (+ `eb_material_parity_manifest.json`) showing `ps69_brick`, `po_brick`, `robert_morris_brick`, and `pixel_foliage` (plus sidewalk/curb & stepped `#392E40` outlines) side-by-side at `4×` nearest-neighbor zoom; confirm crisp `~3–4 px` pixel clusters matching `street_source.png` with zero smudge.
- [ ] **1× Seam Check:** Rebuild and inspect `proofs/slice1/earthbound_3q_block/eb_seams_1x.png` across `x = 1280` and `x = 2560`.
- [ ] **Jusselia Scale Ruler Preview:** Rebuild and inspect `proofs/slice1/earthbound_3q_block/eb_street_jusselia_scale_check.png` with `2×` nearest-neighbor Jusselia (`64 × 106` px) standing on all 3 screens.
- [ ] **Director Visual Review (Before `game/` Promotion):** Share playing-size + `4×` parity sheets with Director Josh in chat using clean inline Markdown decision cards below the images (`[SINGLE CHOICE — PICK 1 ONLY]` or `[MULTIPLE CHOICES ALLOWED]`, `★ Producer Suggestion`, and `✎ Write my own answer / decision`; never raw HTML blocks and never cover image previews with modal popups on mobile).
- [ ] **Promote & Run Full Verification Gate (Post-Director Visual Sign-Off):**
  1. Copy approved `3840 × 720` block to `game/assets/slice1_path2/street_block_3840x720.png` (update `game/data/slice1_world.json` only if doorway/prop coordinates changed).
  2. Run `python3 scripts/art_lint.py` → confirm `ART LINT PASSED`.
  3. Run `python3 -m unittest discover -s tests -v` → confirm all tests pass (includes `check_godot_project.py --strict` `0 errors, 0 warnings`).
  4. Run `godot --headless --path game -- --verify` and graphical Apple M4 `--verify` + `--bench-dg02` → confirm `0.000 px` lobby return drift and inspect fresh `live_eb_*.png` captures.
  5. Run `python3 scripts/export_readable_audit_mirror.py`, update `studio_data/relay_handoff.json`, and release `state/active_writer.lock`.
  6. Keep **`DG-03` Supervising Clinic Review** marked **`PENDING`** (until a real reviewer name and review date exist) and leave `state/studio-state.json` at **`0 of 8`** until Director Josh personally plays `game/Play_Lina Siete.command` and signs off Slice 1 + `DG-02`.

---

## 6. Post-Promotion Colab Style-LoRA Trigger (`DJ-033` Phase 2)

Once `77-02` P.S. 69Q and `79-02` Robert Morris are approved alongside `78-02` US Post Office (`3` approved Nano Banana plates) and `1–3` additional Jackson Heights landmark plates reach `4–6+` total approvals, open the **Colab `Qwen-Image-Edit` Style-LoRA** training pass remotely on Colab GPUs (weights stay on Colab VM, never downloaded locally).
