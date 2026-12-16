# EXP-01: Path A — Modern Hi-Bit Diorama World (*Eastward* / *Bloomtown* Aesthetic)

- **Status:** Shelved during Slice 1 Art Direction Lock (2026-12-10) for post-launch exploration & final retrospective report.
- **Preserved Concept Assets:**
  - `assets/ps69_hibit_2720x1530.jpg` — Full 5-story `77-02 37th Ave` P.S. 69Q H-footprint + 78th St open schoolyard & basketball court in golden-hour Hi-Bit pixel art.
  - `assets/robert_morris_hibit_2720x1530.jpg` — Full 5-story `79-02–79-28 37th Ave` Robert Morris Apartments with fire escapes, Tudor entry arch, and neighborhood storefronts.

## What We Loved About Path A
- Captures the full architectural grandeur of Jackson Heights—5-story tapestry brickwork, fire escapes, roof parapets, schoolyard courts, and golden-hour Queens skies in a single playable frame.
- Plays naturally to the strengths of modern AI image generation for sweeping, atmospheric NYC streetscapes.

## Why It Was Shelved for V1 Production
- **Scale & Mixel Clash with Locked V1 Assets:** Putting pulled-back 5-story Hi-Bit plates beside the close-up 16-bit `78-02 US Post Office` (`street_source.png`) and `106 px` chunky *Mother 3* Jusselia sprite caused a severe doorway/story scale mismatch and mixel grain clash.
- **Shipping Momentum:** Going all-in on Path A for V1 would require redesigning Jusselia (slimmer `~64–72 px` *Eastward*-style sprite + full animation set), re-rendering the `78-02 Post Office` at a pulled-back camera distance, and maintaining much higher detail density across all 8 slices and every NPC.

## How to Revisit After V1 Ships
1. Re-generate `78-02 US Post Office` at the exact same pulled-back Hi-Bit camera distance and sky/brick lighting as `ps69_hibit_2720x1530.jpg` and `robert_morris_hibit_2720x1530.jpg` (with **zero** baked-in pedestrians or vehicles).
2. Build a scale-matched `~64–72 px` *Eastward*-style Jusselia walk atlas using true-pixel recovery (no `LANCZOS` downscaling) paired with high-detail dialogue portraits.
3. Reuse the existing Godot 4.7.2 data-driven runtime (`slice1_m3_world.gd`, `slice1_world.json`), Digital Twin GIS pipeline (`data_reference/digital_twin/`), and Y-Sort prop architecture unchanged.

## Note on Path B Reuse
Even while Path A gameplay is shelved, the high-resolution Hi-Bit plates in `assets/` can be reused immediately as **full-building establishing postcards / block-entry title cards** if V1 ships with Path B (16-Bit Gameplay + Hi-Bit Establishing Postcards).
