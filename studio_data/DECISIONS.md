# Lina Siete Studio — Active Decisions Index

Current runtime observations and review priorities are in `docs/AUDIT_STATUS.md`. The entries below preserve dated decisions, including historical default wardrobes and runtime dimensions.

**Canonical Ledger:** [`docs/DECISION_JOURNAL.md`](../docs/DECISION_JOURNAL.md)  
**Visual Ethos Bible:** [`docs/VISUAL_STYLE_ETHOS.md`](../docs/VISUAL_STYLE_ETHOS.md)  
**Master Visual Target:** [`data_reference/style_targets/street_ethos_target.png`](../data_reference/style_targets/street_ethos_target.png) (`384 × 216` px RGB, SHA-256 `de6d337e300b41c03df2131a45cb610a4f6d2bb5c1fff34f01942ffa0dd2e768`)  
**Formal Slice Approvals:** `0 of 8` approved in [`state/studio-state.json`](../state/studio-state.json) (Director Josh owns all slice approvals)

---

## Latest Decision — `DJ-033` (`2026-12-07`): Post-Codex Art Playbook (Zero SDXL Pixel Buildings, 2-Pass Seam Workflow & Colab Style-LoRA) + Scoped Godot 4.7 Skills Install (`DG-04`)

- **Post-Codex Zero-Paid-API Art Pipeline:** Permanently bans raw/base `SDXL` for Track A pixel-art buildings (in addition to characters), locks **Nano Banana (`gemini-3.1-flash-image`)** + **`rcdexta/pixelchennai`'s 2-pass neighbor-edge seam workflow** as the primary landmark plate pipeline, and authorizes training an open-model **Colab Style-LoRA** (e.g., `Qwen-Image-Edit`) remotely once `4–6+` Nano Banana plates are approved (always gated by `eb_material_parity_4x.png` + `art_lint.py`).
- **Scoped `awesome-gamedev-agent-skills` Install (`DG-04`):** Installed & locally verified `29` Godot 4.7.2 + 2D RPG/Asset/UI/Audio/Dialogue/Docs skills (Apache-2.0, commit `523eb36`) into `.agents/skills/` (`skills-lock.json`); `godot-ai`, `Phantom Camera 2D`, `Universal LPC`, `OpenPixel Mode 3`, `Sprite-stacking`, and `Animation Principles` remain **uninstalled** until their approved slices open. Formal slice approvals remain **`0 of 8`**.

---

## Prior Decision — `DJ-032` (`2026-12-06`): Track A Locked (*EarthBound* 3/4 Side-Wall Oblique `1280 × 720` + `2×` Sprites) & Frozen Track B (`2:1` Isometric Checkpoint)

- **Projection Decision (`Track A` vs. `Track B`):** After inspecting [`three_angles_v1_comparison.png`](../proofs/slice1/projection_and_history_review/three_angles_v1_comparison.png), Director Josh locked **Number 1 (True *EarthBound* 3/4 Side-Wall Oblique)** as **Track A** for live `game/` (`1280 × 720`, `canvas_items`, Linear environments + `2×` nearest-neighbor Option A `V1`/`V3` Mother 3 sprites; `60.00 FPS` / `16.880 ms` p95 on Apple M4, `0.000 px` return drift).
- **Critical Decision Point Frozen (`Track B`):** Preserved our playable **2:1 Isometric Corner** sandbox ([`proofs/slice1/iso_corner_walk/Play.command`](../proofs/slice1/iso_corner_walk/Play.command)) in [`docs/TRACK_B_ISOMETRIC_CHECKPOINT.md`](../docs/TRACK_B_ISOMETRIC_CHECKPOINT.md), zipped cleanly to [`archive/track-b-isometric-checkpoint-2026-12-06.zip`](../archive/track-b-isometric-checkpoint-2026-12-06.zip), and SHA-256 indexed in [`studio_data/track_b_isometric_manifest.json`](track_b_isometric_manifest.json) so Josh can split off a separate Isometric game track anytime.
- **Colab + `game/` Track A Expansion:** Generated P.S. 69Q and Robert Morris 3/4 side-wall oblique plates on Colab `Tesla T4` (`254.2s`, session terminated), stitched with Josh's Number 1 `78-02` Post Office (`street_source.png`) into `street_block_eb_3840x720.png` + `fg_mailbox.png`, promoted into [`game/`](../game/Play_Lina Siete.command), and verified across all 3 facades & `78-02` lobby. Formal slice approvals remain **`0 of 8`** (`DG-03` remains **`PENDING`**).

---

## Prior Decision — `DJ-031` (`2026-12-06`): Path 2 (`1280 × 720` Wide Oblique + `2×` Sprites) Promotion, Option A `V1`/`V3` Toggle & Colab-Grounded 3-Building Block

- **World & Runtime (`game/`):** Restores Director Josh's Path 2 (`DJ-029`) wide oblique framing in live `game/` (`1280 × 720`, `canvas_items`, `TEXTURE_FILTER_LINEAR` stages; `60.00 FPS` / `16.949 ms` p95 on Apple M4, `0.000 px` return drift), covering a continuous `3,840 × 720` `37th Ave` block (`77-02` P.S. 69Q → `78-02` US Post Office → `79-02` Robert Morris) plus `1,280 × 720` grounded `78-02` Post Office lobby and 1940 Mangravite mural (`DJ-028` ethos + `I1-C`), rendered via Colab `Tesla T4` batch (`213.8s`) + local hand-polish and Y-Sort foreground cutouts. Supersedes the zoomed-in `DJ-030` `384 × 216` promotion.
- **Characters & Wardrobe (`DJ-003`):** Locked Mother 3 `32/28 × 53` Jusselia (`PixelActorNode` `TEXTURE_FILTER_NEAREST` at **`2×` = `64 × 106` px**, `14.7%` frame height, `1.36×` doorway clearance): **Option A `V1`** (Classic Black-Yoke Lavender Nuptse & Drenched Gray Beats Solo 4, glasses off, no backpack, plumb-aligned joggers & trail boots; default) + **`V3`** (`#2 Chili Red` sunflower dress w/ `#10 Sheer Lavender` glasses), switchable live via `Tab`/`F2` in both [`proofs/slice1/path2_hd_oblique_walk/Play.command`](../proofs/slice1/path2_hd_oblique_walk/Play.command) and [`game/Play_Lina Siete.command`](../game/Play_Lina Siete.command) with `GameState` persistence.
- **Mechanical Craft Gates & `DG-06`:** Governed by `studio_data/world_metrics.json`, `studio_data/master_palette.json`, `scripts/pixel_kit.py`, and `scripts/art_lint.py` (hero binary-alpha/scale, anti-primitive AST ban, mandatory Jusselia-in-scene previews, and 360° hero-building photos). Pre-Slice 2 `DG-06` brief complete; `DG-03` stays **`PENDING`** and formal slice approvals stay **`0 of 8`**.

---

## Prior Decision — `DJ-030` (`2026-12-06`, Superseded by `DJ-031`): Promoted `384 × 216` Zero-Mixel Slice 1 Runtime (`3×` = `1,152 × 648`), `V1`/`V3` Toggle & Mechanical Craft Linters

---

## Prior Decision — `DJ-029` (`2026-12-06`, Superseded by `DJ-030`): Path 2 Mixed-Resolution Draft (`1280 × 720` HD + `2×` Sprites)

- **World / Environments:** Full crisp **HD `1280 × 720` (16:9)** elevated **2.5D Oblique** environments anchored to Panel `#19` + `DJ-021` right-garden ADA ramp (`proofs/slice1/mother3_ab_background_test/version_b_street_source.png`), preserving sharp `"78 St"` signage, Post Office lettering, mailbox decals, roofs, and wide exploration zoom under `DJ-028`'s golden-hour ethos and `I1-C` interior layout scope.
- **Characters:** Locked **Mother 3 `32 × 53` pixel sprites** (`proofs/slice1/native_walk_test_mother3/walk_atlas.png`) rendered with `TEXTURE_FILTER_NEAREST` at exact **`2×` (`64 × 106` px on `1280 × 720`, `14.7%` height, `1.36×` doorway clearance)** with zero character blur.
- **Supersession:** Supersedes the strict `1:1` background-to-character zero-mixel grid lock (`DJ-002` / `DJ-027` / `DJ-028`) and retires the zoomed-in `384 × 216` doorway crop (`street.png`), while keeping `DJ-028` palette/linework/shadow rules and `0 of 8` formal slice approvals open pending live Godot walk review.

---

## Prior Decision — `DJ-028` (`2026-12-06`): Decision `I1-C` & Master Visual Style Ethos

1. **Decision `I1-C` — Interior Floor-Plan Fidelity Scope:**
   - **Real-world floor-plan match REQUIRED ONLY for:** Named Hero Locations (`78-02` US Post Office lobby, `Apt 4B` at `32-66 80th St`), Public Buildings (`P.S. 69Q`, CUNY Law Clinic, libraries, courts), and Chain Stores (`Starbucks`, `CVS`).
   - **Flexible, readable 2.5D RPG interiors for:** Independent local shops, neighborhood cafés, general residential rooms, and fictional case interiors (including any fictional Notario storefront — kept strictly distinct from real businesses — and Slice 6's cellar).
2. **Master Visual Style Ethos (`docs/VISUAL_STYLE_ETHOS.md`):**
   - Locks `street_ethos_target.png` (`street.png`) as the permanent rendering ethos for **all exterior streets and all indoor scenes**:
     - **Perspective & Framing:** Elevated 2.5D oblique front-elevation (straight-on back walls + tilted walkable ground/floor planes revealing depth, furniture tops, steps, and cast shadows).
     - **Tinted Architectural Linework:** `1 px–2 px` deep warm plum / espresso-brown outlines (`#3B2D38`–`#4A373B` / `#392E40`) for primary structures and softer warm terracotta/tan strokes for brick mortar and floor joints — zero pure `#000000` architectural outlines or blur.
     - **Golden-Hour Warmth + Cool Lavender-Slate Shadows:** Warm sunlit terracotta, sandstone, and buff-cream highlights paired with muted lavender-slate / dusty periwinkle cast shadows (`#8B899E`–`#9E97AC` / `#8C8091` + `#B3A0A0`) and muted civic blues/greens — zero harsh neon or muddy grey.
     - **Clean, Low-Noise Pixel Craft & Strict Zero-Mixel Grid:** Crisp 2–3 tone cel pixel planes, simplified diagonal glass reflections, deliberate lived-in details (hairline cracks, storm grates, bilingual notices, brass PO boxes, scuffed warm terrazzo), and `100%` nearest-neighbor `1:1` integer grid parity across every wall, counter, prop, UI badge, and character sprite.
   - **Approval Status:** `DJ-027` closed `DJ-014` for the still visual direction on 2026-12-05; live Godot motion/block clip approval and Slice 1 gate approval remain OPEN (`0 of 8` slices approved).

---

## Core Standing Canon Locks

| ID | Summary |
| --- | --- |
| **`DJ-001`–`DJ-002`** | Godot `4.7.2` fixed-angle oblique 2.5D pixel-art RPG; *Mother 3* emotional soul; strict zero-mixel rendering (`default_texture_filter = 0`, integer scaling). |
| **`DJ-003`** | Jusselia Molina modular Paper-Doll wardrobe (`V1` crewneck + pack, `V3` red sunflower dress): Slice 1 preview toggle -> Slice 4 closet/Quick-Swap -> Slice 5 save persistence. |
| **`DJ-004`** | Spencer joins as full party member in Slice 5 and rides in Citi Bike front basket in Slice 7. |
| **`DJ-005` & `DG-01`** | Real Jackson Heights geography with fictional case actors/prices; Slice 1 locked to `77-02` P.S. 69Q -> `78-02` US Post Office (`1` usable door) -> `79-06`–`79-28` Robert Morris Apts (`13` curated photos closed `DG-01`); Q66 strictly on Northern Blvd. |
| **`DJ-006`** | Case #1 `$1,500` Notario Ring anchored by NY Jud. Law § 478 & NY GBL § 460-d (claim + service + lack of authority); Supervising Clinic Review stays **`PENDING`** (`DG-03`). |
| **`DJ-021`** | Slice 1 set post-2025 Post Office accessibility upgrade: ADA ramp in right-hand garden strip + automatic left entrance door. |
| **`DJ-022`** | Retired "cozy" / *Cozy Grove* watercolor framing (`DJ-013`) in favor of **Grounded Queens + EarthBound / Mother 3 Quirky Edge**. |
| **`DJ-027`** | Director Josh approved the warm-lit oblique `384 × 216` pixel street and closed `DJ-014` for still visual direction; 4-direction motion/block review ongoing. |

---

## Open Deferred Gates (`studio_data/deferred_gates.json`)

- **`DG-02`:** Measured on Apple M4 (`1280 × 720` Path 2 + `2×` Mother 3 sprites, `60.00 FPS`, `16.949 ms` p95, `0.000 px` return drift in `docs/WHAT_FINISHED_MEANS.md`); formal closure awaits Josh's live playtest & Slice 1 sign-off.
- **`DG-03`:** Case #1 supervising clinic reviewer name and review date remain `PENDING`.
- **`DG-04`:** Scoped `29` Godot 4.7.2/2D RPG skills (`awesome-gamedev-agent-skills`, Apache-2.0) installed & verified locally in `.agents/skills/` (`DJ-033`); third-party Godot plugins (`godot-ai`, `Phantom Camera 2D`, `Universal LPC`, `OpenPixel Mode 3`, `Sprite-stacking`, `Animation Principles`) remain uninstalled until their approved slice opens.
- **`DG-05`:** Off-device backup restore receipt and fresh-player timing before v1.0 release.
- **`DG-06`:** Pre-Slice 2 legal brief complete (`data_reference/research/legal/DG-06_pre_slice2_legal_brief.md`); Slices 7–8 transit/sprite-stacking and Post-v1.0 checks remain queued.
