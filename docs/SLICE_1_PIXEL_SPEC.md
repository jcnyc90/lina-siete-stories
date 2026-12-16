# Lina Siete Studio — Slice 1 Pixel Art & Camera Specification

**Status:** Slice 1 Visual Gate #1 (UNAPPROVED — awaiting Director Josh sign-off)  
**Engine:** Godot `4.7.2` (`GL Compatibility`)  
**Visual Direction:** Fixed-angle oblique 2.5D pixel-art RPG (*Stardew Valley* `384x216` proportions + *Mother 3* heart, warm material-tinted outlines, and `64x64` dialogue portraits)

The [painterly art direction](PAINTERLY_ART_DIRECTION.md) records Josh’s selected V3 appearance and the separate 1152×648 street look test. The measurements below describe the current Slice 1 runtime.

---

## 1. Viewport, Scaling & Zero-Mixel Rules

| Parameter | Locked Value | Purpose |
| --- | --- | --- |
| Base Viewport | `384 x 216` px (16:9) | True *Stardew Valley* camera zoom & character presence |
| Default Window Override | `1152 x 648` px (`3x` exact integer scale) | Crisp desktop preview without distortion |
| Stretch Mode / Aspect / Scale | `viewport` / `keep` / `integer` | Enforces exact integer pixel multiples |
| Texture Filter | `default_texture_filter = 0` (Nearest) | Zero bilinear blur |
| 2D Pixel Snap | `snap_2d_transforms_to_pixel = true`, `snap_2d_vertices_to_pixel = true` | Eliminates subpixel shimmer on camera pan |
| Tile Grid | `16 x 16` px | Consistent world unit across exterior & interior |
| Texel Density | `1:1` (all sprites/tiles at `scale = Vector2(1, 1)`) | **Zero mixels** across characters, buildings, props |

---

## 2. Character Sprite & Portrait Grid (`Jusselia Molina`)

- **Dialogue Portraits (`game/assets/portraits/`):** `64 x 64` px 3/4 bust portraits (`jusselia_v1_portrait.png`, `jusselia_v3_portrait.png`) featuring 5-tone warm tan skin shading, round bronze glasses, **jet-black curly hair** (cool charcoal/slate highlights), gold hoop (`V1`) / sunflower stud (`V3`) earrings, Osprey straps (`V1`), and crimson sunflower embroidery (`V3`).
- **Overworld Frame Canvas:** `32 x 48` px per frame (`128 x 192` px 4×4 sheet), bottom-center foot anchor at `(16, 46)` (`Sprite2D.centered = false`, `offset = Vector2(-16, -46)`).
- **Visible Overworld Body Height:** `~38–42` px (*Stardew Valley* proportions in `384x216`), framed with warm material-tinted outlines.
- **Directions & Stride Animation:**
  - Row 0: `Down` (South) — 4 frames with alternating boot lift & `-1 px` bob
  - Row 1: `Up` (North) — 4 frames
  - Row 2: `3/4 Left` (West) — slight 3/4 face turn (rounded nose + both eyes/glasses visible, zero flat 1-eye profile) + scissoring stride legs & swinging arms
  - Row 3: `3/4 Right` (East) — mirror of 3/4 Left
- **Modular Paper-Doll Layers (`game/assets/sprites/jusselia_modular/`):**
  1. `Shadow` (`shadow_16x8.png`)
  2. `BodyBase` (`body_base_sheet.png` — jet-black curls, warm tan face/glasses, hands)
  3. `OutfitLayer` (`outfit_v1_crewneck_sheet.png` vs. `outfit_v3_red_dress_sheet.png`)
  4. `BackAccessoryLayer` (`acc_v1_osprey_pack_sheet.png` for `V1`; hidden for `V3`)
- **Dev Preview Toggle:** `Tab` or `F2` switches live between `V1` and `V3` with a compact dev HUD badge. (Full closet UI & save persistence remain deferred to Slices 4 & 5.)

---

## 3. Y-Sort Layer Order & Oblique 2.5D Rules

1. **Ground (`z_index = 0`):** 37th Ave asphalt, white crosswalk stripes, granite curb, concrete sidewalk slabs, Post Office west loading-lot apron.
2. **Y-Sorted World (`z_index = 2`, `y_sort_enabled = true`):**
   - Jusselia Molina (anchored at foot `y`)
   - Building lower walls, granite steps, accessible ramp, iron perimeter fences, loading-dock bumper
   - Street trees (anchored at trunk base so Jusselia walks behind foliage when `player.y < tree.y` and in front when `player.y > tree.y`)
   - Street furniture: `JULIO RIVERA CORNER` / `37 AV` signpost, *El Especialito* yellow box, trash bin, Post Office benches.

---

## 4. Corridor Layout & Deliberate Block Compression (`DG-01` Ground Truth)

Real `78th St` to `79th St` plus both corner wings spans ~380 ft. For Slice 1 (`Walk the block`) at `384x216` *Stardew* scale, the south `37th Ave` corridor is compressed to **`72` tiles (`1152` px wide × `216` px tall)** so all three locked landmarks read clearly in a ~20–30 second walk at `60 px/s`:

1. **West Corner (`x = 16..208`, `77-02 37th Ave` — P.S. 69Q):** Neo-Tudor brick & slate-parapet corner wing at Julio Rivera Corner (`78th St & 37th Ave`), black wrought-iron fence, `37 AV` / `JULIO RIVERA` signpost, and *El Especialito* yellow box (exterior backdrop).
2. **Center Hero (`x = 280..824`, `78-02 37th Ave` — US Post Office):**
   - West fenced loading lot (`x = 280..440`) with chain-link fence and signature yellow dock bumper.
   - Main Neo-Georgian red brick facade (`x = 440..824`) with limestone pediment, arched eagle fanlight, granite steps & accessible ramp, central double doors (**single usable doorway** at `x = 632`), lush shrubs, street trees, and benches.
3. **East Corner (`x = 888..1128`, `79-06` & `79-28 37th Ave` — Robert Morris Apartments):** Neo-Georgian brick & cast-stone corner across `79th St` crosswalk (`x = 832..880`) with pointed-arch ground-floor storefront bays, diamond-leaded transoms, and burgundy/green/ochre striped awnings (exterior backdrop).
4. **Canon Geography Guardrail:** No Lety Bakery or K & L Deli on this south blockfront; no Q66 bus on 37th Ave (`Q66/78th St` is strictly on Northern Blvd).
