# Lina Siete Stories — Modular v2 Blueprint (1-Page)

**Goal:** Build a clean, crisp, real **16-bit SNES EarthBound-style RPG** starting with **one single Hero Block** (78-02 Post Office on 37th Ave) on a straight **16×16 px tile grid** — no 147-corner survey polygons, no giant 2,200-line single file, and zero fake pixel art.

Keep `earthbound.html` untouched as a working Jackson Heights reference sandbox until `v2` beats it visually and plays through Chapter 1 on iPhone Safari (`390×844`).

---

## 1. Exact Modular File Layout

| File | Responsibility |
| :--- | :--- |
| `v2.html` | Lightweight entry page (`image-rendering: pixelated`), canvas sizing, HUD shell, script loader (relative paths only). |
| `v2/engine.js` | Fixed-step 60 FPS loop, nearest-neighbor virtual framebuffer, 16×16 tile camera, clean AABB wall/door collision, depth sorting (Y-baseline only — no roof hacks), `localStorage` save/export/import. |
| `v2/world_hero_block.js` | Straight 16×16 tile map for **78-02 Post Office / 37th Ave (78th St–79th St)** + enterable **78-02 Post Office Lobby** interior + props & street signs. |
| `v2/sprites.js` | Loader & drawer for **3-row mirrored sheets** (`Down`, `Up`, `Side-Right` flipped in code for `Side-Left`), integer scaling only (`2×`/`3×`), `bottom - 2 px` foot baseline lock. |
| `v2/story_ch1.js` | Playable **Chapter 1** state machine (`storyFlags`), dialogue boxes, hotspot triggers, and objective line from `STORY_BIBLE.md`. |
| `v2/ui.js` | `390×844` iPhone-first single-row top HUD, thumb-friendly joystick + A/B buttons, compact MAP modal (save/backup buttons visible above the fold). |

---

## 2. Hero Block Tile Map (78-02 Post Office / 37th Ave)

- **Base grid:** **`16×16 px` logical tiles** (`320×240` or `256×224` crisp virtual view scaled cleanly to phone).
- **Exterior layout (78th St corner → mid-block toward 79th St):**
  - Straight horizontal curb & sidewalk slabs with expansion joints separating lighter concrete from darker asphalt road.
  - White zebra crosswalk stripes at **78th St** + matching **`37 AVE / 78 ST`** street sign.
  - **78-02 Post Office facade:** Distinct brick + limestone WPA front, stone entrance steps, arched/recessed double doors, visible **`U.S. POST OFFICE`** sign, doormat doorway trigger.
  - Neighboring storefronts: 2 striped awnings, recessed dark-glass display windows, crisp door cutouts.
  - **Grounded pixel props** (tiny `16×16` to `32×48`, ≤16 solid colors, `0%` edge fuzz, soft angled ground shadows pointing the same direction): blue USPS mailbox, cast-iron streetlamp, sidewalk tree in tree pit, red hydrant, wooden bench.
- **Interior Lobby (`post_office_lobby`):**
  - Distinct warm terrazzo/tile floor (no plain checkerboard box).
  - **1940 New Deal mural wall**, row of brass P.O. boxes, **Postal Clerk** behind a real counter, welcome-mat exit back to 37th Ave.

---

## 3. Locked Character Sprite Pipeline

Follow `assets/SPRITE_SPEC.md` strictly (auto-reject anything off-spec):
- **Jusselia:** `assets/jusselia_16bit_3x3.png` — **`96×144 px`** (`32×48` cell × 3 cols × 3 rows), **≤16 solid colors**, `0%` semi-transparent edge pixels, `1 px` `#181216` ink outline, crossbody bag & strap anchored on **every** visible frame.
- **Spencer:** `assets/spencer_16bit_3x3.png` — **`84×72 px`** (`28×24` cell × 3 cols × 3 rows), **≤12 solid colors**, `0%` edge fuzz, **`16–18 px` height locked across all 3 views** (no morphing between front and side).

---

## 4. Playable Chapter 1 Steps (`STORY_BIBLE.md`)

1. **`c1_mailbox`:** Inspect the blue USPS mailbox outside 78-02 Post Office (discovers misrouted tenant notice bundle).
2. **`c1_clerk`:** Enter the 78-02 Lobby and ask the Postal Clerk about the misrouted stamp.
3. **`c1_folder`:** Walk west to P.S. 69Q (`77-02 37th Ave`) and inspect the yellow folder beside the tree. *(Stub warp/edge link cleanly until Block 2 is drawn.)*
4. **`c1_parva`:** Walk east to Andrea's table at Parva Cafe (`37th Ave & 79th St`) to unlock the Chapter 1 wrap-up + Chapter 2 teaser.

---

## 5. `390×844` iPhone Portrait Layout & Controls

- **Top bar:** Strictly **one single row** — compact location tag on the left + icon/short pills (`1X`, `♪`, `MAP`) on the right with `flex-wrap: nowrap`.
- **Bottom controls:** Translucent virtual thumb stick anchored lower-left (clear of status cards) + crisp `A` (talk/inspect) / `B` (run) circles lower-right.
- **MAP modal:** Shows mini block map + `SAVE / EXPORT / IMPORT` **above the fold without scrolling**, with quick-warp buttons below.

---

## 6. Known Data & Ops Notes (Do Not Forget)

- **`world/queens_twin.json` left untouched:** Useful as a street/block/park blueprint, **not** as raw polygon geometry. Note that its `places` array still carries the old swapped addresses (`parva_cafe` at `82-01 Northern Blvd`, `kl_deli` at `76-01 37th Ave`) — always trust **`world/WORLD_MAP.json`** as the corrected address source until `queens_twin.json` is regenerated.
- **Sync token expiry:** Fine-grained GitHub PAT `lina-siete-drive-sync` expires **`2027-03-16`** — rotate in Apps Script Properties (`GITHUB_TOKEN`) before early March 2027.
