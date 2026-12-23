# Lina Siete Stories — Cloud Studio Rules & Architecture

This file is the single source of truth for **all** agents working on `jcnyc90/lina-siete-stories`. Read this together with `docs/CONTRACT_SCHEMA.md`, `docs/ART_BRIEF.md`, `assets/SPRITE_SPEC.md`, and `V2_BLUEPRINT.md` before editing any file.

## 1. Active Build & Locked Architecture
- **Active playable build:** **`v2.html` + `v2/*.js`** (clean modular `16×16 px` SNES tile-grid RPG with `image-rendering: pixelated; imageSmoothingEnabled = false`).
- **Frozen reference sandbox:** `earthbound.html` (kept untouched as the full-neighborhood map reference while `v2` expands block by block).
- **Live status tracker:** `board.html` (must reflect honest Pass/Fail/Building status — never fake `QA ✓` badges).
- **World data backbone:** `world/WORLD_MAP.json` is the **authoritative source for verified addresses and signs**. `world/queens_twin.json` is kept untouched as a neighborhood street/block blueprint (note: its `places` list retains older swapped addresses — always trust `WORLD_MAP.json`).
- **Retired approaches (do NOT revive):** Pre-pivot 720p painterly Hub (`js/engine.js`, `bg_*.jpg`, `hero_*.jpg`, `tex_*.jpg`), dead `world/scenes.json`, and 3D prototypes.

## 2. Locked References (Read Before Every Task)
- **Module & save contract:** `docs/CONTRACT_SCHEMA.md` (`window.LS_BLOCKS.<id>`, `window.LS_STORY.chN`, single `window.LS_*` prefix, unified `lina_siete_v2_save` envelope)
- **Environment art brief:** `docs/ART_BRIEF.md` (Eastward/Stardew-tier NYC brick, dappled shadows, fire escapes, stoops, yellow ADA curb ramps, storm drains, parked cars, pigeons, green USPS relay box; **stop generating Python stand-in sprites**)
- **Character sprite spec:** `assets/SPRITE_SPEC.md` (Jusselia `96×144` / `32×48` cells, dark charcoal zip hoodie + olive backpack + dark square glasses + big wavy hair + black/white sneakers; Spencer `84×72` / `28×24` cells, golden-tan doodle + purple collar; **live curved purple leash** anchored in code)
- **Rebuild blueprint:** `V2_BLUEPRINT.md`
- **Story arc:** `STORY_BIBLE.md`

## 3. Strict Project Isolation & Communication
- Keep **Lina Siete Stories** completely isolated from all other studio or neighborhood projects. Never leak external project names, acronyms, or files into filenames, titles, code, comments, or UI copy.
- Communicate in plain, jargon-free English for the Creative Director. Format all URLs as clickable Markdown hyperlinks.
- **Relative asset paths only:** Always use `assets/...`, `v2/...`, `world/...` — never leading `/`.

## 4. Fast Zero-Drift Sprite & QA Rules
- **3 drawn rows only:** Down (front), Up (back), Side-Right — **mirror Right ↔ Left in code** (`ctx.scale(-1, 1)`).
- **2–3 frame walk loops** on fixed pixel grids (`32×48` adults, `28×24` Spencer) with locked `bottom - 2 px` baselines and **0% semi-transparent edge pixels**.
- **Geography & signage accuracy:** Every street name, address, crosswalk, and landmark sign must match `world/WORLD_MAP.json`.
- **Single-purpose task waves:** Run parallel work in safe waves of **5–10 tasks** that strictly follow `docs/CONTRACT_SCHEMA.md`.
- **Automated checks:** Run `node --check` on every `.js` file, verify PNG dimensions/colors/alpha, and test `?qa=bot` end-to-end on `390×844` portrait phone view.

## 5. Google Drive Auto-Sync Bridge & Token Expiration
- Root sync folder `lina-siete-sync`: ID `1jKHqcOeaD1QPoHmJhm9fDX9Z5OzKzkla`
- Subfolders: `assets` (`1mdPd61_p4BllAXB2lxpXEPV3n0mzcTRz`), `world` (`1eCSUG2aiUZ7_VUResrg8YahwQ8SeikVg`), `js` (`1CfxDYQiryhwhBKKO9pq-1m2rePqrHM8I`), `v2` (`1jmvLbovwHIW4SgPz-WY5OhpIBQ7ut8sA`), `docs` (`1MbUUGUbXaOOydceZgT7-lYXGNHYEMzZ-`)
- Archive destination (User Root Drive): ID `0AGBoIeJ1TATJUk9PVA`
- **Upload rule:** Upload HTML/JS/JSON/MD/PNG with `base64_content="file:///..."`, `text_content=""`, and `mime_type="application/octet-stream"` (raw binary) so Drive never converts code or Markdown into Google Docs.
- **Archive-before-overwrite:** Move any replaced file to `0AGBoIeJ1TATJUk9PVA` and append `_old` before uploading its replacement. Never leave duplicate filenames in `lina-siete-sync`.
- **Sync token expiration:** Fine-grained GitHub PAT `lina-siete-drive-sync` expires **`2027-03-16`**. Rotate it in Apps Script Properties (`GITHUB_TOKEN`) before early March 2027.
- After uploading updates, remind the Creative Director to tap their **Sync Lina Siete** bookmark (or wait for the 5-minute trigger) to push live.
