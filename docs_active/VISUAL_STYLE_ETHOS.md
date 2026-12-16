# Paseo Park Chronicles — Master Visual Style Ethos

## Scope 1 foundation priority — December 12, 2026

Physical geometry is stored in meters separately from the existing runtime pixel settings. The current candidate's horizontal ground bands, diagonal streets, cropped/compressed buildings and native Post Office proportions are historical artwork constraints, not verified geography or an approved future camera. Do not reproduce them as metric truth. The Post Office anchor governs pixel craft and lighting only. Street grade, curb geometry and real door dimensions require evidence; no source point may be moved silently for clearance.

The 106 px sprite times the diagnostic door/hero range [1.30, 1.65] gives [137.8, 174.9] px. This supersedes earlier 72–160 or approximate 135–175 claims as a readability diagnostic only. Never resize an actual doorway, opening, building or tree to force this ratio. Actor physical height and a common camera transform remain open for the separately scoped 79th Street & 37th Avenue study. Existing game/ art, candidate art and approvals remain unchanged; all art production, promotion and Work Order 3 rewriting remain paused pending fresh independent source/metric review.


**Status:** Locked Rendering Ethos (`DJ-028`, updated `2026-12-06`/`2026-12-07` for `DJ-032` Track A **True *EarthBound* 3/4 Side-Wall Oblique** `1280 × 720` + `2×` Mother 3 Sprites and `DJ-033` Post-Codex Art Playbook; Track B `2:1` Isometric frozen at [`docs/TRACK_B_ISOMETRIC_CHECKPOINT.md`](TRACK_B_ISOMETRIC_CHECKPOINT.md))  
**Target Anchor:** [`data_reference/style_targets/street_ethos_target.png`](../data_reference/style_targets/street_ethos_target.png) (golden-hour palette/linework/shadow ethos) & [`street_source.png`](../proofs/slice1/mother3_oblique_style_slice/street_source.png) (Number 1 *EarthBound* 3/4 side-wall oblique composition anchor)  
**Tone Anchor:** `DJ-022` — *Grounded Queens + EarthBound / Mother 3 Quirky Edge*  
**Slice Approval State:** `0 of 8` slices approved in `state/studio-state.json` (Apple M4 `DG-02` metrics measured; live Director playtest sign-off remains pending; `DJ-032` locks True *EarthBound* 3/4 Side-Wall Oblique `1280 × 720` + `2×` `TEXTURE_FILTER_NEAREST` `32/28 × 53` Mother 3 sprites (`64 × 106` px = `14.7%` height)).

---

Current status and candidate identity are recorded in `docs/AUDIT_STATUS.md`. Read that register before choosing work. `docs/ARCHITECTURE_OWNERSHIP.md` defines responsibilities and the change sequence. The current visual constraints are in `docs/VISUAL_STYLE_ETHOS.md` and `.agents/skills/visual-director-qa/SKILL.md`. Dated decision records preserve their historical wording. `docs_active/` copies of the ethos and checklist mirror their `docs/` counterparts. Josh's current instructions govern the authorized task.

## 1. Purpose & Scope

This document defines the permanent visual rendering and art-direction ethos of *Paseo Park Chronicles* (`Paseo Studio`), derived directly from Director Josh's locked `street.png` reference (`data_reference/style_targets/street_ethos_target.png`). Every exterior street, building facade, street prop, indoor room, service counter, dialogue badge, emote, and character sprite across Slices 1–8 and v2.0+ MUST adhere to this ethos.

---

## 2. Perspective & Framing

- **Existing Track A rendering (`DJ-032`):** The current artwork uses horizontal facades, oblique side walls and fixed ground bands. This is a historical rendering choice. Future street geometry must follow the shared metric centerlines, including straight through-streets where mapped; invented diagonal alleys and a flat-grade claim are retired. Scope 2 will evaluate one uniform camera transform before future plates are specified.
- **Camera framing pending:** Continuous exterior walking and exact doorway return remain behavior goals. Close framing, uniform wider zoom, and oblique/axonometric alternatives must be compared using identical geometry in Scope 2; older framing exclusions do not prevent that authorized study.
- **Scale & Doorway Readability:** Keep physical world dimensions in meters and apply one world-to-camera transformation. Current Jusselia displays at 106 px; 137.8–174.9 px is a diagnostic range only, not a source measurement. Tall buildings must not lose floors or change independent scale to fit a screen. Framing/scrolling and actor placement are unresolved study choices. The preserved Post Office image supplies craft and lighting, not verified architecture.

---

## 3. Tinted Architectural Linework (Zero Pure Black Outlines)

- **Architectural & Prop Linework:** Use 3–4 px stepped primary silhouettes at the 1280 × 720 gameplay size and 1–2 px fine trim and opening details. Compare their weight directly with the Post Office anchor. The older 384 × 216 palette reference supplies colors. Use deep warm plum / espresso-brown ink (`#3B2D38`–`#4A373B` target band; measured `#392E40` primary ink and `#614451` secondary deep trim in `street_ethos_target.png`) for primary structural edges, window frames, railings, doors, counters, and street furniture.
- **Secondary Seams & Mortar Lines:** Use softer warm terracotta, tan, or mauve-taupe strokes (`#D09069`–`#D6946A` on sunlit brick mortar; `#A47B7C`–`#B5817A` inside brick shadow; `#B99E91` / `#BAA094` with sunlit `#F3D4AD` / `#F6D6AC` bevels on sidewalk slabs and floor joints) rather than dark heavy lines.
- **Strict Ban on Pure `#000000` Outlines & Blur:** Never draw stark `#000000` architectural outlines, furniture borders, UI rules, or anti-aliased soft strokes. (`#000000` is reserved strictly for Jusselia's jet-black curly hair fills.)

---

## 4. Golden-Hour Warmth + Cool Lavender-Slate Shadows

Light travels consistently from the upper-left, pairing warm Queens late-afternoon stone/brick highlights against cool lavender-slate cast shadows and muted civic accents — never harsh neon and never muddy neutral grey.

| Role | Target Ethos Band | Measured Tokens in `street_ethos_target.png` |
| --- | --- | --- |
| **Primary Structural Ink** | `#3B2D38`–`#4A373B` (warm plum / espresso) | `#392E40` (primary), `#614451` (secondary trim / stone deep) |
| **Warm Brick Facades** | Sunlit terracotta & clay | `#B26A56`, `#B86A50`, `#BC7053`, `#C37755` (lit top `#CE8760`) |
| **Shaded Brick (in Shadow)** | Cooled plum-terracotta | `#895C64`, `#8B616A`, `#905F65`, `#996668` |
| **Limestone / Sandstone / Plaster** | Warm sandstone & buff cream | `#E8BD90` (stone), `#FFDDA4` (sun highlight), `#AC8790` (shade) |
| **Sidewalk & Floor Planes** | Warm buff-cream slabs & bevels | `#DFBE9F`, `#E7C49E`, `#EAC9A1`, `#EDCBA3`, `#F6D6AC` (lit lip) |
| **Cool Cast Shadows** | `#8B899E`–`#9E97AC` (lavender-slate / dusty periwinkle) | `#8C8091` (core cast), `#B3A0A0` / `#B9A3A3` (soft ambient cast) |
| **Glass & Reflections** | Dusty slate-blue + cool sky bands | `#52637B` (pane), `#7595A6`, `#8DAABB`, `#A9C2C6` |
| **Civic Blue & Foliage** | Muted civic blues & olive-sage | `#527B91` / `#424E69` (mailbox/signage), `#667956` / `#879866` / `#B7AF72` (shrubs) |
| **Curb, Asphalt & Iron** | Muted cool slate-grey | `#A39094` (curb), `#777784` (asphalt), `#41414A` / `#929092` (grate) |

---

## 5. Clean, Low-Noise Pixel Craft

- **Crisp Cel Planes:** Render walls, floors, counters, roofs, and props in clean 2–3 tone cel-style pixel planes (plus subtle 4-ramp course variation on brick, warm wood grain, or scuffed terrazzo).
- **Simplified Reflections:** Keep window panes and glass partitions clean with diagonal sky/interior reflection bands (`#A9C2C6` / `#7595A6` over `#52637B`), free of noisy specular speckles.
- **Deliberate Lived-In Neighborhood Details:** Ground scenes with purposeful Queens storytelling details — hairline sidewalk cracks (`#C9AD98` / `#F3D2AA`), subtle slab-joint edge chips, recessed iron storm grates, bilingual notices, brass PO boxes, and accurate landmarks (`DJ-021` right-garden ADA ramp and `AUTO` left door on `78-02`).
- **Zero Static or Clutter:** Never sprinkle noisy random pixel static, noisy dithering, muddy gradients, or unshaded flat procedural boxes.

---

## 6. Path 2 (`1280 × 720` HD Wide Oblique + `2×` Mother 3 Pixel Sprites, `DJ-031` / `DJ-029`)

- **Wide Oblique Architectural Readability + Razor-Sharp `2×` Pixel Characters:** Render exterior streets and indoor rooms at crisp **HD `1280 × 720`** (`canvas_items`, Linear environment filtering, `3,840 × 720` continuous `37th Ave` block) so doorways, carved portals, street signs, Tudor arches and the mural remain legible at foreground scale. Show complete roofs when that scale permits, and preserve roof ledges and receding side walls when taller volumes extend above frame. Render our `32/28 × 53` Mother 3 sprites (`Option A V1` & `V3`, plus `24 × 24` / `24 × 49` Mother 3 lobby clerks/neighbor) at exact **`2×` `TEXTURE_FILTER_NEAREST` (`64 × 106` px = `14.7%` height; doorway clearance unverified)** inside dedicated nearest-filtered `PixelActorNode`s.
- **Mechanical Scale & Craft Enforcement:** Every scene builder and character asset MUST respect `studio_data/world_metrics.json`, `studio_data/master_palette.json`, `scripts/pixel_kit.py`, and pass `python3 scripts/art_lint.py` (no raw `.ellipse()` primitives for organic art, mandatory Jusselia-in-scene scale ruler previews, binary alpha `{0, 255}` sprites).
- **Dual-Zoom Inspection:** Verify every new exterior, interior, intersection seam, and character sheet visually at `1280 × 720` playing size and close-up crop before presenting it for Director review.

---

## 7. Indoor Location Application Rules & Decision `I1-C` Fidelity Scope

### Decision `I1-C` — Interior Floor-Plan Fidelity Scope (`DJ-028`)
- **Real-World Floor-Plan Match REQUIRED:** Match real-world interior floor plans and spatial layouts **ONLY** for:
  1. **Named Hero Locations** (e.g., `78-02 37th Ave` US Post Office lobby, `Apt 4B` at `32-66 80th St`).
  2. **Public Buildings** (e.g., `P.S. 69Q`, CUNY School of Law Clinic, public libraries, public courts).
  3. **Chain Stores** (e.g., Starbucks, CVS).
- **Flexible, Readable 2.5D RPG Interiors:** Independent local shops, neighborhood cafés, general residential rooms, and fictional case interiors (including any fictional Notario storefront — kept strictly distinct from real businesses — and Slice 6's cellar) MUST use readable, fun 2.5D RPG floor layouts rather than rigid architectural recreation, while strictly maintaining the visual rendering ethos above.

### Room-by-Room Art Application
1. **`78-02 37th Ave` US Post Office Lobby (Hero Interior — `I1-C` Real-Plan Match):**
   - **Floor:** Scuffed warm buff-cream terrazzo (`#E3CEB0` / `#DFBE9F`–`#EDCBA3` base) with subtle, low-noise flecking, warm mauve-tan seam lines, and sunlit bevel lips — never noisy checkerboard pixel static.
   - **Counters & Service Windows:** Warm oak-and-brass teller counters (`#6B4736` / `#8A593D` / `#C5994C` brass trim with plum-brown `#392E40`–`#4A373B` outlines), partitioned `STAMPS` / `PARCELS` windows with clean diagonal glass reflections (`#52637B` + `#8DAABB` / `#A9C2C6`), and muted slate signage plaques.
   - **PO Box Wall & Mural:** Recessed grid of warm brass PO boxes (`#C5994C` / `#D8B47C` faces in warm plum-brown framing) plus the framed 1940 Giuseppe Mangravite WPA mural above the counter painted in muted golden-hour + slate cel planes (grounded in the archived 2019-11-22 lobby/PO-box/mural-in-situ photos, 1940 Mangravite mural photo, and 2026 exterior photo in `data_reference/photos/`).
   - **Lobby Props & Grounding:** Standing writing table with tethered pen and forms, retractable queue stanchions, bilingual English/Spanish postal notices, and soft cool lavender-slate cast shadows (`#8B899E`–`#9E97AC` / `#8C8091` + `#B3A0A0`) anchored underneath counters, writing table, stanchions, and every NPC/player.
2. **`Apt 4B` (`32-66 80th St` — Hero Home Hub):**
   - Warm golden-hour window light slanting onto pre-war oak planks, warm cream plaster walls with plum-brown (`#392E40`–`#4A373B`) trim moldings, Jusselia's case desk & corkboard, wardrobe closet, Spencer's cushion/bed, and cool lavender-slate furniture cast shadows.
3. **Public Buildings (`P.S. 69Q`, CUNY Law Clinic, Libraries, Courts):**
   - Real-world spatial flow rendered with warm terrazzo/linoleum/oak surfaces, muted civic blues/greens (`#527B91`, `#667956`), legible crisp signage, and consistent upper-left golden-hour lighting + cool lavender-slate shadows.
4. **Chain Stores (`Starbucks`, `CVS`):**
   - Real-world counter/aisle layout translated cleanly into the muted golden-hour + lavender-slate palette — tone down harsh corporate brand saturation so stores belong seamlessly to the Queens block.
5. **Flexible Local Shops, Cafés & Fictional Interiors (`I1-C` Flexible Layout):**
   - Prioritize clear 2.5D walking lanes, readable glass/wood display cases, lived-in Queens signage/posters, and exact visual-ethos parity (plum-brown linework, warm cel highlights, lavender-slate cast shadows, zero mixels).

---

## 8. Mandatory Builder & Artist QA Checklist

Before submitting any exterior or interior asset for Director review:
1. **Zero Pure-Black Line Check:** Confirm `0` pure `#000000` pixels appear in architectural outlines, furniture borders, or props; verify primary linework uses warm plum/espresso (`#392E40` / `#3B2D38`–`#4A373B`) and mortar/floor seams use softer warm tan/terracotta.
2. **Lighting & Shadow Harmony Check:** Confirm upper-left golden-hour highlights pair with cool lavender-slate cast shadows (`#8B899E`–`#9E97AC` / `#8C8091` + `#B3A0A0`), with no neon spikes or muddy grey shadows.
3. **Low-Noise Cel Craft Check:** Confirm crisp 2–3 tone cel planes, clean diagonal window reflections, and restrained lived-in details without pixel static or dithering clutter.
4. **Current Track A Scale & Pixel Check:** Inspect 1280 × 720 gameplay views with 106 px Jusselia, native-proportion building art and 4× nearest-neighbor crops from the actual assembled candidate. The playable runtime currently uses Linear environment filtering and nearest-neighbor actors and live props. Evaluate the resulting image directly against the canonical Post Office. Run `python3 scripts/art_lint.py` and its `--plate` option for the candidate. DJ-030 records the earlier 384 × 216 configuration.
5. **Decision `I1-C` Layout Check:** Confirm real-world floor-plan grounding was applied if and only if the room is a Named Hero Location, Public Building, or Chain Store (and that any fictional Notario storefront stays strictly distinct from real businesses).

---

## 9. Post-Codex Image Generation, 2-Pass Seam Stitching & Colab Style-LoRA Playbook (`DJ-033`)

To preserve `street_source.png`'s exact chunky pixel craft across Slices 1–8 with **zero paid APIs** and **zero heavy local weights** on the 16 GB MacBook Air M4:

1. **Zero Raw/Base SDXL & Zero Code-Drawn Final Art:**
   - Never use raw/base `SDXL` (neither unquantized nor base `SDXL` Img2Img) for Track A pixel-art buildings or characters — base `SDXL` produces painterly curves and breaks `45°` oblique roofs and chunky pixel clusters.
   - Never draw final buildings, facades, interiors, or foliage from scratch using Python/Pillow primitives (`rectangle()`, `line()`, `polygon()`, `ellipse()`). Procedural `.polygon()` calls are banned everywhere with **zero exceptions** (`scripts/art_lint.py`).
2. **Primary Landmark Plates (Nano Banana / ImageGen):**
   - Generate hero Jackson Heights landmarks (`77-02` P.S. 69Q, `79-02` Robert Morris, future Named Hero Locations) using **Nano Banana (`gemini-3.1-flash-image`)** included in Gemini Pro (respecting quota reset windows) or active trial ImageGen, always passing `street_source.png` as the `1:1` style/projection anchor plus dated `data_reference/photos/` references.
3. **2-Pass Overlapping Neighbor-Edge Seam Workflow (`rcdexta/pixelchennai` MIT pattern):**
   - Generate main building blocks first (Pass 1), then generate or bridge cross-street corner connectors (Pass 2) by supplying the finished left and right neighbor screen edges directly in the generation input so sidewalk slabs, curbs, asphalt, trees, and brick tones stitch continuously without vertical cut seams.
4. **Remote Colab Open-Model Style-LoRA Scaling (Post-Codex Phase 2):**
   - Once `4–6+` Nano Banana Jackson Heights plates are Director-approved, train a small style LoRA on an open image-edit model (e.g., `Qwen-Image-Edit`, matching `pixelchennai`'s Phase 2 pattern) remotely on prepaid **Colab GPUs** (weights never downloaded locally).
   - Every generated plate MUST undergo deterministic grid alignment, shared palette matching, chunky pixel signage cleanup, `4×` Material Parity Proof inspection (`proofs/slice1/earthbound_3q_block/eb_material_parity_4x.png`), and `Jusselia-in-scene` scale verification (`python3 scripts/art_lint.py`) before entering `game/`.
