# Lina Siete Stories — Stage 3 Locked 16-Bit Sprite Spec (Reference Outfit Edition)

Status: **LOCKED** (Supersedes mustard-cardigan/crossbody draft — matches Creative Director's approved Eastward/Stardew-tier NYC pixel-art reference).  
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
- **Col 0:** `Idle` | **Col 1:** `Step A` | **Col 2:** `Step B`

### Scale & Ground Baseline Rule
- Draw at **1:1 logical pixel resolution**. Scale up **only by whole numbers** (`2×`/`3×`) with `imageSmoothingEnabled = false`.
- **Locked Foot / Paw Baseline (`bottom - 2 px`):**
  - Jusselia (`32×48`): lowest solid sneaker pixel on **`y = 45`** (`y = 46..47` clear).
  - Spencer (`28×24`): lowest solid paw pixel on **`y = 21`** (`y = 22..23` clear).
- **Spencer Proportion Lock:** Standing height locked at **`16–18 px`** across **all 3 rows** (knee/mid-shin height next to Jusselia — zero morphing between tall front dog and stretched side dog).

---

## 2. Locked Hex Color Palettes (≤16 / ≤12 Solid Colors)

### Transparency & Outline Rule
- **Binary Alpha Only:** Every pixel is strictly **`alpha = 0`** or **`alpha = 255`**. **Zero (`0.00%`) semi-transparent edge pixels.**
- **Outer Ink:** Crisp **`1 px`** continuous dark warm ink outline (**`#181216`**) on all frames.

### Jusselia Palette — **15 Solid Colors** (max 16)

| # | Role | Hex | Notes |
| :- | :--- | :--- | :--- |
| 1 | Outer Ink Outline / Eyes / Glasses | `#181216` | Crisp 1 px outline, dark square glasses frame, sneaker soles |
| 2 | Hair Shadow | `#2A1B1A` | Deep curly/wavy underside |
| 3 | Hair Midtone | `#4A2F26` | Big wavy dark-brown hair mass |
| 4 | Hair Highlight | `#704938` | Curl crown sheen |
| 5 | Skin Shadow | `#B87E52` | Neck/jaw shading |
| 6 | Skin Midtone | `#E8B68A` | Face and hands |
| 7 | Glasses Lens Tint | `#D8E2EC` | Subtle crisp lens glint inside `#181216` square frames |
| 8 | Hoodie Shadow | `#22252E` | Deep charcoal sleeve & hood folds |
| 9 | Hoodie Midtone | `#343947` | Dark charcoal zip hoodie body |
| 10 | Hoodie Highlight / Zipper | `#4E5566` | Lit shoulder, hood seam, center zipper line |
| 11 | Backpack Dark | `#444C3B` | **Olive/dark backpack shadow (mandatory on visible angles)** |
| 12 | Backpack Olive | `#616B4E` | **Olive/dark backpack body & front straps** |
| 13 | Backpack Highlight / Buckle | `#84906C` | Backpack flap top & tiny pull-tab cue |
| 14 | Black Pants | `#262A34` | Straight dark trousers |
| 15 | Sneaker White Trim | `#F2F0EB` | Crisp black/white sneaker midsole & toe cap |

### Spencer Palette — **12 Solid Colors** (max 12)

| # | Role | Hex | Notes |
| :- | :--- | :--- | :--- |
| 1 | Outer Ink Outline | `#181216` | Crisp 1 px warm near-black outline |
| 2 | Nose & Eyes | `#291913` | Solid high-contrast dot eyes & snout tip |
| 3 | Deep Fur Shadow | `#5E3426` | Under-paw, tail base, ear crevice |
| 4 | Fur Shadow | `#8A5334` | Lower belly & far-side leg depth |
| 5 | Fur Base (Golden-Tan) | `#C48349` | Core doodle coat |
| 6 | Fur Midtone | `#DF9E5E` | Chest, head & snout body |
| 7 | Fur Highlight | `#EFC07F` | Crown, flopped ears, fluffy tail tuft |
| 8 | Fur Bright Highlight | `#F7D69C` | Top curl edge |
| 9 | Collar Shadow | `#552B7D` | Deep purple neckband shade |
| 10 | Collar Purple | `#8B52B8` | **Mandatory purple collar on every visible frame** |
| 11 | Collar Highlight / Leash Match | `#B27FE0` | Bright purple glint matching the live leash |
| 12 | Collar Tag | `#F5C74C` | Tiny brass ID tag dot |

---

## 3. Live Purple Leash Anchor Coordinates (for `v2/engine.js`)

Draw the leash dynamically in code as a crisp `1 px` slightly sagging curve in **`#8B52B8`** (with optional `#B27FE0` highlight pixel) connecting **Jusselia's hand** to **Spencer's purple collar**:

| Facing (`dir`) | Jusselia Hand Anchor `(dx, dy)` from cell top-left | Spencer Collar Anchor `(dx, dy)` from cell top-left |
| :--- | :--- | :--- |
| `0` Down (Front) | `(23, 30)` *(right hand)* | `(14, 13)` |
| `1` Up (Back) | `(23, 30)` *(right hand)* | `(14, 13)` |
| `2` Side-Right | `(21, 30)` *(forward right hand)* | `(17, 13)` |
| `3` Side-Left *(mirrored)* | `(11, 30)` *(`32 - 21`)* | `(11, 13)` *(`28 - 17`)* |

*(Convert to world space as `spriteLeft + dx`, `spriteTop + dy`, applying the same `±1 px` walk bob if desired.)*

---

## 4. Hard Visual Consistency Locks (Auto-Reject Criteria)

A sprite sheet **immediately fails Stage 3 QA** if any of the following happen:
1. **Missing Backpack or Collar:** Jusselia's **olive/dark backpack** (full pack on Row 1 Up & Row 2 Side-Right; visible front shoulder straps on Row 0 Down) must remain anchored on **all 9 frames**. Spencer's **purple collar** (`#8B52B8`) must remain visible on **all 9 frames**.
2. **Baseline Jitter:** Lowest solid pixel drifts off **`y = 45`** (Jusselia) or **`y = 21`** (Spencer).
3. **Width Swing:** Jusselia's torso/overall width varies by **more than `2 px`** across Idle, Step A, and Step B on any row.
4. **Spencer Height Morph:** Standing height leaves the **`16–18 px`** lock across any row.
5. **Anti-Aliasing / Fringe Halo:** Any pixel with `0 < alpha < 255` (`>0%` semi-transparent pixels).
6. **Palette Creep:** Over **`16`** solid colors (Jusselia) or **`12`** solid colors (Spencer).
