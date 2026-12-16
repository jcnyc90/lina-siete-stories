# Lina Siete Stories — Cloud Studio Rules & Architecture

This file is the shared constitution for **all** agents working on `jcnyc90/lina-siete-stories` (Antigravity Remote Agents, Gemini via `lina-siete-sync`, and OpenCode backup runs). Read this before creating or modifying any scene, sprite, or script.

## 1. World Design Philosophy: Hub + Hero Landmarks
- **Do NOT build Jackson Heights street-by-street.**
- Build **10–15 curated Hero Screens** connected by an interactive neighborhood map (`world/WORLD_MAP.json`) and smooth screen-by-screen transitions.
- Every Hero Screen uses the **Flat Horizontal 3/4 Oblique** camera angle (sidewalk, curb, and rooflines run level left-to-right — never angled/isometric, never stitched multi-panorama collages).

## 2. Geography Accuracy Rule (Hard Gate)
- `world/WORLD_MAP.json` is the single source of truth for addresses, intersections, and West/East/Interior neighbors.
- **No Street Sign Without a Street:** Never render a cross-street sign (e.g., `78 ST` or `79 ST`) unless that actual cross-street, curb cut, and NYC crosswalk are visibly rendered at that exact corner of the frame.
- Every scene must match the real-world left-to-right orientation of its Jackson Heights address.

## 3. Universal Scale & Proportion Ruler (720p Canvas)
All scenes and sprites share one locked height ruler on the `1280×720` stage:
- **Adult human (Jusselia / NPCs):** `112–116 px` tall (`assets/jusselia_painted_walk.png` is `84×122` per frame, character height `114 px`).
- **Standard doorway:** `~140–155 px` tall.
- **Park / Post Office bench seat:** `~40–45 px` off the sidewalk.
- **Style lock:** Painterly 2.5D pixel-art with dark plum-charcoal (`#392E40`) outlines, warm golden-hour amber sunlight, and soft lavender-slate shadows.

## 4. The 4-Layer Living-World Standard
Every exterior scene is rendered by the shared reusable engine (`js/engine.js`) from data in `world/scenes.json` and automatically includes:
1. **Painted Base Layer:** Seamless `1280×720` flat 3/4 background plate (character-free).
2. **Animated Life Layer:** Wind-blown drifting autumn leaves, golden-hour sunbeams, footstep dust puffs, and ambient life.
3. **Interactive & Depth Layer:** Matched-scale Jusselia sprite, grounded shadows, typewriter dialogue with portraits, and optional foreground occlusion props.
4. **Audio Layer:** Toggleable procedural Web Audio ambiance, soft footsteps, and dialogue blips (100% free, zero heavy audio files).

## 5. Pre-Publish Visual QA Gate
Before pushing any new scene or sprite to `main`:
- Verify **zero people** are baked into background plates.
- Verify **street signs match visible intersections** per `world/WORLD_MAP.json`.
- Verify **transparent sprites** have zero background fringe or missing interior pixels.
- Verify **relative paths only** (no leading `/`) so GitHub Pages at `/lina-siete-stories/` loads cleanly.

## 6. Multi-Agent Relay Rule
- **Pass the baton:** Never run Antigravity and Gemini on the same file at the same minute.
- Always update `world/WORLD_MAP.json` status (`planned` → `art_qa` → `live`) so `board.html` stays accurate automatically.
