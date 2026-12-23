# Lina Siete Stories — Locked Environment Art Brief (Eastward / Stardew-Tier NYC)

Status: **LOCKED** (Applies to all neighborhood blocks, interiors, props, and future final pixel art).  
Target Feel: Warm, sunlit, lived-in Queens neighborhood pixel art — matching the Creative Director's approved Eastward / Stardew-tier NYC rowhouse reference image.

---

## 1. Hard Art Production Rule

- **STOP generating Python stand-in sprites or flat rectangle placeholders for final art.**
- Current `v2` sprite and prop slots (`assets/jusselia_16bit_3x3.png`, `assets/spencer_16bit_3x3.png`, `assets/andrea_16bit_3x3.png`, `assets/clerk_16bit_3x3.png`, `assets/barista_16bit_3x3.png`, `assets/prop_*.png`, `assets/ui_icons_16bit.png`) are **locked at exact dimensions and color limits** — ready to swap cleanly with final hand-crafted pixel art without touching engine code.
- Every character PNG must follow `assets/SPRITE_SPEC.md` (binary alpha, `0%` semi-transparent edge pixels, crisp `1 px` `#181216` ink outline).

---

## 2. Shared Sun, Shadow & Contrast Lock

- **Sun Direction:** Consistent **upper-left sunlight** casting crisp, soft **lower-right ground shadows** across every block, building, prop, and character.
- **Dappled Tree Shadows:** Cast speckled leafy shadow patterns (`rgba(20, 30, 22, 0.17)`) onto the concrete sidewalk slabs beneath every street tree — never plain flat ovals.
- **Ground Readability:** Lighter warm concrete sidewalk slabs with crisp curb bevels clearly separated from darker weathered asphalt roadway.

---

## 3. Locked Neighborhood Color Ramps

| Surface | Base | Highlight / Trim | Shadow / Mortar |
| :--- | :--- | :--- | :--- |
| **Red / Pre-War Brick** | `#B85C4B` / `#9C4A3C` | `#CC6F54` / `#C97E57` | `#6E342A` mortar |
| **Tan / Ochre Rowhouse** | `#D4955E` / `#CFA278` | `#E3B282` | `#8F603C` mortar |
| **Limestone / Trim / Cornice** | `#E6D6B5` | `#F7ECD9` | `#9E8D71` |
| **Sidewalk Concrete Slabs** | `#E8DCC3` | `#F7EFDC` | `#C4B497` seams & curb |
| **Asphalt Roadway** | `#44495E` | `#555B73` speckle | `#363B4F` gutter shade |
| **Foliage & Gardens** | `#438C47` / `#327345` | `#6CB856` / `#9BD46E` | `#214F34` |
| **Wrought Iron & Fire Escapes** | `#2E3340` | `#555D70` | `#181216` |
| **ADA Tactile Curb Ramp** | `#E8BE48` | `#F7DC79` | `#B58B22` |

---

## 4. Required Street & Architectural Details (Per Hero Block)

Every upgraded neighborhood block should layer these real Jackson Heights details instead of bare flat walls:

- **Facades:** Multi-shade staggered brick & limestone courses, projecting **bay windows**, stone **cornice brackets**, recessed windows with interior curtains/plants, **window AC units**, and wooden **flower boxes**.
- **Stoops & Front Yards:** Stepped brick/stone **stoops** with wrought-iron railings, low brick garden walls, black wrought-iron fences, clipped hedges, and flower beds.
- **Overhead Ironwork:** Reusable **black iron fire escape** overlays with diagonal stairs over brick apartment facades.
- **Corner & Curb Storytelling:** **Yellow tactile ADA curb ramps** at every crosswalk, recessed metal **storm drains** in gutters, scattered dry sidewalk leaves, **blue USPS mailbox**, and **green USPS relay box** near 78-02.
- **Living NYC Touches:** 2–3 grounded pixel **parked cars** along the curb, 2–3 tiny animated pecking **pigeons**, glowing cast-iron streetlamps, and warm cafe/bakery **striped awnings**.
- **Protagonist Silhouette Lock:** Jusselia in **dark charcoal zip hoodie**, **olive/dark backpack**, **big curly/wavy brown hair**, **dark square glasses**, **black pants**, **black/white sneakers** walking **Spencer** (golden-tan doodle, **purple collar**) on a **dynamic curved purple leash** (`#8B52B8`).
