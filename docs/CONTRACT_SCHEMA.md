# Lina Siete Stories — v2 Frozen Module Contract Schema

Status: **LOCKED** (Read this before creating or modifying any `v2/*.js` module).  
Purpose: Keep parallel task waves conflict-free with zero broken hookups, zero competing global names, and one unified save format.

---

## 1. Single Global Namespace Rule

- Use **`window.LS_*`** for all new shared registries and contracts.
- Legacy `window.Lina*` aliases (`LinaStoryCh1`, `LinaWeatherTime`, `LinaAudio`, `LinaCollectibles`, etc.) may remain temporarily only where `v2/engine.js` still calls them — **never invent new `window.Lina*` globals.**
- All asset and module paths must be **relative** (`assets/...`, `v2/...`, `world/...` — never leading `/`).

---

## 2. Shared Block Contract (`window.LS_BLOCKS.<id>`)

Every neighborhood block module (`v2/world_block*.js`) registers itself on `window.LS_BLOCKS` with these exact keys:

| Key | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | YES | Unique block ID matching `world/WORLD_MAP.json` (e.g., `post_office_ext`, `block4_lety`, `block7_roosevelt`). |
| `name` | `string` | YES | Human-readable display title (e.g., `"78-02 Post Office"`). |
| `address` | `string` | YES | Verified Jackson Heights address matching `world/WORLD_MAP.json`. |
| `w`, `h` | `number` | YES | World dimensions in logical pixels (`cols * tileSize`, `rows * tileSize`). |
| `tileSize` | `number` | YES | Always **`16`** (`16×16 px` logical tile grid). |
| `spawn` | `{ x, y, dir }` | YES | Guaranteed walkable spawn point clear of all solids (`pad = 7 px`). |
| `solids` | `Array<{ id, x, y, w, h }>` | YES | Axis-aligned wall/prop collision boxes in logical pixels. |
| `hotspots` | `Array<{ id, x, y, r, label, interior?, exit? }>` | YES | Interactive talk, clue, door, and exit triggers. |
| `npcs` | `Array<{ id, name, x, y, sprite? }>` | YES | NPC definitions (default `[]`). |
| `draw(g, elapsed)` | `function` | YES | Renders ground, buildings, props, and street details cleanly inside the block. |
| `drawInterior(g, elapsed)` | `function` | Optional | Renders enterable room interior (clipped strictly to room bounds). |
| `exitTo` | `{ blockId, x, y, dir }` | Optional | Edge/doorway transition target back to a neighboring block. |

*Legacy alias note:* Existing `block7_roosevelt` / `block8_northern` must expose `draw()` alongside `drawGround()` and add `name`, `address`, and `tileSize: 16`.

---

## 3. Shared Story Contract (`window.LS_STORY.chN`)

Every chapter module (`v2/story_ch*.js`) registers itself on `window.LS_STORY`:

| Key | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `CHAPTER_ID` | `string` | YES | e.g., `"ch1"`, `"ch2"`, `"ch3"`. |
| `TITLE` | `string` | YES | Chapter title matching `STORY_BIBLE.md`. |
| `ZONE` | `string` | YES | Primary `LS_BLOCKS` ID where the chapter begins. |
| `STEPS` | `Array<{ id, obj }>` | YES | Ordered steps with objective text for the top HUD bar. |
| `CLUES` | `Array<{ id, label, desc }>` | YES | Clue definitions unlocked as flags turn `true`. |
| `getObjective(flags)` | `function` | YES | Returns the next incomplete step's short objective string. |
| `handleHotspot(id, flags, setFlag, openDialog)` | `function` | YES | Handles interaction, sets `flags[stepId] = true`, opens dialogue, returns `true` if handled. |

- **Flag naming:** `<chapterId>_<shortName>` (lowercase snake_case, e.g., `c1_mailbox`, `c1_clerk`, `c2_mango`, `c3_bench`).

---

## 4. Unified Save Envelope (`lina_siete_v2_save`)

Store and export/import **all** player progress under **one** `localStorage` key (`lina_siete_v2_save`) so 1-tap `EXPORT` / `IMPORT` never drops settings, time of day, or collectibles:

```json
{
  "version": 2,
  "savedAt": "2026-12-23T00:00:00.000Z",
  "zone": "hero_37th",
  "mode": "exterior",
  "x": 472,
  "y": 170,
  "dir": 0,
  "speed2x": false,
  "storyFlags": {},
  "timePhase": "day",
  "audioMuted": false,
  "collectibles": []
}
```
