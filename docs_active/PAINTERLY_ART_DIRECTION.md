# Lina Siete Painterly Art Direction

> Josh requested gameplay-first review on December 4, 2026 (DJ-015). Use controllable prototypes to judge movement, camera, readability and interaction before further art commitments. The DJ-027 movement test is in `proofs/slice1/native_walk_test/`.

> **Current art direction (DJ-027).** Josh approved the warm-lit oblique pixel art of DJ-027 and closed DJ-014 on December 5, 2026. Use the 35 × 69 red-dress Jusselia, the 384 × 216 native street grid and integer nearest-neighbor display. The four-direction walk is the next motion review. [Approved street](../proofs/slice1/native_ruler_street_slice/native_ruler_playing_size.png)
> The painterly specifications below document the earlier V3 prototype.

Josh selected the full-body V3 Jusselia on 2026-12-03. Use her as the visual master for the cast and the starting point for a world that feels painted on the same pixel grid. The [78-02 Post Office look test](../proofs/slice1/painterly_world/post_office_1x.png) shows an initial street treatment around that exact character.

## Jusselia's visual master

[Approved full-body V3 PNG](../proofs/slice1/v3_astra_idle/portrait_continuation.png) · [Original dialogue portrait](../game/assets/portraits/jusselia_v3_portrait.png) · [Editable continuation source](../proofs/slice1/v3_astra_idle/extend_portrait.py)

- **Identity.** Keep the face shape, slight left turn, gentle expression, round bronze glasses, and distinct jet-black curls with slate highlights. Place highlights in connected locks and use warm stepped shades across the brow, cheeks, jaw, and arms.
- **V3 silhouette.** Crimson sunflower dress, short cap sleeves, relaxed elbows, A-line hem, bare calves, and low warm-brown flats. The yellow embroidery and visible sunflower stud are the bright accents.
- **Wardrobe.** The prior V3 sprite experiments are superseded as appearance references. The [V1 campus and clinic outfit proof](../proofs/slice1/v1_painterly/portrait_continuation_v1.png) carries the exact approved V1 portrait into a black crewneck, olive pack, joggers, boots, and gold hoop. It shares the V3 master’s 64×186 canvas and foot anchor `(32, 186)`. Review the outfits [side by side at 1× and 4×](../proofs/slice1/v1_painterly/wardrobe_comparison.png) and [V1 in the same Godot scene](../proofs/slice1/v1_painterly/post_office_1x.png).
- **Source.** The 64×186 RGBA master contains the approved 64×64 dialogue portrait pixel-for-pixel in rows 0–63. Its visible bounds are `(3, 0, 61, 185)`, with right and bottom exclusive. The look test uses local foot anchor `(32, 186)`. Master PNG SHA-256 is `cfab30bb676245e610ba0dd2838b0e3df66a4b43a587354e3d74f87834952eb1`.

## Apply the style across the game

Use light and shadow to describe volume. Build large connected shapes first, then add small marks for features, seams, and texture. Use dark accents around the eyes, between locks, and at contact points. Let materials supply the color of most edges. The first outdoor lighting study uses warm light from upper left, cool shadows, and lower contrast in the distance.

| Asset | What to carry forward |
| --- | --- |
| Other people and outfits | Start with a portrait and a full-body pose. Record distinctive facial landmarks, hair silhouette, posture, and one or two clothing accents. Keep each character's own complexion and proportions. Check the same face, sleeve, and hand positions across directions before committing animation. |
| Spencer, animals, and creatures | Use coherent fur or surface masses, a clean silhouette at play size, and distinct poses. Register the stance on the ground plane and use a short contact shadow to show weight. |
| Buildings, entrances, roofs, and interiors | Ground recognizable real places in dated photos and mapped entrances. Shade top, face, and side planes with different values. Age stone and brick in patches. Use stronger contrast at handles, stairs, and usable thresholds. Carry the same material families indoors while changing the light. |
| Pavement, flooring, curbs, and streets | Lay out slabs, grout, board seams, and curbs according to the view and the player's route. Favor quiet ground colors and intermittent wear. Set every door, ramp, step, and change of surface against the character's feet. |
| Sky, distance, and weather | Use quiet color bands and broad connected cloud shapes. Lower contrast and saturation with distance. Wet weather makes darker stone and short reflections. Evening moves the warm light to windows and fixtures. |
| Trees, gardens, and street props | Group leaves into shaded boughs and add a few light clusters. Use ground contacts for trunks, bins, benches, signs, and planters. Small marks and hardware show the material. Reserve the crispest local accents for things the player can use. |
| Dialogue, case UI, icons, and effects | Keep dialogue portraits in their own native UI layer. Use warm paper, ink, brass, and muted slate where appropriate, with clear text contrast. Draw highlights, emotes, hit flashes, and weather on the native grid with short readable silhouettes. |
| Other streets, neighborhoods, and world layers | Reuse the grid, perspective, and shading rules. Give each place its own architecture, paving, vegetation, and lighting from its references. Use a deliberate lighting and palette pass to distinguish historical or underground settings. |

The current proof pairs warm face lights and red `#CC2234` with muted brick around `#956254`, limestone `#D2BD98`, sidewalk `#C1B095`, sky `#91AEBC`, and foliage around `#64744D`. Treat these colors as material examples from the test. Adjust each ramp to its material, light, and local references.

## Asset record and review

Keep a small record alongside each source drawing with the following fields.

- **References.** Approved visual master, turnaround or dated site photos, source rights and provenance, and the specific traits the drawing needs to preserve.
- **Technical registration.** Source and export paths, canvas size, visible bounds, native pixel grid, foot or ground anchor, facing directions, and any important asymmetry. Record the door and collision footprints for usable buildings.
- **Paint and motion.** Material color ramps, direction of light, key contours, layers for occlusion, and a few poses that establish the weight shift. Reuse the approved head and body landmarks across wardrobe. Review contact, passing, and opposite contact before drawing a complete sheet.
- **Proof.** Native 1× in a real scene and a nearest-neighbor 4× crop. Check the face and garment reads, foot contact, correct scale against a doorway or prop, sorting, and the approach to an interactive element. Keep the selected source and the review together for the next artist or builder.

## Game scale and adoption

The look test places the approved master at scale `(1, 1)` in a **1152×648 logical viewport**. The new facade and pavement were drawn on that grid. The sprite occupies 185 visible rows, about 29% of the frame height, for a tighter street view. Use nearest filtering, integer display steps, and snapped positions. Ground anchors drive Y-sort and collision so art detail and gameplay footprint can evolve together.

The [current Slice 1 runtime spec](SLICE_1_PIXEL_SPEC.md) uses 384×216 and a 32×48 wardrobe frame. Literal use of the approved source at that density would occupy about 86% of the viewport height. A production cutover calls for a shared density decision across character frames, doors, buildings, props, and ground art. The 1152×648 look test is the first review unit for that decision.

After the look and camera review, prove a short block walk and the 78-02 doorway in this style with V3 contact and passing poses. Check occlusion, prompt range, return position, and M4 frame time in the same build. Then reuse the accepted density and registration for V1, the remaining views, and additional assets.

## Post Office reference

The study uses the main entrance photo dated 2019-11-22 for the pale pediment, brick opening, arched fanlight and eagle, fluted columns, and white double doors with diagonal muntins. Use the dated southwest façade photo and mapped `78-02 37th Ave` doorway (`OSM way/280533570`) for block context. The ramp placement follows the existing Slice 1 layout. The composition is a cropped art study of the entry. Use the full dated sources and mapped footprints for production geometry.

- `data_reference/photos/78-02_37th_Ave_po_03_main_entrance_2019-11-22.jpg`
- `data_reference/photos/78-02_37th_Ave_po_01_facade_sw_2019-11-22.jpg`

## Locked painterly originals

Josh locked both wardrobe treatments on 2026-12-03. The source snapshot is `main` at `de288383befb4edb049f0d5a9b2e711e12e78fd7`. For each outfit the painter constructed the lower body directly on a transparent 64×186 RGBA grid, carrying waist and sleeve contours and matching the existing skin and cloth ramps. The final operation pastes the entire original 64×64 RGBA dialogue bust at (0,0), including transparent pixels. There is no resampling. The exclusive foot anchor is (32,186) for both. In V1 preserve the hoop, olive backpack and straps, black crewneck, joggers and boots. In V3 preserve the sunflower stud and embroidery, short sleeves and brown flats. Retain the face turn, round frames and connected black curls in both.

| Source or deliverable | Opaque/nonzero-alpha bounds (right, bottom exclusive) | File SHA-256 |
| --- | --- | --- |
| `game/assets/portraits/jusselia_v1_portrait.png` | (5,0,58,64) | `af2fac04963867616ba2110513107641abe68b09ddd8a009bb49586e5a1cb999` |
| `proofs/slice1/v1_painterly/portrait_continuation_v1.png` | (2,0,63,185) | `fbf4e539f741d6b9e316c2e3cab11197477a9192f9aa6c3858936ece98b670cf` |
| `proofs/slice1/v1_painterly/extend_portrait.py` | drawing source | `b8b3b5a1f0866deba689b72cf02cc229061aa7959862d0a593c26b20d147251f` |
| `game/assets/portraits/jusselia_v3_portrait.png` | (5,0,58,64) | `bbbaccbab457333046dde0223de696cb62b23952d2e4df7fb6bf75ca6b1a3ad9` |
| `proofs/slice1/v3_astra_idle/portrait_continuation.png` | (3,0,61,185) | `cfab30bb676245e610ba0dd2838b0e3df66a4b43a587354e3d74f87834952eb1` |
| `proofs/slice1/v3_astra_idle/extend_portrait.py` | drawing source | `bfa82cde9cfabbfa778a83bc415e497bfd78b69c041e7b87364b63c5e527dd3a` |

Rebuild in scratch from the locked snapshot. Run from the repository root with Pillow available.

```sh
scratch=$(mktemp -d)
git archive de288383befb4edb049f0d5a9b2e711e12e78fd7 game/assets/portraits proofs/slice1/v1_painterly proofs/slice1/v3_astra_idle | tar -x -C "$scratch"
python3 "$scratch/proofs/slice1/v1_painterly/extend_portrait.py"
python3 "$scratch/proofs/slice1/v3_astra_idle/extend_portrait.py"
shasum -a 256 "$scratch/proofs/slice1/v1_painterly/portrait_continuation_v1.png" "$scratch/proofs/slice1/v3_astra_idle/portrait_continuation.png"
```

Check both output digests against the table. The [V1 1× capture](../proofs/slice1/v1_painterly/post_office_1x.png), [V3 1× capture](../proofs/slice1/painterly_world/post_office_1x.png), [both outfits at 1× and 4×](../proofs/slice1/v1_painterly/wardrobe_comparison.png) and [V3 street detail at 4×](../proofs/slice1/painterly_world/detail_4x.png) preserve the review framing. Both captures use a 1152×648 proof viewport with street foot anchor (785,570). The production viewport and animation treatment await Josh’s review of the red-dress pixel studies at this doorway.

## Red-dress pixel studies at the Post Office

Astra drew three alternatives from the locked V3 appearance. The [street comparison](../proofs/slice1/red_dress_pixel_study/street_comparison.png) keeps the same doorway and camera footprint. The [character comparison](../proofs/slice1/red_dress_pixel_study/character_comparison.png) shows the relative head size, neckline, glasses and skirt motifs. Treat 30%, 50% and 70% as distances from the painterly master, measured by visual judgment.

| Study | Native street and cel | Character and neighborhood treatment |
| --- | --- | --- |
| 30% | 768×432, 48×124 | Adult proportions, soft curls and detailed embroidery. Continuous brick courses and dense canopy marks. |
| 50% | 576×324, 40×93 | Larger face, selected outlines and broader folds. Broken mortar lines, fewer sash divisions and larger leaf clusters. |
| 70% | 384×216, 32×58 | Compact stance, large head, single-pixel pupils and two gold skirt motifs. Stepped tree crowns, grouped brick marks, short inscription and broad pavement slabs. |

Production density remains open. Resume with Josh’s preferred treatment or combination of character and street traits. Use that choice for a short walk and return through the 78-02 doorway. The [study handoff](../proofs/slice1/red_dress_pixel_study/README.md) links all transparent cels, real Godot captures, 4× details, native drawing sources and reproduction commands.
