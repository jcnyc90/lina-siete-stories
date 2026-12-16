# Lina Siete Stories — Game Bible (Phase 0 Canon)

> Josh requested gameplay-first review on December 4, 2026 (DJ-015). Use controllable prototypes to judge movement, camera, readability and interaction before further art commitments. The DJ-027 movement test is in `proofs/slice1/native_walk_test/`.

> **Current art direction (DJ-027/DJ-032).** Josh closed DJ-014 on December 5 by approving the warm-lit oblique pixel-art still direction. DJ-032 later selected Track A at 1280 × 720 with 2× nearest-neighbor Mother 3 sprites; this supersedes the older 384 × 216 live-resolution settings while preserving that image as a style reference. The physical world-to-screen transform and production camera fit remain open. [Reconciliation](WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md) · [DJ-027 style reference](../proofs/slice1/native_ruler_street_slice/native_ruler_playing_size.png)

**Status:** Phase 0 Baseline Locked (2026-12-03)  
**Active Home:** `/Users/computer/Desktop/Lina Siete Studio`  
**Governing Charter:** `docs/charter.txt`  
**Zero Gameplay Code / Zero Tool Installs in Phase 0:** Production builds begin only after Director Josh signs off on Phase 0 and unlocks Slice 1.

---

## 1. Historical prototype — Engine & *Cozy Grove* 2D Ink-and-Watercolor Visual Language (`DJ-013`)

- **Engine:** Godot `4.7.2.stable.official` (GL Compatibility renderer, 2D plane).
- **Camera & Angle:** Fixed-angle oblique 2.5D storybook RPG (`~3/4` overhead oblique showing roofs, fronts, and side walls together). Continuous street scrolling with **no zoomed-out overworld**; interiors and hidden spaces load behind doorway transitions while preserving exact sidewalk return coordinates.
- **Visual Style (*Cozy Grove* Ink & Watercolor Canon):**
  - **Linework & Color:** Expressive hand-drawn dark ink outlines paired with warm, layered watercolor/gouache washes and a cohesive paper-grain texture across every character, building, tree, prop, and portrait (see `docs/COZY_GROVE_ART_DIRECTION.md`).
  - **HD Smooth Rendering:** `1280×720`+ logical HD canvas (`canvas_items` stretch mode, Linear filtering with mipmaps) so ink curves and soft painted gradients stay crisp at full resolution without pixel stair-stepping or crude procedural hacks.
  - **Grounding & Atmosphere:** Soft elliptical watercolor contact shadows beneath characters and props, warm light / cool shadow depth, and optional grayscale-to-color progress bloom on neighborhood spaces.
- **Proportions & Soul:**
  - **Proportions:** Warm hand-drawn storybook proportions inspired by *Cozy Grove* and Director Josh's `V1`/`V3` turnarounds (`05_target_character_v1_backpack.JPG`, `07_target_character_v3_red_dress.JPG`), animated cleanly via Godot `Skeleton2D` cutout paper-doll rigs.
  - **Soul:** *Mother 3*-class emotional warmth, expressive animation, witty speech/emote bubbles, heartfelt writing, and tactile neighborhood detail.
  - **Readability Split:** Overworld rig highlights Jusselia's unmistakable curly silhouette, round bronze glasses, warm expression, and modular outfit (`V1` crewneck+pack / `V3` red sunflower dress); dialogue portraits provide intimate high-resolution reactions.

---

## 2. Protagonist & Companion Canon

### Jusselia Molina (Protagonist)
- **Identity:** Second-year CUNY School of Law student (2L) living in Jackson Heights, Queens.
- **Home Address (Canon Anchor):** `32-66 80th St, Apt 4B` (home hub floorplan tracked in `docs/IDEAS_BACKLOG.md` for later scheduling).
- **Modular Paper-Doll Wardrobe Rig (`game/assets/sprites/jusselia_modular/`):**
  - **`V1` (Everyday Campus/Clinic):** Black crewneck sweater + olive backpack.
  - **`V3` (Sunflower Dress):** Red embroidered sunflower dress.
  - **Phased Rollout:**
    - **Slice 1:** Dev preview toggle between `V1` and `V3` to verify silhouette readability and modular paper-doll layering on the block.
    - **Slice 4:** Production closet, Quick-Swap wardrobe menu, outfit-reactive banter, and lightweight non-pay-to-win flavor perks.
    - **Slice 5:** Save persistence of equipped wardrobe state across save/reload.

Following Director Josh's **2026-12-03 *Cozy Grove* Canon Pivot (`DJ-013`)**, author Jusselia's visual appearance and cutout `Skeleton2D` rig directly in the hand-inked watercolor aesthetic of [docs/COZY_GROVE_ART_DIRECTION.md](COZY_GROVE_ART_DIRECTION.md), grounded in her approved `V1` and `V3` character turnarounds (`05_target_character_v1_backpack.JPG`, `07_target_character_v3_red_dress.JPG`). Earlier pixel-art and painterly prototypes remain preserved under `proofs/slice1/` as historical R&D.

### Spencer (Companion)
- **Identity:** Fluffy light-brown poodle/doodle, Jusselia's loyal companion.
- **Phased Role:**
  - **Slice 1–4:** Framing/reference continuity as needed, without premature party systems.
  - **Slice 5:** Full party member following in single file behind Jusselia, joining battles, and bringing *Mother 3* Boney-style comic relief and heart.
  - **Slice 7:** Rides in the **Citi Bike front basket** during neighborhood bike travel (locked indoors).

---

## 3. Geography, Real Places vs. Game Fiction & Slice 1 Bounds

### Grounding & Ethics Rule
- **Private Project Scope:** Uses real Jackson Heights locations, streets, and landmark names paired with **fictionalized case villains, victims/neighbors, witnesses, legal scenarios, and shop prices**.
- **Attribution & Provenance:** Every real geographic dataset, photo, and open-source asset carries dated provenance and license records in `data_reference/manifest_checksums.json` and future game credits (Slice 8).

### Slice 1 Geographic Lock (37th Ave & 78th St)
- **Anchor Door:** **`78-02 37th Ave` US Post Office** front door (`OSM way/280533570`) and its real **south blockfront** on 37th Avenue.
- **Neighboring Façades:** Select **two real neighboring façades** visible on the short walk **strictly from dated street photos and mapped entrances**.
  - **Explicit Guardrail:** Do **NOT** assume Lety Bakery or K & L Deli sit immediately next door on that frontage (`corridor_buildings_gis.json` places K & L Deli at `76-01` and Lety Bakery on the 77th block — verify every Slice 1 building strictly against dated street photos and mapped entrances before art lock).
  - **Current Gap:** Dated street photos of `78-02 37th Ave` and its immediate south blockfront neighbors are missing from Inputs 1–3 (`data_reference/photos/MISSING_PHOTOS_REPORT.md`) and must be supplied before Slice 1 building art lock (`DG-01`).
- **Scope & Pacing:** Short **~3-minute walk**, **1 usable door** (`78-02` Post Office interior). Any deliberate geographic compression for pacing must be explicitly flagged to Director Josh before Slice 1 review.
- **Transit & Street Canon:**
  - **Q66 Bus & 78th St:** Strictly routed on **Northern Blvd** (never invent Q66 stops on unrelated avenues).
  - **Fictional Notario Storefront:** Must have a **strictly fictional name and distinct storefront**, clearly separate from all real Jackson Heights businesses.

### Reserved Future Layer Tag
- **`"world_layer"` map tag:** Reserved in map metadata from Phase 0 onward (default `"present_queens"`) to cleanly support an optional future **Underworld / Historical Time-Travel layer** in v2.0+ without breaking early room/street data.

---

## Opening playable route: Post Office to Roosevelt Avenue

Jusselia collects long-awaited, heavily redacted records at the Post Office. A clue leads her to the fictional upstairs Solange’s Spa via her chosen tree-lined walk down 77th Street and east beneath the 7 train. The passage from bright sun and rail shadows to grey light sets the mood before she goes upstairs. Her wider investigation eventually leads to S-WORK Legal. The exact clue, the upstairs reveal and the relationship to Case #1 remain open. [Director’s coverage and opening route brief](DIGITAL_TWIN_AND_OPENING_ROUTE_2026-12-13.md).

## 4. Case #1 Canon — The $1,500 Notario Ring (Preventive Legal Aid)

- **Stakes & Timing:** **$1,500** at stake. The neighbor is intercepted **BEFORE** purchasing a money order or mailing payment.
- **Core Evidence:**
  - The scammer's **written demand** (what was promised and demanded).
  - Discoverable evidence showing the fictional provider's **lack of legal authorization / accreditation** to practice immigration or legal representation.
- **Legal Knowledge Card (Exact Statutory Pairing):**
  - **NY Judiciary Law § 478** (Practicing or appearing as attorney-at-law without being admitted and registered — unauthorized practice of law).
  - **NY General Business Law § 460-d** (Prohibitions for immigrant assistance service providers — e.g., giving legal advice, falsely implying attorney/accredited status, or misrepresenting outcomes).
  - **Distinction Taught:** Legal advice/representation vs. strictly clerical assistance (typing/translating exact client-supplied facts without legal judgment).
- **Strict Inference Rule (Open Corkboard — Slice 2):**
  - Player must prove **all three**: (1) the provider's **claim**, (2) the promised **legal service**, and (3) **lack of authority**.
  - **Price alone fails.** Guessing without all required evidence or presenting an unsupported accusation fails cleanly and invites narrower reasoning.
- **Supervising Clinic Review Status:**
  - **PENDING** — Legal copy and educational framing must remain marked **`PENDING`** until an actual supervising clinic reviewer name and review date exist (`DG-03`).
- **Outcome & Slice 6 Cellar Canon:**
  - Supervised clinic intake + concrete street outcome helping the neighbor avoid the `$1,500` loss.
  - **Slice 6 Cellar:** The building superintendent's key grants **room access only** (no unauthorized break-in or blanket search); inside, recoverable records yield a **redacted ledger extract** released appropriately to the **supervising clinic**.

---

## 5. Core RPG Systems & Production Progression

- **Open Corkboard (Slice 2):** Free-order clue discovery with strict logical validation (no automatic two-clue shortcut).
- **Rolling Resolve Battles (Slice 3):** Turn-based encounter with rolling health/Resolve digits and four core commands:
  1. **`Pushback`** (direct conversational/composure challenge)
  2. **`Cite Law`** (argument powered by verified Case Board statutes & evidence)
  3. **`Queens Power`** (neighborhood solidarity / *Mother 3*-inspired special skills)
  4. **`Bag`** (neighborhood snacks, tea, and clinic notes from Backpack)
- **Economy & Local Shops (Slice 4):** Caretaking cash (errands, odd jobs, clinic stipend flavor), local Jackson Heights shops with fictionalized game prices, healing at benches/cafés, and Jusselia's wardrobe closet.
- **Party & Persistence (Slice 5):** Spencer joins as full party member + comic relief; **classic in-world Save Spots Only** (e.g., payphones / clinic desk — no arbitrary save-scumming anywhere) with versioned saves storing party order, location, clues, items, money, Resolve, and wardrobe state.
- **Rescoped v1.0 vs. v2.0+ (Slices 7–8 & Beyond):**
  - **v1.0 (Episode 1):** Focused on the **Jackson Heights core** (seamless streets, Citi Bike with Spencer in basket, Q66 on Northern Blvd, BGM/SFX, title/credits, and Case #1 complete loop).
  - **v2.0+ (Long-Term):** Expands to **East Elmhurst, Corona, 3–4 blocks south/SW/SE of Roosevelt Ave**, additional cases, Apt 4B home hub, and optional `"world_layer"` exploration.
- **5 Mother 3 Hooks Reserved Gradually:**
  1. Expressive character emotes & snappy overworld personality (Slices 1–2)
  2. Rolling Resolve / HP meter tension in legal & street encounters (Slice 3)
  3. Quirky neighborhood flavor & shop banter (Slice 4)
  4. Faithful canine party companion with Boney-style comic relief (Slice 5)
  5. BGM/SFX rhythm, emotional heart, and title/credits presentation (Slice 8)

---

## 6. Studio Rules & Phased Tooling Discipline

- **Phase 0 State:** Empty Godot 4.7.2 2D shell (`game/`) + verified `data_reference/` + studio docs/station. **Zero gameplay code, zero plugin installs.**
- **Deferred Slice Tools (Remain UNINSTALLED in Phase 0):** `godot-ai`, `Phantom Camera 2D`, `Universal LPC`, `OpenPixel Mode 3`, `Sprite-stacking`, and `Animation Principles` are installed **only when their specific slice opens** and must be verified locally first (`DG-04`).
- **One Slice at a Time:** Only Josh approves slice gates in `state/studio-state.json` (currently `0 of 8` approved).
