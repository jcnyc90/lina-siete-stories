Recovered historical record on 2026-12-11 from Git HEAD 039174fd0227bac5dfb908ba8c5215aa1dc024e4. The readable mirror contained identical bytes. The dated record follows intact. Current runtime observations, proof identity and review priorities are in docs/AUDIT_STATUS.md. Current operating and visual constraints are in docs/ARCHITECTURE_OWNERSHIP.md and docs/VISUAL_STYLE_ETHOS.md.

# Lina Siete Stories — Critical Decision Point (`Track B: True 2:1 Isometric Corner`)

**Decision Date:** `2026-12-06` (`DJ-032`)  
**Decision Status:** Frozen Alternate Fork Checkpoint (`Track B`)  
**Active Mainline Track (`Track A`):** True *EarthBound* 3/4 Side-Wall Oblique (`1280 × 720` HD world + `2×` nearest-neighbor Option A `V1`/`V3` Mother 3 sprites)  
**Slice Approvals:** `0 of 8` in [`state/studio-state.json`](../state/studio-state.json) *(Director Josh owns all gate approvals)*

---

## 1. Purpose of This Checkpoint

On December 6, 2026 (`DJ-032`), Director Josh compared all three `1280 × 720` projection mockups side-by-side in [`three_angles_v1_comparison.png`](../proofs/slice1/projection_and_history_review/three_angles_v1_comparison.png) and locked **Number 1 (True *EarthBound* 3/4 Side-Wall Oblique)** as the main production direction (**Track A**).

At the same time, Josh directed that our playable **2:1 Isometric Corner** prototype (**Track B**) be **frozen as an immutable Critical Decision Point** so he can fork off later and build an independent game or alternate branch from this exact Isometric foundation without rebuilding anything from scratch.

---

## 2. How to Launch & Play Track B Today

- **Finder / macOS Double-Click:** [`proofs/slice1/iso_corner_walk/Play.command`](../proofs/slice1/iso_corner_walk/Play.command)
- **Terminal Launch:**
  ```sh
  godot --path "/Users/computer/Desktop/Lina Siete Studio/proofs/slice1/iso_corner_walk"
  ```
- **Immutable Zip Snapshot:** [`archive/track-b-isometric-checkpoint-2026-12-06.zip`](../archive/track-b-isometric-checkpoint-2026-12-06.zip)
- **SHA-256 Inventory Manifest:** [`studio_data/track_b_isometric_manifest.json`](../studio_data/track_b_isometric_manifest.json)

---

## 3. What Works Inside Track B (`proofs/slice1/iso_corner_walk/`)

- **Projection & Aesthetic:** `1280 × 720` `canvas_items` viewport, `2:1` diamond isometric intersection wrapping `78th St` seamlessly around `78-02 37th Ave` US Post Office (`scene_b_isometric.png` -> `iso_corner_1280x720.png`), `DJ-028` golden-hour palette, cleaned `"AUTO"` door plaque, and corrected `"79 ST"` east sign blade.
- **Locked Hero Sprites (`2×` `TEXTURE_FILTER_NEAREST`):** Option A `V1` (Lavender Nuptse + Drenched Gray Beats Solo 4, glasses off, no backpack; default) and `V3` (Chili Red sunflower dress + Sheer Lavender glasses), toggleable live via `Tab` / `F2`.
- **Isometric Movement & Controls (`walk.gd`):**
  - `WASD` / `Arrow Keys` with **2:1 isometric wall-sliding** (`ISO_NE` / `ISO_SW` / `ISO_NW` / `ISO_SE`)
  - `Left-Click` *Disco Elysium*–style destination marker + automatic cross-corner `CORNER_WAYPOINT` routing between `37th Ave` and `78th St`
  - `M` Key live control swap: **`ISO-8 + Click`** ↔ **`ISO-4 MarioRPG`** (diagonal grid axes)
  - `Shift` / `Z` / `X` dash and `E` / `Space` / `Enter` landmark inspection (`78-02` `"AUTO"` doorway steps, USPS mailbox, `37 Av / 78 St` lamppost, `78th St` street tree, `2025` ADA ramp, pigeon)
- **Live Y-Sort Depth Occlusion:** Transparent foreground layers (`fg_mailbox.png`, `fg_lamppost.png`, `fg_left_tree.png`) depth-sorted dynamically via `z_index = int(foot.y)` so Jusselia tucks cleanly behind poles, signs, mailboxes, and canopies.
- **Verification Captured Before Freeze:** Both `godot --headless --verify` and Apple M4 graphical `--verify` exited `0` (`PASS`), with 4 live captures (`live_iso_v1_37th.png`, `live_iso_v1_behind_lamp.png`, `live_iso_v1_78th_tree.png`, `live_iso_v3_steps.png`) and a 98-keyframe animated corner-walk preview ([`iso_walk_preview.gif`](../proofs/slice1/iso_corner_walk/iso_walk_preview.gif)).

---

## 4. Exact Re-Entry Roadmap If Forking Off Onto Track B

1. Extract `archive/track-b-isometric-checkpoint-2026-12-06.zip` into a dedicated clean repo/branch or copy `proofs/slice1/iso_corner_walk/` as the new `game/` runtime seed.
2. Author 4 diagonal walk sprite sheets (`NE`, `NW`, `SE`, `SW`) for Jusselia (`V1` + `V3`), Spencer, and Jackson Heights NPCs so feet align strictly along the `2:1` diamond curb axes instead of reusing cardinal sprites.
3. Paint / Colab-generate `2:1` isometric two-wall corner plates for `77-02` P.S. 69Q, `79-02` Robert Morris, and diorama cutaway interiors (`78-02` lobby, `Apt 4B`, CUNY Law Clinic).
4. Add roof/canopy transparency fade-out overlays along south-side corner blocks and extend `GameState` + `AudioManager` autoloads into the isometric runtime.
