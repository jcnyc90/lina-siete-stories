# Lina Siete Stories — Stage 3 True 16-Bit Sprite Spec & Color Palette

Status: **LOCKED** (Stage 3 Art Gate — required before any character sprites are wired into `earthbound.html`).  
Scope: Jusselia, Spencer, and every future NPC/companion sprite sheet.

---

## 1. Exact Sprite Sheet Grid Dimensions

Every character sheet uses **3 drawn rows only** and **3 frames per row**. Never draw a 4th row for Left-facing movement — mirror Row 2 (`Side-Right`) horizontally in code (`ctx.scale(-1, 1)`).

| Character | Cell Size (`W×H`) | Drawn Rows | Frames / Row | Total Sheet Size | Target Filename |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Jusselia** (adult) | **`32×48 px`** | 3 (`Down`, `Up`, `Side-Right`) | 3 (`Idle`, `Step A`, `Step B`) | **`96×144 px`** | `assets/jusselia_16bit_3x3.png` |
| **Spencer** (doodle dog) | **`28×24 px`** | 3 (`Down`, `Up`, `Side-Right`) | 3 (`Idle`, `Step A`, `Step B`) | **`84×72 px`** | `assets/spencer_16bit_3x3.png` |

### Row & Column Order (Identical for Both Sheets)
- **Row 0:** `Down` (facing camera / front)
- **Row 1:** `Up` (facing away / back)
- **Row 2:** `Side-Right` (facing right; flipped horizontally in code for `Side-Left`)
- **Col 0:** `Idle` (neutral standing contact)
- **Col 1:** `Step A` (left foot forward, subtle `1 px` body bob down on Jusselia or paw lift on Spencer)
- **Col 2:** `Step B` (right foot forward, opposite stride)

### Scale & Ground Baseline Rule
- Draw at **1:1 logical pixel resolution** inside the PNG. Scale up **only by whole numbers** (`2×` or `3×`) with `imageSmoothingEnabled = false`. Never shrink 128×128 drawings down to 28 px.
- **Locked Foot Baseline:** Every grounded foot/paw sits flush at **`bottom - 2 px`**:
  - Jusselia (`32×48`): lowest solid boot pixel on **`y = 45`** (leaving `y = 46..47` clear for padding).
  - Spencer (`28×24`): lowest solid paw pixel on **`y = 21`** (leaving `y = 22..23` clear for padding).

### Spencer Proportion Lock (Fixes Current Morphing Bug)
The old 4×4 sheet rendered Spencer almost as tall as Jusselia from the front (`108 px` tall) and stretched him wide from the side (`110×85 px`). In the locked `28×24 px` sheet:
- **Standing height (ground to top of head/ears):** **`16–18 px`** across **all 3 rows** (never taller than Jusselia's knee/mid-shin height when standing beside her).
- **Front / Back body width (Row 0 & Row 1):** **`12–14 px`** torso/ear span.
- **Side nose-to-tail length (Row 2):** **`20–24 px`** max inside the `28 px` cell (body mass matches Row 0/1; only tail and snout extend horizontally).

---

## 2. Locked Hex Color Palettes (≤16 Solid Colors Each)

Colors were sampled directly from the existing `assets/jusselia_4dir_sheet.png` and `assets/spencer_4dir_sheet.png` so outfits, hair, fur, glasses, collar, and Jusselia's crossbody bag stay faithful while eliminating the old 27,000+ color bloat.

### Transparency & Outline Rule (Applies to ALL Sheets)
- **Binary Alpha Only:** Every pixel is strictly **`alpha = 0`** (completely transparent) or **`alpha = 255`** (completely solid). **Zero (`0.00%`) semi-transparent edge pixels.**
- **Crisp Outer Ink:** **`1 px`** continuous dark warm ink outline (**`#181216`**) around the silhouette, with matching dark-ink separation for limbs and bag straps.

### Jusselia Palette — **16 Solid Colors Max**

| # | Role | Hex | Notes / Source Match |
| :- | :--- | :--- | :--- |
| 1 | Outer Ink Outline | `#181216` | Crisp 1 px warm near-black outline on all frames |
| 2 | Hair Shadow | `#392932` | Deep wavy brown hair undersides |
| 3 | Hair Midtone | `#593C33` | Core hair mass |
| 4 | Hair Highlight | `#8D553B` | Top/front curl sheen |
| 5 | Skin Shadow | `#B67B48` | Neck, chin, and arm shading |
| 6 | Skin Midtone | `#E8B485` | Face and hands |
| 7 | Glasses Frame (Pink) | `#A83B68` | Brightened slightly from `#701E45` so frames read clearly at `32×48` |
| 8 | Cream Inner Shirt | `#FFF2D0` | Front chest undershirt |
| 9 | Cardigan Shadow | `#A6663B` | Mustard knit folds & sleeves |
| 10 | Cardigan Midtone | `#CC884A` | Core mustard cardigan |
| 11 | Cardigan Highlight | `#E3AC62` | Lit shoulder & edge trim |
| 12 | Crossbody Bag & Strap | `#643C30` | **Mandatory on all visible angles** |
| 13 | Crossbody Bag Highlight | `#9A6040` | Leather flap edge / brass buckle cue |
| 14 | Jeans Shadow | `#333A4B` | Inner leg & crease |
| 15 | Jeans Midtone | `#435A72` | Classic blue denim |
| 16 | Boots / Shoe Leather | `#4F2E2C` | Ankle boots (pairs cleanly with `#181216` sole outline) |

### Spencer Palette — **12 Solid Colors Max**

| # | Role | Hex | Notes / Source Match |
| :- | :--- | :--- | :--- |
| 1 | Outer Ink Outline | `#181216` | Crisp 1 px warm near-black outline on all frames |
| 2 | Nose & Eyes | `#291913` | Solid high-contrast dot eyes & snout tip |
| 3 | Deep Fur Shadow | `#5B292C` | Under-paw, tail base, ear crevice |
| 4 | Fur Shadow | `#703D2D` | Lower belly & leg separation |
| 5 | Fur Mid-Dark | `#954F38` | Back leg / far-side ear depth |
| 6 | Fur Base (Tan-Brown) | `#B9794A` | Core doodle coat |
| 7 | Fur Midtone | `#D89D62` | Chest & snout body |
| 8 | Fur Highlight | `#E9B97C` | Crown, flopped ears, tail tuft |
| 9 | Fur Bright Highlight | `#F2C88B` | Top edge curls |
| 10 | Collar Shadow | `#6E1E1D` | Shaded neckband |
| 11 | Collar Red | `#B83834` | Lifted slightly from `#8B2B29` for `28×24` legibility |
| 12 | Collar Tag / Glint | `#F5C74C` | Optional 1–2 px brass ID tag dot |

---

## 3. Hard Visual Consistency Locks (Auto-Reject Criteria)

A sprite sheet **immediately fails Stage 3 QA** if **any** of the following occur:

1. **Disappearing or Jumping Accessories:** Jusselia's **crossbody bag and diagonal strap** must be clearly drawn on **every single frame** where visible from that angle (Row 0: strap across torso + bag on right hip; Row 1: strap across back + bag on left hip; Row 2 Side-Right: strap/bag anchored consistently across **all 3 frames** — never vanishing on Step A or Step B). Spencer's **red collar** must appear on every frame where his neck is visible.
2. **Baseline Jitter:** Any frame whose lowest solid foot/paw pixel shifts off **`bottom - 2 px`** (`y=45` for Jusselia, `y=21` for Spencer) during idle/walk.
3. **Torso Width Swing:** Jusselia's torso width varies by **more than `2 px`** between Idle, Step A, and Step B on the same row.
4. **Anti-Aliasing / Fringe Halo:** Any pixel with `0 < alpha < 255` (`>0%` semi-transparent pixels) or white/gray edge dust around outlines.
5. **Palette Creep:** Sheet contains **more than 16 unique solid RGB colors** (Jusselia) or **more than 12 unique solid RGB colors** (Spencer), excluding transparent background.
6. **Redundant Left Row / Wrong Grid:** Any 4×4 sheet, any `128×128` cell size, or any separately redrawn Left-facing row.

---

## 4. Unused File Inventory in `lina-siete-sync` (Cleanup Plan)

`earthbound.html` currently loads only `world/queens_twin.json`, `assets/jusselia_4dir_sheet.png`, and `assets/spencer_4dir_sheet.png`. Below is the disposition for every other file sitting in `lina-siete-sync` (archive destination: User Root Drive `0AGBoIeJ1TATJUk9PVA`, appending `_old`).

| File(s) in `lina-siete-sync` | Recommendation | Reason |
| :--- | :--- | :--- |
| `js/engine.js` | **ARCHIVE** | Retired pre-Dec 16 screen-by-screen engine. Unused by `earthbound.html`. |
| `assets/bg_*.jpg` (8 files: `bg_post_office_37th.jpg`, `bg_ps69_37th.jpg`, `bg_parva_79th.jpg`, `bg_post_office_lobby.jpg`, `bg_travers_park.jpg`, `bg_roosevelt_7train.jpg`, `bg_garden_courtyard.jpg`, `bg_northern_blvd.jpg`, `bg_dusk_37th_finale.jpg`) | **ARCHIVE** | Retired 1280×720 painterly static backdrops from the old hub design. |
| `assets/hero_*.jpg` (4 files: `hero_post_office.jpg`, `hero_ps69q.jpg`, `hero_parva_corner.jpg`, `hero_lety_bakery.jpg`) | **ARCHIVE** | Retired high-res painted landmark cards; wrong art style for crisp 16-bit tiles. |
| `assets/tex_*.jpg` (2 files: `tex_prewar_brick.jpg`, `tex_commercial_strip.jpg`) | **ARCHIVE** | High-res JPEG photos/textures; cannot be cleanly used as crisp 16-bit pixel tiles. |
| `assets/jusselia_painted_walk.png`, `assets/spencer_painted_walk.png`, `assets/spencer_portrait.png` | **ARCHIVE** | Retired painterly sprite/portrait style superseded by this Stage 3 pixel spec. |
| `assets/prop_tree.png`, `assets/prop_mailbox.png`, `assets/prop_lamppost.png`, `assets/prop_hydrant.png`, `assets/prop_fire_escape.png` | **WIRE IN (or pixel-convert first)** | Useful Stage 4 Hero Block props — inspect each for pixel-grid sharpness, ≤16 colors, and zero alpha fringe before wiring into 37th Ave / 78-02 Post Office; archive any that fail pixel-art sharpness and redraw on a fixed pixel grid. |
| `assets/jusselia_4dir_sheet.png`, `assets/spencer_4dir_sheet.png` | **KEEP TEMPORARILY → ARCHIVE after Stage 3 replacement** | Keep only until the new `96×144` and `84×72` 3×3 sheets pass Stage 3 QA and swap cleanly into `earthbound.html`. |

---

## 5. Stage 3 Sign-Off Checklist (Before Wiring Into `earthbound.html`)

- [ ] `assets/jusselia_16bit_3x3.png` is exactly `96×144 px`, `≤16` solid colors, `0%` semi-transparent pixels.
- [ ] `assets/spencer_16bit_3x3.png` is exactly `84×72 px`, `≤12` solid colors, `0%` semi-transparent pixels.
- [ ] Side-Left mirrors cleanly in code (`ctx.scale(-1, 1)`) with zero missing outlines.
- [ ] Jusselia's crossbody bag & strap stay anchored on every visible frame across all 3 rows.
- [ ] Spencer stays `16–18 px` tall across all 3 rows (knee/mid-shin height next to Jusselia).
- [ ] Both sheets approved visually side-by-side at `3×` zoom on iPhone Safari (`390×844`).
