# Lina Siete Stories — Core Agent Rules (`AGENTS.md` / `GEMINI.md`)

**Authoritative Root:** `"/Users/computer/Desktop/Lina Siete Studio"` · **Approvals:** Director Josh only (`0 of 8` in `state/studio-state.json`; `DG-03` Clinic Review stays `PENDING`).
**Current Status & Logs:** Read `docs/AUDIT_STATUS.md`, `studio_data/relay_handoff.json` (`next_action`), `docs/WORLD_BUILDING_SYSTEM.md`, and `docs/DIRECTOR_COLLABORATION_LOG.md` before substantive work. Situational guides (Colab, quota failover, Wi-Fi board, interior rules, decision cards) live in `docs/AGENT_OPERATIONS_REFERENCE.md`.

## 1. Hard 5-Check Stop Gate (Before Any Street Art or Godot Build)
1. **Map & Compass Order:** Verify which side of the street the buildings sit on AND the true left-to-right order before generating art. On 37th Ave, P.S. 69Q (`77-02`), the Post Office (`78-02`), and Robert Morris (`79-02`) sit on the **SOUTH side** of 37th Ave, so looking straight at their front doors means **facing SOUTH** (East on the left, West on the right): `Robert Morris -> 79th St -> Post Office 1964 East Wing -> Post Office 1936 Main Entrance (+ right-side ADA ramp) -> 78th St -> P.S. 69Q`. Never guess compass orientation without checking building side-of-street first.
2. **Modular Layers Only (No Glued 16:9 Postcards):** Never build a connected scrolling street by placing independent 16:9 AI frames edge-to-edge. Build separate modular layers (`ground/`, `buildings/`, `intersections/`, `fg_props/`) on one continuous ground plane with one shared cross-street perspective and sliced Y-sort foreground props.
3. **Full-Size 1:1 Seam & Visual Check:** Open every rendered still and intersection join at full 1:1 size (and 4× detail where relevant) before reporting done—never judge seams from a zoomed-out thumbnail. Never generate sibling street plates with blind parallel text-only calls: lock each sibling plate to an approved visual reference and compare pixel block density, foliage texture, and sky treatment side-by-side against adjacent facades before Director review.
4. **NYC Street-Sign Check:** Verify exact NYC spelling (`37 AV`, `78 ST`, `79 ST`), blade angle parallel to the street it names, and real `ONE WAY` traffic arrows.
5. **Zero-Shortcut Gate:** Never skip a required architectural or layer step just to show a fast Godot result. If a build needs modular work first, stop and say so.

## 2. What We Are Building
- **Game:** *Lina Siete Stories*, a 2.5D oblique civic-law RPG in **Godot 4.7.2** (`game/`) set in Jackson Heights, Queens, starring **Jusselia** and **Spencer**. Tone (`DJ-022`): *Grounded Queens + EarthBound / Mother 3 Quirky Edge* (never "cozy").
- **Target (`DJ-032` Track A):** `1280 × 720` HD oblique with locked `2×` nearest-neighbor Mother 3 Jusselia (`64 × 106` px; `V3` chili-red dress default, `V1` Lavender Nuptse + Beats Solo 4 via `Tab`/`F2`). Anchored to `proofs/slice1/mother3_oblique_style_slice/street_source.png`, `docs/VISUAL_STYLE_ETHOS.md`, and `studio_data/eb_materials.json` (`8 px` single / `16 px` 2-course brick, warm plum/espresso outlines, golden-hour warmth).
- **Art Pipeline (`DJ-033`):** Use style-matched image generation anchored to approved plates and dated photos (`data_reference/photos/`). **Never** use code-drawn Python/Pillow buildings or visible street props, raw/base SDXL, `.polygon()` (zero exceptions), or unannotated `.ellipse()`.
- **Representative Reviews:** Never ask Josh to judge camera, scale, or street feel from unfinished placeholders, and never ask him to review code, JSON, hashes, or test logs. Speak to Josh in short, plain English sentences.

## 3. Hard Boundaries (Do Not Touch)
- **4 Strictly Read-Only Archives (zero writes, zero Git locks):**
  1. `"/Users/computer/Desktop/Game inspiration/Jackson_Heights_3D_Studio"`
  2. `"/Users/computer/Desktop/Game inspiration/Neighborhood Prototype (nbp)"`
  3. `"/Users/computer/Desktop/Lina Siete AI Studio "` *(trailing space)*
  4. `"/Users/computer/Documents/Codex/2026-12-02/jackson-heights-3d-studio/outputs/Lina Siete Studio"`
- **Protected State:** Never alter `game/`, canonical `data_reference/` (`419` areas, `12,502` footprints, `1,349` observations), `state/studio-state.json`, or approved source plates without explicit Director authorization. Zero paid APIs/billing; zero heavy local AI weights on the 16 GB M4 Mac.

## 4. Lock, Spec & Automated Verification
- **Single-Writer Lock:** Check `python3 scripts/writer_lock.py status`, acquire (`--writer <name> --phase <phase> --task <task>`), emit `scripts/production_activity.py` signals, update `docs/AUDIT_STATUS.md` + `studio_data/relay_handoff.json`, run `python3 scripts/export_readable_audit_mirror.py` once, and release the lock before ending.
- **Spec & Retry Cap:** Write a 5-bullet spec before editing any `.gd`/`.tscn`/`.gdshader` file. Cap debug retries at **3 attempts**, then stop and report the exact blocker.
- **Mandatory Automated Checks (run before handoff):**
  - `PYTHONDONTWRITEBYTECODE=1 python3 scripts/architecture_guard.py .`
  - `PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 scripts/art_lint.py` (plus `--build-dir <path>` on any new modular street build)
  - `PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/python3 -m unittest discover -s tests -v`
- **Shared Learning:** Keep `AGENTS.md` and `GEMINI.md` byte-identical. When Josh corrects a miss or a reusable workflow issue appears, the receiving agent appends a concise entry to `docs/DIRECTOR_COLLABORATION_LOG.md`.
