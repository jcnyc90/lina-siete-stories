# What Finished Means — Milestones & Acceptance Criteria

> **Current art direction (`DJ-032` Track A True *EarthBound* 3/4 Side-Wall Oblique + Option A `V1`/`V3`, 2026-12-06).** Live `game/` Slice 1 runs at **`1280 × 720` HD True *EarthBound* 3/4 Side-Wall Oblique** (`3,840 × 720` `37th Ave` block + `1,280 × 720` `78-02` lobby) paired with our locked **Mother 3 `32/28 × 53` Jusselia** at **`2×` integer `TEXTURE_FILTER_NEAREST` (`64 × 106` px = `14.7%` height)** (**Option A `V1`** Lavender Nuptse + Drenched Gray Beats Solo 4, glasses off, no backpack [default] + **`V3`** Chili Red dress `Tab`/`F2` toggle; governed by `world_metrics.json`, `master_palette.json`, `pixel_kit.py`, `art_lint.py`). Alternate **Track B (`2:1` Isometric Corner)** is frozen at `docs/TRACK_B_ISOMETRIC_CHECKPOINT.md`.

**Project:** Lina Siete Stories (`Lina Siete Studio`)  
**Phase:** Slice 1 Playable in `game/` (`0 of 8` slices approved — awaiting Director sign-off)

## Who reviews what

Josh is the non-coder Game Director. He is not expected to read source code,
JSON, schemas, hashes, terminal output, test logs, or raw audit receipts.
Agents perform those technical checks and report the result in plain English.
Josh reviews the visible/playable result at normal size, evaluates creative
tradeoffs, and owns final visual and slice approval. Technical verification and
Director approval are separate gates.

---

## Target Technical Baseline (`DG-02` Measured on Apple M4 — Awaiting Director Sign-Off)

Measured in Godot `4.7.2-stable` (OpenGL Compatibility / Apple M4 Metal, 16 GB MacBook Air) across a 360-frame real-time scripted tour (excluding first 60 warmup ticks) walking P.S. 69Q → `78-02` Post Office → Lobby → Robert Morris (`game/Play_Lina Siete.command -- --bench-dg02`):
- **Viewport & sprite scaling (Track A EarthBound 3/4):** `1280 × 720` HD 3/4 side-wall oblique (`canvas_items`, `keep`, `default_texture_filter=1` Linear environments) paired with `PixelActorNode` `TEXTURE_FILTER_NEAREST` (`2×` = `64 × 106` px actors) and pixel-snapped transforms.
- **Measured real-time performance (Apple M4):** **`60.00` mean FPS** (locked 60 Hz VSync), **`16.667 ms`** mean frame time, **`16.880 ms`** p95 frame time.
- **Doorway return precision:** **`0.000 px`** drift returning from `78-02` Post Office Lobby to `37th Ave`.
- **Gate status:** Measured and verified; formal `DG-02` closure and Slice 1 approval remain with Director Josh.

---

## Milestone 1 — First Playable Block (Slice 1 Gate)

**Scope:** `78-02 37th Ave` US Post Office front door + real south blockfront + 2 verified neighboring façades from dated street photos & mapped entrances; ~3-minute walk; 1 usable doorway; Jusselia Molina modular wardrobe in the approved native-pixel style (`V1` crewneck+backpack & `V3` red sunflower dress dev preview toggle).

**Observable Acceptance Tests:**
1. Walk in all four directions on the sidewalk; building footprints, hedges, and street boundaries block Jusselia cleanly with steady, pixel-aligned movement.
2. Enter the `78-02` Post Office front door and exit back to the exact sidewalk coordinates without camera pop or position drift.
3. Roofs, fronts, and side walls read cohesively at the fixed oblique angle with consistent native-pixel density, warm light and cool shadows; curly hair silhouette, glasses, and outfit read clearly at gameplay scale.
4. Any geographic compression is explicitly documented and flagged for Director Josh; dated street photos verify the 3 south-blockfront façades (`DG-01`).
5. Director approves a real Godot motion capture (actual display size) in `state/studio-state.json`.

---

## Milestone 2 — First Complete Case (Slices 1–6 Gate)

**Scope:** Full playable arc of Case #1 (*The $1,500 Notario Ring*) from neighborhood investigation to clinic resolution and cellar closure.

**Observable Acceptance Tests:**
1. **Slice 2 (Investigate / Open Corkboard):** Discover the scammer's written demand and lack-of-authorization evidence in any order; unknown IDs and repeat pickups stay idempotent; player must connect **claim + legal service + lack of authority** using **NY Judiciary Law § 478** and **NY General Business Law § 460-d** (price alone fails); neighbor stops **before** purchasing or mailing the `$1,500` payment; supervising clinic reviewer name & date recorded (`DG-03`).
2. **Slice 3 (Battle / Rolling Resolve):** Visible encounter initiates rolling Resolve digits with `Pushback`, `Cite Law`, `Queens Power`, and `Bag`; damage, active rolling recovery, loss/retry, and return to exact street coordinates all pass.
3. **Slice 4 (Backpack, Shops & Wardrobe):** Earn caretaking cash; buy at a fictionalized neighborhood shop with sufficient and insufficient funds; heal up to max at bench/café; switch `V1`/`V3` via production closet & Quick-Swap with outfit-reactive banter and non-pay-to-win perks.
4. **Slice 5 (Spencer & Save Spots Only):** Spencer follows single-file around corners and through doors with Boney-style comic relief and battle participation; save strictly at classic in-world Save Spots; close and relaunch Godot verifying full restoration of party order, position, clues, items, cash, Resolve, and equipped wardrobe.
5. **Slice 6 (Case Boss / Cellar):** Enter the cellar twice with superintendent's key (**room access only**); recover evidence once and produce a **redacted ledger extract** released to the supervising clinic; survive the harder encounter and observe concrete street outcome + changed neighbor dialogue.

---

## Milestone 3 — First Release v1.0: Episode 1 in Jackson Heights Core (Slices 7–8 Gate)

**Scope (Rescoped v1.0):** Complete, polished Episode 1 set in the **connected Jackson Heights core** rather than the full 3-neighborhood world map.

**Observable Acceptance Tests:**
1. **Slice 7 (Connect Jackson Heights Core & Transit):** Walk seamlessly across connected Jackson Heights core blocks without overworld switching; ride Citi Bike with Spencer visible in the front basket (strictly locked indoors); observe/board Q66 strictly along **Northern Blvd**; `"world_layer"` tag present in map schema (default `"present_queens"`).
2. **Slice 8 (Audio, Polish, Credits & v1.0 RC):** Launch from title screen through full Episode 1 credits with working BGM/SFX volume sliders, Spencer's hops, expressive dialogue/battle flashes, complete attribution credits for every shipped art layer, map, dataset, sound, and music track, plus one additional small case proving structural repeatability.
3. **Runtime Estimate Disclaimer:** Target Episode 1 playtime of **`~60–90 minutes` is strictly an estimate** until verified by timed playthroughs with fresh uncoached players (`DG-05`).
4. **Independent Recovery Check:** Off-device restore verification receipt recorded before v1.0 ship (`DG-05`).

---

## Milestone 4 — Long-Term v2.0+ Full Game (Post-v1.0)

**Scope:** Wider Queens expansion beyond v1.0 Episode 1:
- Seamless map expansion to **East Elmhurst**, **Corona**, and **3–4 blocks south, southwest, and southeast of Roosevelt Avenue** (pre-verified GIS/OSM/photo survey before building).
- Jusselia's home hub (`32-66 80th St, Apt 4B`, using verified floorplan backlog item).
- Multi-case episodic progression across Queens.
- Optional **Underworld / Historical Time-Travel layer** activated via the reserved `"world_layer"` map tag.
