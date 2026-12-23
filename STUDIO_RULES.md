# Lina Siete Stories — Cloud Studio Rules & Architecture

This file is the single source of truth for **all** agents working on `jcnyc90/lina-siete-stories` (Antigravity Remote Agents, Gemini via `lina-siete-sync`, and OpenCode backup runs). Read this before editing any scene, sprite, map data, or script.

## 1. Active Build & Locked Architecture (Dec 16+ Pivot)
- **Active playable build:** `earthbound.html` (`https://jcnyc90.github.io/lina-siete-stories/earthbound.html`)
- **Visual & camera standard:** True **16-bit SNES EarthBound 2.5D oblique pixel-art open world** with crisp nearest-neighbor scaling (`image-rendering: pixelated; imageSmoothingEnabled = false`).
- **Core UX:** One continuous, seamless scrolling Jackson Heights open world — walk up and down real avenues and cross-streets with no map-menu click transitions, **1X / 2X walking speed toggle** (`#speed-btn`), interactive Town Map + warp modal, enterable interiors, Web Audio synth SFX/BGM, and party-chain followers.
- **World data backbone:** `world/queens_twin.json` (18,182 Jackson Heights buildings, 1,275 streets, 26 parks, 40 places) paired with `world/WORLD_MAP.json` for landmarks, addresses, and signage rules.
- **Retired approaches (do NOT revive):** Older 720p painterly Hub + Hero Landmarks (`index.html`, `js/engine.js`) and 3D Three.js prototypes (`slice1_3d.html`, `build_world.py`, `slice1_37th_ave.glb`).

## 2. Project Isolation (Hard Gate)
- Keep **Lina Siete Stories** completely separate from `Paseo Studio` (Godot) and `Travers Park Chronicles` (`tpc`).
- **Never** include "Paseo", "TPC", or "Travers Park Chronicles" in filenames, titles, code, comments, or UI copy.
- Communicate in plain, jargon-free English for the Creative Director. Format all URLs as clickable Markdown hyperlinks.

## 3. Fast Zero-Drift 4-Direction Pixel-Art Rulebook
Follow these rules for Jusselia, Spencer, and every future NPC so character art never stalls:
- **3 drawn rows only:** Down (front), Up (back), and Side (right). **Mirror Right ↔ Left in code** (`ctx.scale(-1, 1)`) so both sides match perfectly with zero extra drawing.
- **Compact 2–3 frame walk loops:** Idle + stride A + stride B (or 2-frame bob/step). No 4-frame bloat.
- **Fixed logical pixel grid:** Small crisp 16-bit cells (e.g., `32×48` logical pixels for adults, `28×24` for Spencer) aligned cleanly to the ground baseline.
- **Strict silhouette & palette lock:** Keep crossbody bags, glasses, hair volume, collars, and outfits anchored across every frame. Reject any frame where an accessory vanishes or jumps sides.
- **Hard ban on 8-direction frame-by-frame AI regeneration:** Never ask an image model to redraw 8 angles one frame at a time. Generate one clean turnaround sheet, mirror sides in code, and lock it.
- **Sprite transparency QA:** Verify clean RGBA alpha corners (`alpha = 0`) and zero fringe or missing interior outlines via visual inspection before uploading.

## 4. Workflow, Automated QA & Performance Rules
- **Tiny single-purpose jobs:** Scope each agent task to one focused deliverable (e.g., street trees only, one interior, or collision fixes on one corridor).
- **Automated wandering-bot tester:** Build and run a headless wandering bot that walks streets, corners, and doorways to catch stuck spots and bad colliders automatically.
- **Focused performance passes:** Run dedicated "make it faster" passes to cut load time and keep scrolling smooth on iPhone Safari.
- **Geography & signage accuracy (Hard Gate):** Every street name, address, crosswalk, and landmark sign must match `world/WORLD_MAP.json` and `world/queens_twin.json`. Never draw a cross-street sign where no cross-street exists.
- **Clean backgrounds & props:** Keep background plates character-free so players and NPCs animate independently.
- **Relative asset paths only:** Never use leading slashes (use `assets/...` and `world/...`, never `/assets/...`) so GitHub Pages subpath hosting never breaks.
- **Offline iPhone Safari save backup:** Support `localStorage` persistence plus 1-tap JSON save export/import and iOS PWA metadata as features mature.

## 5. Google Drive Auto-Sync Bridge & Token Expiration
- Root sync folder `lina-siete-sync`: ID `1jKHqcOeaD1QPoHmJhm9fDX9Z5OzKzkla`
- Subfolders: `assets` (`1mdPd61_p4BllAXB2lxpXEPV3n0mzcTRz`), `world` (`1eCSUG2aiUZ7_VUResrg8YahwQ8SeikVg`), `js` (`1CfxDYQiryhwhBKKO9pq-1m2rePqrHM8I`)
- Archive destination (User Root Drive): ID `0AGBoIeJ1TATJUk9PVA`
- **Upload rule:** Upload HTML/JS/JSON/MD with `base64_content="file:///..."`, `text_content=""`, and `mime_type="application/octet-stream"` (raw binary) so Drive never converts code or Markdown into Google Docs.
- **Archive-before-overwrite:** Move any replaced file to `0AGBoIeJ1TATJUk9PVA` and append `_old` before uploading its replacement. Never leave duplicate filenames in `lina-siete-sync`.
- **Sync token expiration:** Fine-grained GitHub PAT `lina-siete-drive-sync` expires **2027-03-16**. Rotate it in Script Properties (`GITHUB_TOKEN`) before that date.
- After uploading updates, remind the user to tap their **Sync Lina Siete** bookmark to push live.
