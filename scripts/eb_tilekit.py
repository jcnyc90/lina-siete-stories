"""Unified EarthBound Track A pixel material kit (`scripts/eb_tilekit.py`).

ONE integer pixel grid for the whole 3840x720 block: every brick course,
mortar joint, limestone block, window muntin, concrete slab, curb and leaf
cluster is generated here from `studio_data/eb_materials.json`, which is
sampled directly from Director Josh's `street_source.png` plate.

Hard rules encoded here:
  * 8px single brick courses (16px 2-course running-bond repeat), 16px brick length, reconciled to po_1280x720.png.
  * 1px-2px `#352630` plum-brown ink on every architectural silhouette/opening.
  * Ground plane is continuous concrete with 2:1 diagonal expansion joints, so
    no screen has its own sidewalk band and no seam line appears at y=565.
  * Organic art uses only `SHRUB`/`LOW_SHRUB` glyph stamps and real leaf-cluster
    crops lifted from `street_source.png`. Zero `polygon()` and zero `ellipse()`
    for trees, bushes, flowers, clouds or any organic prop.
  * Shading is flat fills + 1px checkerboard dither. No gradients, no LANCZOS.

This module is imported by `proofs/slice1/earthbound_3q_block/build_earthbound_world.py`
and is checked by `scripts/art_lint.py`.
"""
from __future__ import annotations

import json
from pathlib import Path
import math
import random
import sys

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT / 'scripts') not in sys.path:
    sys.path.insert(0, str(ROOT / 'scripts'))

import pixel_kit  # noqa: E402  (canonical SHRUB / LOW_SHRUB glyph stamps)
from street import GLYPHS, stamp  # noqa: E402

MATERIALS = json.loads((ROOT / 'studio_data' / 'eb_materials.json').read_text(encoding='utf-8'))
PAL = MATERIALS['palette']
GRID = MATERIALS['grid']
INK = MATERIALS['ink']['primary']

COURSE = GRID['brick_course_px']
LENGTH = GRID['brick_length_px']

# Extra accented glyphs (painted signs in Jackson Heights are bilingual).
GLYPHS = dict(GLYPHS)
GLYPHS['É'] = '699f999'
GLYPHS['Í'] = '7222227'


def rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def _rng(seed: int) -> random.Random:
    return random.Random(seed)


# --------------------------------------------------------------------------- #
# Flat shading helpers (no gradients, no antialiasing)
# --------------------------------------------------------------------------- #
def dither_rect(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int], c1: str, c2: str, phase: int = 0) -> None:
    """1px checkerboard between two flat tones — the only permitted shading blend."""
    x0, y0, x1, y1 = box
    a, b = rgb(c1), rgb(c2)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            d.point((x, y), a if (x + y + phase) % 2 == 0 else b)


def shade_band(img: Image.Image, box: tuple[int, int, int, int], tone: str, density: int = 2, phase: int = 0) -> None:
    """Dithered cool-lavender shadow band: density 1 = solid, 2/3/4 = sparser."""
    x0, y0, x1, y1 = box
    c = rgb(tone)
    px = img.load()
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if density == 1 or (x * 3 + y * 5 + phase) % density == 0:
                px[x, y] = c


def ink_rect(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int], width: int = 1) -> None:
    x0, y0, x1, y1 = box
    for i in range(width):
        d.rectangle((x0 + i, y0 + i, x1 - i, y1 - i), outline=rgb(INK))


# --------------------------------------------------------------------------- #
# Brick
# --------------------------------------------------------------------------- #
def brick_field(
    img: Image.Image,
    box: tuple[int, int, int, int],
    face: str = 'front',
    seed: int = 1,
    ink_border: bool = False,
) -> None:
    """Flat-front brick wall: 8px single courses (16px 2-course running bond), per-brick tone jitter."""
    p = PAL['brick_front' if face == 'front' else 'brick_side']
    mortar, hi = rgb(p['mortar']), rgb(p['highlight'])
    body = [rgb(c) for c in p['body']]
    light, dark, clinker = rgb(p['light']), rgb(p['dark']), rgb(p['clinker'])
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = box
    rng = _rng(seed)
    row = 0
    y = y0
    while y < y1:
        y2 = min(y + COURSE, y1)
        d.rectangle((x0, y, x1 - 1, y2 - 1), fill=mortar)
        if y2 - y >= 2:
            d.line((x0, y + 1, x1 - 1, y + 1), fill=hi)
        offset = (row % 2) * (LENGTH // 2)
        x = x0 - offset
        while x < x1:
            bx0, bx1 = max(x, x0), min(x + LENGTH - 2, x1 - 1)
            if bx1 >= bx0 and y2 - y >= 4:
                roll = rng.random()
                tone = body[rng.randrange(len(body))]
                if roll < 0.05:
                    tone = clinker
                elif roll < 0.12:
                    tone = light
                d.rectangle((bx0, y + 2, bx1, y2 - 2), fill=tone)
                d.line((bx0, y + 2, bx1, y + 2), fill=hi)
                if y2 - 2 > y + 2:
                    d.line((bx0, y2 - 1, bx1, y2 - 1), fill=dark)
            x += LENGTH
        row += 1
        y += COURSE
    if ink_border:
        ink_rect(d, box, 2)


def brick_side_wall(
    img: Image.Image,
    x_near: int,
    y_top: int,
    y_bottom: int,
    depth: int,
    seed: int = 2,
) -> None:
    """45-degree receding right cheek wall, sheared brick courses, dark side palette."""
    p = PAL['brick_side']
    mortar, hi = rgb(p['mortar']), rgb(p['highlight'])
    body = [rgb(c) for c in p['body']]
    light, dark, clinker = rgb(p['light']), rgb(p['dark']), rgb(p['clinker'])
    rng = _rng(seed)
    px = img.load()
    brick_tone: dict[tuple[int, int], tuple[int, int, int]] = {}
    for i in range(depth):
        x = x_near + i
        yt, yb = y_top - i, y_bottom - i
        for y in range(yt, yb):
            phase = (y + i) % COURSE
            if phase == 0:
                px[x, y] = mortar
            elif phase == 1:
                px[x, y] = hi
            elif phase == COURSE - 1:
                px[x, y] = dark
            else:
                key = (i // LENGTH, (y + i) // COURSE)
                tone = brick_tone.get(key)
                if tone is None:
                    roll = rng.random()
                    tone = clinker if roll < 0.05 else (light if roll < 0.12 else body[rng.randrange(len(body))])
                    brick_tone[key] = tone
                px[x, y] = tone
            if i % LENGTH == 0:
                px[x, y] = mortar
    d = ImageDraw.Draw(img)
    d.line((x_near, y_top, x_near, y_bottom - 1), fill=rgb(INK), width=2)
    d.line((x_near + depth - 1, y_top - depth + 1, x_near + depth - 1, y_bottom - depth), fill=rgb(INK), width=2)
    d.line((x_near, y_top, x_near + depth - 1, y_top - depth + 1), fill=rgb(INK), width=2)
    d.line((x_near, y_bottom - 1, x_near + depth - 1, y_bottom - depth), fill=rgb(INK), width=2)


def brick_diaper_band(img: Image.Image, box: tuple[int, int, int, int], seed: int = 9) -> None:
    """Robert Morris signature: soldier-course band with dark diaper lozenges."""
    x0, y0, x1, y1 = box
    brick_field(img, box, 'front', seed=seed)
    d = ImageDraw.Draw(img)
    dark = rgb(PAL['brick_front']['clinker'])
    step = 24
    for i in range(x0 + 6, x1, step):
        for k in range(6):
            d.point((i + k, y0 + 6 - k), dark)
            d.point((i + k, y0 + 6 + k), dark)
            d.point((i + 12 + k, y0 + 6 - k), dark)
            d.point((i + 12 + k, y0 + 6 + k), dark)
    d.line((x0, y0, x1 - 1, y0), fill=rgb(PAL['stone']['shade']))
    d.line((x0, y1 - 1, x1 - 1, y1 - 1), fill=rgb(INK))


# --------------------------------------------------------------------------- #
# Roofs (full roof planes, never a cut-off parapet)
# --------------------------------------------------------------------------- #
def flat_roof(
    img: Image.Image,
    x0: int,
    x1: int,
    eave_y: int,
    depth: int = 44,
    seed: int = 6,
    back_parapet: bool = True,
) -> None:
    """Flat slate roof deck receding up from the front parapet: courses + joints + vents."""
    r = PAL['roof']
    d = ImageDraw.Draw(img)
    deck_top = eave_y - depth
    d.rectangle((x0, deck_top, x1 - 1, eave_y - 1), fill=rgb(r['base']))
    # 6px slate courses, flat light/shadow edges, staggered vertical joints
    rng = _rng(seed)
    for i, y in enumerate(range(deck_top + 2, eave_y, 6)):
        d.line((x0, y, x1 - 1, y), fill=rgb(r['light']))
        d.line((x0, y + 5, x1 - 1, y + 5), fill=rgb(r['dark']))
        off = 0 if i % 2 == 0 else 7
        for x in range(x0 + off, x1, 14):
            d.line((x, y, x, y + 4), fill=rgb(r['dark']))
    # flat weathering patches (no gradient)
    for _ in range(max(2, (x1 - x0) // 180)):
        px = rng.randrange(x0 + 8, max(x0 + 9, x1 - 40))
        py = rng.randrange(deck_top + 4, max(deck_top + 5, eave_y - 8))
        d.rectangle((px, py, min(px + 26, x1 - 1), min(py + 6, eave_y - 1)), fill=rgb(r['dark']))
    # projecting back parapet cap reads the roof as a full plane
    if back_parapet:
        d.rectangle((x0, deck_top - 6, x1 - 1, deck_top - 1), fill=rgb(PAL['stone']['shade']))
        d.line((x0, deck_top - 6, x1 - 1, deck_top - 6), fill=rgb(INK), width=2)
        d.line((x0, deck_top - 1, x1 - 1, deck_top - 1), fill=rgb(INK))
    d.line((x0, eave_y - 1, x1 - 1, eave_y - 1), fill=rgb(INK), width=2)
    d.line((x0, deck_top, x0, eave_y - 1), fill=rgb(INK))


def roof_vent(img: Image.Image, x: int, y: int, w: int = 34, h: int = 18) -> None:
    """Flat metal roof vent / bulkhead head, drawn as stepped stacks (no ellipse)."""
    r = PAL['roof']
    d = ImageDraw.Draw(img)
    d.rectangle((x, y, x + w, y + h), fill=rgb(r['light']), outline=rgb(INK), width=2)
    d.rectangle((x + 4, y + 4, x + w - 4, y + h - 5), fill=rgb(r['dark']))
    for yy in range(y + 5, y + h - 5, 3):
        d.line((x + 5, yy, x + w - 5, yy), fill=rgb(r['light']))
    d.rectangle((x - 3, y - 5, x + w + 3, y - 1), fill=rgb(r['base']), outline=rgb(INK))
    d.line((x - 3, y - 3, x + w + 3, y - 3), fill=rgb(r['light']))


def water_tank(img: Image.Image, cx: int, base_y: int, w: int = 54, h: int = 62) -> None:
    """Classic NYC rooftop wooden water tank silhouette in flat EarthBound tones."""
    r, wd = PAL['roof'], PAL['wood']
    d = ImageDraw.Draw(img)
    x0, x1 = cx - w // 2, cx + w // 2
    top = base_y - h
    # legs + cross braces
    for lx in (x0 + 8, x1 - 10):
        d.rectangle((lx, base_y - 16, lx + 4, base_y), fill=rgb(wd['dark']), outline=rgb(INK))
    d.line((x0 + 8, base_y - 8, x1 - 6, base_y - 8), fill=rgb(wd['mid']))
    # tank body: flat vertical staves
    d.rectangle((x0, top + 10, x1, base_y - 16), fill=rgb(wd['mid']), outline=rgb(INK), width=2)
    for sx in range(x0 + 4, x1 - 2, 6):
        d.line((sx, top + 12, sx, base_y - 18), fill=rgb(wd['dark']))
    for yy in (top + 22, top + 38):
        d.line((x0 + 1, yy, x1 - 1, yy), fill=rgb(wd['light']))
        d.line((x0 + 1, yy + 1, x1 - 1, yy + 1), fill=rgb(wd['dark']))
    # stepped conical cap (row spans, no ellipse)
    rows = 10
    for i in range(rows):
        half = int(round((w // 2) * (1 - i / rows)))
        d.line((cx - half, top + i, cx + half, top + i), fill=rgb(wd['dark']))
    d.line((cx, top - 4, cx, top), fill=rgb(INK), width=2)


def side_wall_coping(img: Image.Image, x_near: int, y_top: int, depth: int) -> None:
    """4px stone coping riding the 45-degree top edge of a receding right cheek wall."""
    d = ImageDraw.Draw(img)
    for i in range(depth):
        x = x_near + i
        y = y_top - i
        d.line((x, y - 5, x, y - 1), fill=rgb(PAL['stone']['mid']))
        d.point((x, y - 5), rgb(PAL['stone']['hi']))
        d.point((x, y - 1), rgb(PAL['stone']['shade']))
    d.line((x_near, y_top - 6, x_near + depth - 1, y_top - 6 - depth + 1), fill=rgb(INK), width=2)
    d.line((x_near, y_top, x_near + depth - 1, y_top - depth), fill=rgb(INK), width=2)


def side_window(
    img: Image.Image,
    x_near: int,
    y_top_near: int,
    wall_depth: int = 32,
    h: int = 52,
) -> None:
    """Sash window painted onto a 45-degree receding cheek wall.

    Every strip is sheared by one pixel per column so the frame, glass, muntins and
    sill stay on the same oblique plane. Two diagonal muntins read like real sash bars.
    """
    st, gl = PAL['stone'], PAL['glass']
    d = ImageDraw.Draw(img)
    for i in range(wall_depth):
        x = x_near + i
        yt = y_top_near - i
        d.line((x, yt, x, yt + h - 1), fill=rgb(INK))
        d.line((x, yt + 2, x, yt + h - 3), fill=rgb(st['mid']))
        d.line((x, yt + 5, x, yt + h - 6), fill=rgb(gl['dark']))
        # flat sky reflection: upper band lighter, lower band deep
        d.line((x, yt + 6, x, yt + h // 2 - 2), fill=rgb(gl['mid']))
        d.line((x, yt + h // 2 + 1, x, yt + h - 7), fill=rgb(gl['deep']))
        # diagonal sash bars (two lights) + a diagonal sill shadow
        for f in (0.42, 0.68):
            d.point((x, yt + 4 + int((h - 9) * f)), rgb(st['hi']))
        d.point((x, yt + 7), rgb(gl['hi']))
    # center mullion (a true vertical in screen space) splitting the two lights
    mx = x_near + wall_depth // 2
    my = y_top_near - (mx - x_near)
    d.line((mx - 1, my + 5, mx - 1, my + h - 6), fill=rgb(st['hi']))
    d.line((mx, my + 5, mx, my + h - 6), fill=rgb(st['mid']))
    # outer stone frame + sill
    for edge in (x_near, x_near + wall_depth - 1):
        y = y_top_near - (edge - x_near)
        d.line((edge, y, edge, y + h - 1), fill=rgb(INK), width=2)
    d.line(
        (x_near, y_top_near - 3, x_near + wall_depth - 1, y_top_near - wall_depth - 2),
        fill=rgb(st['hi']),
        width=2,
    )
    d.line(
        (x_near, y_top_near + h, x_near + wall_depth - 1, y_top_near + h - wall_depth + 1),
        fill=rgb(st['hi']),
        width=2,
    )
    d.line(
        (x_near, y_top_near + h + 2, x_near + wall_depth - 1, y_top_near + h - wall_depth + 3),
        fill=rgb(INK),
        width=2,
    )


# --------------------------------------------------------------------------- #
# Stone / cornice
# --------------------------------------------------------------------------- #
def stone_panel(img: Image.Image, box: tuple[int, int, int, int], seed: int = 4, joints: bool = True) -> None:
    x0, y0, x1, y1 = box
    p = PAL['stone']
    d = ImageDraw.Draw(img)
    d.rectangle(box, fill=rgb(p['mid']))
    d.line((x0, y0, x1 - 1, y0), fill=rgb(p['hi']))
    d.line((x0, y1 - 1, x1 - 1, y1 - 1), fill=rgb(p['shade']))
    if joints:
        for y in range(y0 + 22, y1, 22):
            d.line((x0, y, x1 - 1, y), fill=rgb(p['joint']))
        for i, y in enumerate(range(y0, y1, 22)):
            off = 0 if i % 2 == 0 else 26
            for x in range(x0 + off, x1, 52):
                d.line((x, y, x, min(y + 21, y1 - 1)), fill=rgb(p['joint']))
    ink_rect(d, box, 2)


def cornice(img: Image.Image, x0: int, x1: int, y: int, height: int = 22, dentils: bool = True) -> None:
    """Projecting limestone cornice: ink cap, three flat bands, dentil teeth."""
    p = PAL['stone']
    d = ImageDraw.Draw(img)
    d.rectangle((x0, y, x1, y + height - 1), fill=rgb(p['mid']))
    d.line((x0, y, x1, y), fill=rgb(INK), width=2)
    d.rectangle((x0, y + 2, x1, y + 5), fill=rgb(p['hi']))
    d.rectangle((x0, y + 6, x1, y + 9), fill=rgb(p['mid']))
    d.line((x0, y + 9, x1, y + 9), fill=rgb(p['joint']))
    d.rectangle((x0, y + 10, x1, y + height - 1), fill=rgb(p['shade']))
    if dentils:
        for x in range(x0 + 3, x1, 12):
            d.rectangle((x, y + 12, x + 6, y + height - 3), fill=rgb(p['mid']))
            d.line((x, y + height - 2, x + 6, y + height - 2), fill=rgb(INK))
    d.line((x0, y + height - 1, x1, y + height - 1), fill=rgb(INK), width=2)


# --------------------------------------------------------------------------- #
# Windows / doors / shopfronts
# --------------------------------------------------------------------------- #
def sash_window(
    img: Image.Image,
    x: int,
    y: int,
    w: int,
    h: int,
    cols: int = 2,
    rows: int = 3,
    lintel: bool = True,
    sill: bool = True,
) -> None:
    """Crisp double-hung sash: limestone surround, 2px muntins, flat reflected sky."""
    st = PAL['stone']
    gl = PAL['glass']
    d = ImageDraw.Draw(img)
    if lintel:
        d.rectangle((x - 4, y - 8, x + w + 3, y - 2), fill=rgb(st['mid']))
        d.line((x - 4, y - 8, x + w + 3, y - 8), fill=rgb(st['hi']))
        d.line((x - 4, y - 2, x + w + 3, y - 2), fill=rgb(INK), width=2)
        d.line((x - 5, y - 10, x + w + 4, y - 10), fill=rgb(INK))
    # surround
    d.rectangle((x, y, x + w - 1, y + h - 1), outline=rgb(INK))
    d.rectangle((x + 1, y + 1, x + w - 2, y + h - 2), fill=rgb(st['mid']))
    d.line((x + 1, y + 1, x + w - 2, y + 1), fill=rgb(st['hi']))
    d.line((x + 1, y + 1, x + 1, y + h - 2), fill=rgb(st['hi']))
    # glass
    gx0, gy0 = x + 4, y + 4
    gx1, gy1 = x + w - 5, y + h - 5
    d.rectangle((gx0, gy0, gx1, gy1), fill=rgb(gl['dark']), outline=rgb(INK))
    # flat two-tone sky reflection: upper-left quadrant darker ridge, 1px highlight
    mid_y = gy0 + (gy1 - gy0) * 2 // 3
    d.rectangle((gx0 + 1, gy0 + 1, gx1 - 1, mid_y), fill=rgb(gl['mid']))
    d.rectangle((gx0 + 1, gy0 + 1, gx0 + (gx1 - gx0) * 2 // 5, mid_y), fill=rgb(gl['dark']))
    d.line((gx0 + 2, gy0 + 2, gx0 + 2 + (gx1 - gx0) // 3, gy0 + 2), fill=rgb(gl['hi']))
    d.rectangle((gx0 + 1, gy1 - 3, gx1 - 1, gy1 - 1), fill=rgb(gl['deep']))
    # muntins
    for i in range(1, cols):
        mx = gx0 + (gx1 - gx0 + 1) * i // cols
        d.rectangle((mx - 1, gy0, mx, gy1), fill=rgb(st['hi']))
    for i in range(1, rows):
        my = gy0 + (gy1 - gy0 + 1) * i // rows
        d.rectangle((gx0, my - 1, gx1, my), fill=rgb(st['hi']))
    if sill:
        d.rectangle((x - 5, y + h + 1, x + w + 4, y + h + 5), fill=rgb(st['hi']))
        d.line((x - 5, y + h + 5, x + w + 4, y + h + 5), fill=rgb(st['shade']))
        d.line((x - 6, y + h + 6, x + w + 5, y + h + 6), fill=rgb(INK), width=2)


def double_door(img: Image.Image, x: int, y: int, w: int, h: int) -> None:
    """School double doors: carved stone surround, wood leaves, brass push bars, transom."""
    st, wd, gl = PAL['stone'], PAL['wood'], PAL['glass']
    d = ImageDraw.Draw(img)
    d.rectangle((x - 10, y - 26, x + w + 9, y + h + 3), fill=rgb(st['mid']))
    d.line((x - 10, y - 26, x + w + 9, y - 26), fill=rgb(st['hi']), width=2)
    d.line((x - 11, y - 27, x + w + 10, y - 27), fill=rgb(INK), width=2)
    d.line((x - 11, y + h + 3, x + w + 10, y + h + 3), fill=rgb(INK), width=2)
    # transom glass
    d.rectangle((x, y - 22, x + w - 1, y - 4), fill=rgb(gl['dark']), outline=rgb(INK))
    for i in range(1, 4):
        mx = x + w * i // 4
        d.line((mx, y - 22, mx, y - 4), fill=rgb(st['hi']))
    d.line((x + 2, y - 20, x + w // 3, y - 20), fill=rgb(gl['hi']))
    # wood leaves
    d.rectangle((x, y, x + w - 1, y + h - 1), fill=rgb(wd['mid']), outline=rgb(INK), width=2)
    d.line((x + w // 2, y, x + w // 2, y + h - 1), fill=rgb(INK), width=2)
    for dx in (x + 8, x + w // 2 + 8):
        d.rectangle((dx, y + 14, dx + w // 2 - 16, y + h - 12), outline=rgb(wd['dark']))
        d.rectangle((dx + 2, y + 16, dx + w // 2 - 18, y + h - 14), fill=rgb(wd['light']))
        d.rectangle((dx + 5, y + 19, dx + w // 2 - 21, y + h - 17), fill=rgb(wd['mid']))
    for bx in (x + w // 4, x + 3 * w // 4):
        d.rectangle((bx - 8, y + h // 2 + 8, bx + 8, y + h // 2 + 12), fill=rgb(wd['brass']))
        d.line((bx - 8, y + h // 2 + 12, bx + 8, y + h // 2 + 12), fill=rgb(wd['dark']))


def arch_span(d: ImageDraw.ImageDraw, cx: int, base_y: int, radius: int, fill: str, rows: int | None = None) -> None:
    """Pixel-stepped semicircle (Tudor arch head) drawn as flat row spans — no ellipses."""
    rows = radius if rows is None else rows
    for dy in range(rows):
        t = dy / max(rows - 1, 1)
        half = int(round(radius * (1.0 - t * t) ** 0.5))
        if dy == 0:
            half = 0
        d.line((cx - half, base_y - dy, cx + half, base_y - dy), fill=rgb(fill))


def tudor_door(img: Image.Image, cx: int, base_y: int, w: int, h: int) -> None:
    """Robert Morris pointed Tudor doorway: stone surround, glazed pointed head, plank door.

    Rendered as stacked row spans (no polygon/ellipse) so the arch is real pixel craft.
    """
    wd, st, gl = PAL['wood'], PAL['stone'], PAL['glass']
    d = ImageDraw.Draw(img)
    half = w // 2
    spring = base_y - h + half
    rise = int(half * 1.15)
    peak = spring - rise
    px0, px1 = cx - half - 16, cx + half + 15
    # stone surround panel
    d.rectangle((px0, peak - 12, px1, base_y + 2), fill=rgb(st['mid']))
    d.line((px0, peak - 12, px1, peak - 12), fill=rgb(st['hi']), width=2)
    d.line((px0, peak - 13, px1, peak - 13), fill=rgb(INK), width=2)
    d.line((px0, peak - 12, px0, base_y + 2), fill=rgb(INK), width=2)
    d.line((px1, peak - 12, px1, base_y + 2), fill=rgb(INK), width=2)
    # solid stone pointed arch: ink ring, lit band, recessed tympanum (no glass tent)
    hw_last = 0
    for y in range(peak, spring + 1):
        t = (y - peak) / max(spring - peak, 1)
        hw_out = int(round((half + 7) * (t ** 0.8)))
        hw_in = int(round((half - 4) * (t ** 0.8)))
        d.line((cx - hw_out, y, cx + hw_out, y), fill=rgb(INK))
        if hw_out > 1:
            d.line((cx - hw_out + 1, y, cx + hw_out - 1, y), fill=rgb(st['mid']))
            d.line((cx - hw_out + 1, y, cx - hw_out + 1, y), fill=rgb(st['hi']))
        if hw_in > 1:
            d.line((cx - hw_in, y, cx + hw_in, y), fill=rgb(st['shade']))
            d.line((cx - hw_in + 1, y, cx + hw_in - 1, y), fill=rgb(st['joint']))
        hw_last = hw_in
    # carved tympanum roundel (flat stone cross, 1px craft)
    d.rectangle((cx - 4, spring - 22, cx + 4, spring - 14), fill=rgb(st['mid']), outline=rgb(st['deep']))
    d.line((cx, spring - 21, cx, spring - 15), fill=rgb(st['hi']))
    d.line((cx - 3, spring - 18, cx + 3, spring - 18), fill=rgb(st['hi']))
    # stone lintel under the arch (kept to the door width, never a roof eave)
    d.rectangle((cx - half - 2, spring - 2, cx + half + 2, spring + 1), fill=rgb(st['shade']))
    d.line((cx - half - 2, spring - 2, cx + half + 2, spring - 2), fill=rgb(st['hi']))
    d.line((cx - half - 2, spring + 1, cx + half + 2, spring + 1), fill=rgb(INK), width=2)
    # stone jambs + door leaves
    d.rectangle((cx - half, spring + 2, cx + half, base_y), fill=rgb(st['shade']))
    d.rectangle((cx - half + 4, spring + 2, cx + half - 4, base_y), fill=rgb(wd['mid']))
    for i in range(2):
        lx = cx - half + 10 + i * (w - 20) // 2
        lw = (w - 28) // 2
        d.rectangle((lx, spring + 8, lx + lw, base_y - 8), outline=rgb(wd['dark']))
        d.rectangle((lx + 2, spring + 10, lx + lw - 2, base_y - 10), fill=rgb(wd['light']))
        d.rectangle((lx + 5, spring + 13, lx + lw - 5, base_y - 13), fill=rgb(wd['mid']))
    d.line((cx, spring + 2, cx, base_y), fill=rgb(INK), width=2)
    # keystone + brass pulls + stone threshold
    d.rectangle((cx - 5, peak - 10, cx + 5, peak + 8), fill=rgb(st['hi']), outline=rgb(INK))
    d.line((cx - 3, peak - 8, cx - 3, peak + 6), fill='#fff3dd')
    for dx in (-11, 11):
        d.rectangle((cx + dx - 2, base_y - 28, cx + dx + 2, base_y - 24), fill=rgb(wd['brass']), outline=rgb(INK))
    d.rectangle((cx - half - 12, base_y + 1, cx + half + 12, base_y + 5), fill=rgb(st['hi']), outline=rgb(INK), width=1)


def shopfront(img: Image.Image, box: tuple[int, int, int, int], glass_tint: str = 'dark') -> None:
    """Three-light shop window with transom, kick panel, mullions and flat sky reflections."""
    x0, y0, x1, y1 = box
    wd, st, gl = PAL['wood'], PAL['stone'], PAL['glass']
    d = ImageDraw.Draw(img)
    d.rectangle(box, fill=rgb(wd['dark']), outline=rgb(INK), width=2)
    inner = (x0 + 5, y0 + 5, x1 - 5, y1 - 5)
    d.rectangle(inner, fill=rgb(gl[glass_tint]))
    ty = y0 + (y1 - y0) // 4
    d.rectangle((x0 + 5, ty, x1 - 5, ty + 3), fill=rgb(wd['mid']))
    d.line((x0 + 5, ty, x1 - 5, ty), fill=rgb(st['hi']))
    kick = y1 - 24
    d.rectangle((x0 + 5, kick, x1 - 5, y1 - 5), fill=rgb(wd['mid']), outline=rgb(INK))
    d.line((x0 + 7, kick + 2, x1 - 7, kick + 2), fill=rgb(wd['light']))
    for i in (1, 2):
        mx = x0 + (x1 - x0) * i // 3
        d.rectangle((mx - 1, y0 + 5, mx, kick), fill=rgb(wd['mid']))
        d.line((mx - 1, y0 + 5, mx - 1, kick), fill=rgb(st['mid']))
    for i in range(3):
        lx = x0 + 9 + i * (x1 - x0) // 3
        d.line((lx, ty + 8, lx + 30, ty + 8), fill=rgb(gl['mid']))
        d.line((lx, ty + 9, lx + 18, ty + 9), fill=rgb(gl['hi']))
        d.line((lx, kick - 10, lx + 38, kick - 10), fill=rgb(gl['mid']))


def awning(img: Image.Image, x0: int, x1: int, y: int, tone: str) -> None:
    """Projecting shop awning: stepped flat rows, striped valance and side cheeks."""
    a = PAL['awning']
    d = ImageDraw.Draw(img)
    main = rgb(a[tone])
    dark = rgb(a[f'{tone}_dark'])
    lite = rgb(PAL['stone']['hi'])
    # canopy slopes out 2px per row over 9 rows, then a 7px valance
    for k in range(9):
        d.line((x0 - k * 2, y + k, x1 + k * 2, y + k), fill=main)
        if k in (0, 4, 8):
            d.line((x0 - k * 2, y + k, x1 + k * 2, y + k), fill=lite)
    d.line((x0, y - 1, x1, y - 1), fill=rgb(INK), width=2)
    # shade under the canopy lip, then the striped valance
    vy = y + 9
    d.rectangle((x0 - 17, vy, x1 + 17, vy + 7), fill=dark)
    d.line((x0 - 17, vy, x1 + 17, vy), fill=rgb(INK))
    for x in range(x0 - 16, x1 + 17, 12):
        d.rectangle((x, vy + 1, min(x + 5, x1 + 16), vy + 6), fill=main)
        d.line((x, vy + 7, min(x + 5, x1 + 16), vy + 7), fill=rgb(INK))
    # angled side cheeks
    for side in (-1, 1):
        ex = x0 - 17 if side < 0 else x1 + 17
        d.line((ex, vy, ex - side * 9, y), fill=dark, width=3)
        d.line((ex, vy, ex, vy + 7), fill=rgb(INK))
    d.line((x0 - 17, vy + 8, x1 + 17, vy + 8), fill=rgb(INK), width=2)
    # flat drop shadow on the shopfront glass
    shade_band(img, (x0 - 14, vy + 9, x1 + 14, vy + 14), PAL['asphalt']['dark'], 2, phase=1)


# --------------------------------------------------------------------------- #
# Ground plane (one continuous sidewalk for all three screens)
# --------------------------------------------------------------------------- #
def sidewalk_plane(
    img: Image.Image,
    x0: int,
    x1: int,
    y_top: int = GRID['sidewalk_top_y_px'],
    y_bot: int = GRID['sidewalk_bottom_y_px'],
    seed: int = 12,
) -> None:
    c = PAL['concrete']
    alt = '#c9ad99'
    d = ImageDraw.Draw(img)
    d.rectangle((x0, y_top, x1, y_bot), fill=rgb(c['base']))
    # Slab fields: each diagonal slab cell gets one of two flat concrete tones,
    # so the plane reads hand-laid instead of airbrushed. No gradients.
    slab, rise = GRID['sidewalk_slab_px'], GRID['sidewalk_slab_rise_px']
    rng = _rng(seed)
    for i, sx in enumerate(range(x0 - rise, x1 + slab, slab)):
        tone = rgb(alt) if i % 4 == 1 else rgb(c['base'])
        for k in range(y_bot, y_top - 1, -1):
            yy = k
            off = (y_bot - yy) // 2
            xa = sx + off * 2
            if xa <= x1 and xa >= x0:
                d.line((max(xa, x0), yy, min(xa + slab + off * 2, x1), yy), fill=tone)
    # continuous 2:1 diagonal expansion joints (same language as street_source)
    for sx in range(x0 - rise, x1 + slab, slab):
        for k in range(rise):
            x = sx + k * 2
            y = y_bot - k * 2
            if x0 <= x <= x1 and y_top <= y <= y_bot:
                d.point((x, y), rgb(c['seam']))
                d.point((x + 1, y), rgb(c['seam_hi']))
    # expansion joint along the building line (this kills the old y=565 cut seam)
    d.line((x0, y_top, x1, y_top), fill=rgb(c['seam']), width=1)
    d.line((x0, y_top + 1, x1, y_top + 1), fill=rgb(c['seam_hi']), width=1)
    # deterministic speckle aggregate
    rng2 = _rng(seed + 31)
    for _ in range((x1 - x0) * 3):
        x = rng2.randrange(x0, x1)
        y = rng2.randrange(y_top + 2, y_bot + 1)
        d.point((x, y), rgb(c['speck_dark']))
        if rng2.random() < 0.35:
            d.point((min(x + 1, x1), y), rgb(c['speck_light']))
    # dithered contact shadow along the facade / garden base
    shade_band(img, (x0, y_top + 1, x1, y_top + 5), '#a98f92', 2)
    shade_band(img, (x0, y_top + 6, x1, y_top + 9), '#b9a3a2', 3)
    shade_band(img, (x0, y_top + 10, x1, y_top + 13), '#c4b0ac', 4)


def curb_asphalt(img: Image.Image, x0: int, x1: int, width_px: int) -> None:
    c, a = PAL['curb'], PAL['asphalt']
    y_top, y_face, y_bot = GRID['curb_y_px']
    d = ImageDraw.Draw(img)
    d.rectangle((x0, y_top, x1, y_face - 1), fill=rgb(c['top']))
    d.line((x0, y_top, x1, y_top), fill=rgb(INK), width=2)
    d.line((x0, y_face - 1, x1, y_face - 1), fill=rgb(PAL['stone']['deep']))
    d.rectangle((x0, y_face, x1, y_bot), fill=rgb(c['face']))
    for cx in range(x0 + 40, x1, 128):
        d.line((cx, y_top + 1, cx - 2, y_bot), fill=rgb(INK))
    d.line((x0, y_bot, x1, y_bot), fill=rgb(INK), width=2)
    # asphalt with flat 4-row banding + cream dashes
    ay = GRID['asphalt_top_y_px']
    d.rectangle((x0, ay, x1, width_px), fill=rgb(a['base']))
    for y in range(ay, width_px, 4):
        d.line((x0, y, x1, y), fill=rgb(a['band'] if (y // 4) % 2 else a['base']))
    for dx in range(x0 + 44, x1, 140):
        d.rectangle((dx, 696, dx + 56, 701), fill=rgb(a['stripe']))


# --------------------------------------------------------------------------- #
# Pixel lettering & signs
# --------------------------------------------------------------------------- #
def pixel_lettering(
    d: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    color: str,
    scale: int = 1,
    shadow: str | None = None,
) -> int:
    x, y = xy
    for ch in text.upper():
        glyph = GLYPHS.get(ch, GLYPHS[' '])
        for row, mask in enumerate(glyph):
            for col in range(4):
                if int(mask, 16) & (8 >> col):
                    if shadow:
                        d.rectangle((x + col * scale + scale, y + row * scale + scale,
                                     x + col * scale + scale * 2 - 1, y + row * scale + scale * 2 - 1),
                                    fill=rgb(shadow))
                    d.rectangle((x + col * scale, y + row * scale,
                                 x + col * scale + scale - 1, y + row * scale + scale - 1), fill=rgb(color))
        x += 5 * scale
    return x


def text_width(text: str, scale: int = 1) -> int:
    return len(text) * 5 * scale - scale


def sign_band(
    img: Image.Image,
    x0: int,
    x1: int,
    y0: int,
    y1: int,
    text: str,
    bg: str,
    fg: str = '#f6e0b4',
) -> None:
    """Painted shop sign board: flat field, ink frame, stone highlight, centered 4x7 text."""
    d = ImageDraw.Draw(img)
    d.rectangle((x0, y0, x1, y1), fill=rgb(bg), outline=rgb(INK), width=2)
    d.line((x0 + 3, y0 + 3, x1 - 3, y0 + 3), fill=rgb(PAL['stone']['hi']))
    tw = text_width(text)
    tx = (x0 + x1) // 2 - tw // 2
    ty = y0 + (y1 - y0) // 2 - 3
    pixel_lettering(d, (tx, ty), text, fg)


def sign_blade(img: Image.Image, cx: int, y: int, text: str, bg: str, fg: str, w: int = 98) -> None:
    d = ImageDraw.Draw(img)
    tw = text_width(text)
    x0 = cx - w // 2
    d.rectangle((x0, y, x0 + w, y + 19), fill=rgb(bg), outline=rgb(INK), width=2)
    d.line((x0 + 2, y + 2, x0 + w - 2, y + 2), fill=rgb(PAL['stone']['hi']))
    pixel_lettering(d, (cx - tw // 2, y + 6), text, fg)


def pole(img: Image.Image, cx: int, y_top: int, y_bot: int) -> None:
    d = ImageDraw.Draw(img)
    d.rectangle((cx - 3, y_top, cx + 3, y_bot), fill=rgb(PAL['sign']['pole']), outline=rgb(INK))
    d.line((cx - 1, y_top + 1, cx - 1, y_bot - 1), fill=rgb(PAL['stone']['hi']))


# --------------------------------------------------------------------------- #
# Foliage — real leaf stamps lifted from street_source.png + SHRUB glyphs
# --------------------------------------------------------------------------- #
STAMP_DIR = ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'eb_stamps'

# Sampled from proofs/slice1/mother3_oblique_style_slice/street_source.png at the
# unified 1280x720 scale (see proofs/slice1/earthbound_3q_block/po_1280x720.png).
STAMP_SPECS: dict[str, tuple[int, int, int, int]] = {
    'oak': (16, 10, 96, 80),
    'bush_flower': (1150, 505, 1248, 548),
}


def _leaf_mask(c: tuple[int, int, int, int]) -> bool:
    r, g, b, a = c
    if a == 0:
        return False
    if r > 200 and g > 180 and b > 160:
        return False  # concrete / stone
    green = g >= r - 4 and g >= b - 6 and g > 40
    flower = r > 140 and b > 90 and r > g + 25
    dark_leaf = r < 90 and g < 110 and b < 95
    return green or flower or dark_leaf


def build_foliage_stamps(po_screen: Image.Image, out_dir: Path = STAMP_DIR) -> dict[str, Image.Image]:
    """Crop real leaf clusters out of the Director's plate and keep only organic pixels.

    The big oak crop is sliced into small overlapping tiles so a canopy can be built
    from many jittered clusters instead of one rectangular blob.
    """
    out_dir.mkdir(parents=True, exist_ok=True)
    stamps: dict[str, Image.Image] = {}
    for name, box in STAMP_SPECS.items():
        crop = po_screen.crop(box).convert('RGBA')
        px = crop.load()
        for y in range(crop.height):
            for x in range(crop.width):
                if not _leaf_mask(px[x, y]):
                    px[x, y] = (0, 0, 0, 0)
        bbox = crop.getbbox()
        if bbox:
            crop = crop.crop(bbox)
        if name == 'oak':
            tw, th, step = 30, 24, 12
            idx = 0
            for ty in range(0, max(crop.height - th, 0) + 1, step):
                for tx in range(0, max(crop.width - tw, 0) + 1, step):
                    tile = crop.crop((tx, ty, min(tx + tw, crop.width), min(ty + th, crop.height)))
                    if tile.width < tw or tile.height < th:
                        continue
                    alpha = tile.getchannel('A')
                    if sum(1 for v in alpha.getdata() if v > 0) < 0.62 * tw * th:
                        continue
                    path = out_dir / f'leaf_oak_{idx:02d}.png'
                    tile.save(path, optimize=True)
                    stamps[f'oak_{idx:02d}'] = tile
                    idx += 1
            crop.save(out_dir / 'leaf_oak_sheet.png', optimize=True)
        else:
            crop.save(out_dir / f'leaf_{name}.png', optimize=True)
            stamps[name] = crop
    return stamps


SHRUB = pixel_kit.SHRUB
LOW_SHRUB = pixel_kit.LOW_SHRUB

TONES = {
    'back': {'h': PAL['foliage']['deep'], 'm': PAL['foliage']['dark'], 'l': PAL['foliage']['mid'], 'L': PAL['foliage']['shade']},
    'mid': {'h': PAL['foliage']['dark'], 'm': PAL['foliage']['shade'], 'l': PAL['foliage']['mid'], 'L': PAL['foliage']['bright']},
    'sun': {'h': PAL['foliage']['shade'], 'm': PAL['foliage']['mid'], 'l': PAL['foliage']['bright'], 'L': PAL['foliage']['hi']},
}


def leaf_cluster(img: Image.Image, stamp_img: Image.Image, x: int, y: int, flip: bool = False) -> None:
    s = stamp_img.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else stamp_img
    img.alpha_composite(s, (x, y)) if img.mode == 'RGBA' else img.paste(s, (x, y), s)


def tree(img: Image.Image, foot_x: int, foot_y: int, stamps: dict[str, Image.Image], height: int = 150, seed: int = 5) -> None:
    """Street oak: tapered bark trunk + ragged canopy built from real leaf clusters.

    Canopy = dark glyph understory (organic silhouette) -> extracted oak tiles
    constrained inside it -> mid-tone glyph edge -> sunlit crown pass.
    """
    rng = _rng(seed)
    trunk_h = height * 3 // 5
    cy = foot_y - trunk_h - 6
    rx, ry = 62, 46
    # flat 2:1 cast shadow on the pavement (no light stipple, no ellipse)
    sh = ImageDraw.Draw(img)
    sh.line((foot_x - 20, foot_y - 4, foot_x + 20, foot_y - 4), fill=rgb(PAL['asphalt']['dark']))
    sh.line((foot_x - 30, foot_y - 3, foot_x + 30, foot_y - 3), fill=rgb(PAL['asphalt']['dark']))
    sh.line((foot_x - 27, foot_y - 2, foot_x + 27, foot_y - 2), fill=rgb(PAL['asphalt']['dark']))
    sh.line((foot_x - 16, foot_y - 1, foot_x + 16, foot_y - 1), fill=rgb(PAL['asphalt']['dark']))
    d = ImageDraw.Draw(img)
    # tapered trunk + two low branches
    for i in range(trunk_h + 10):
        t = i / max(trunk_h + 9, 1)
        half = int(round(5.0 - 3.2 * t))
        y = foot_y - i
        d.line((foot_x - half, y, foot_x + half, y), fill=rgb(PAL['wood']['mid']))
        d.point((foot_x - half, y), rgb(PAL['wood']['dark']))
        d.point((foot_x + half, y), rgb(PAL['wood']['dark']))
    d.line((foot_x - 6, foot_y, foot_x + 6, foot_y), fill=rgb(INK))
    d.line((foot_x - 39, foot_y - 3, foot_x - 39, foot_y + 2), fill=rgb(INK))
    d.line((foot_x + 34, foot_y - 3, foot_x + 34, foot_y + 2), fill=rgb(INK))
    d.line((foot_x - 2, cy + 34, foot_x - 26, cy + 2), fill=rgb(PAL['wood']['mid']), width=4)
    d.line((foot_x + 2, cy + 30, foot_x + 22, cy - 2), fill=rgb(PAL['wood']['mid']), width=4)
    # 1) dark understory rings -> no sky gaps inside the canopy
    for ring, count in ((0.0, 1), (0.5, 7), (0.82, 11), (1.02, 14)):
        for i in range(count):
            a = 6.28318 * i / max(count, 1) + ring
            sx = foot_x + int(rx * ring * math.cos(a)) - 10
            sy = cy + int(ry * ring * math.sin(a) * 0.82) - 5
            stamp(img, SHRUB, TONES['back'], sx, sy)
    # 2) real extracted oak tiles, kept inside the understory
    oak = [v for k, v in stamps.items() if k.startswith('oak_')]
    for ring, count in ((0.66, 13), (0.34, 8), (0.06, 4)):
        for i in range(count):
            a = 6.28318 * i / count + rng.random() * 0.35
            ox = int(rx * ring * math.cos(a)) + rng.randrange(-5, 6)
            oy = int(ry * ring * math.sin(a)) + rng.randrange(-4, 5)
            s = oak[rng.randrange(len(oak))]
            leaf_cluster(img, s, foot_x + ox - s.width // 2, cy + oy - s.height // 2, flip=(i % 2 == 1))
    # 3) mid-tone glyph edge breaks the tile silhouette
    for i in range(16):
        a = 6.28318 * i / 16 + 0.2
        stamp(img, SHRUB, TONES['mid'], foot_x + int(rx * 1.08 * math.cos(a)) - 10, cy + int(ry * 1.02 * math.sin(a)) - 5)
    # 4) sunlit crown pass (light comes from the upper left, matching street_source)
    for i in range(7):
        a = 3.4 + 1.9 * i / 6
        stamp(img, LOW_SHRUB, TONES['sun'], foot_x + int(rx * 0.62 * math.cos(a)) - 8, cy + int(ry * 0.62 * math.sin(a)) - 9)
    stamp(img, SHRUB, TONES['sun'], foot_x - 34, cy - 26)
    stamp(img, SHRUB, TONES['sun'], foot_x - 8, cy - 36)


def hedge(img: Image.Image, x0: int, x1: int, base_y: int, seed: int = 7, tone: str = 'mid', flower: bool = False) -> None:
    """Continuous clipped hedge / garden row built only from glyph stamps."""
    rng = _rng(seed)
    x = x0
    while x < x1:
        stamp(img, SHRUB, TONES[tone], x, base_y - 11)
        stamp(img, LOW_SHRUB, TONES['sun' if tone != 'back' else 'mid'], x + rng.randrange(2, 8), base_y - 5)
        x += 17
    # soil / garden curb line
    d = ImageDraw.Draw(img)
    d.rectangle((x0 - 2, base_y + 1, x1 + 2, base_y + 2), fill=rgb(PAL['stone']['shade']))
    d.line((x0 - 2, base_y + 3, x1 + 2, base_y + 3), fill=rgb(INK))
    if flower:
        for _ in range(max(3, (x1 - x0) // 26)):
            fx = rng.randrange(x0 + 4, x1 - 4)
            fy = base_y - 12 + rng.randrange(0, 6)
            for k in range(3):
                d.point((fx + k, fy), rgb(PAL['flower']['pink']))
                d.point((fx + 1, fy - 1 + k % 2), rgb(PAL['flower']['pale']))
            d.point((fx + 1, fy + 1), rgb(PAL['flower']['deep']))


def flower_tuft(img: Image.Image, x: int, y: int, seed: int = 3) -> None:
    rng = _rng(seed)
    d = ImageDraw.Draw(img)
    for _ in range(5):
        fx, fy = x + rng.randrange(-6, 7), y + rng.randrange(-4, 5)
        d.point((fx, fy), rgb(PAL['flower']['pink']))
        d.point((fx + 1, fy), rgb(PAL['flower']['pale']))
        d.point((fx, fy + 1), rgb(PAL['flower']['deep']))


def far_block(
    img: Image.Image,
    x0: int,
    x1: int,
    base_y: int,
    height: int = 132,
    seed: int = 51,
    windows: int = 2,
    chimney: bool = True,
    left_edge: bool = True,
) -> None:
    """Shaded building face across a side street, seen over the far curb.

    Uses the side-brick palette (no gradients) so the next block reads as distance.
    All edges and openings are 1px-2px ink; windows are flat sash panes.
    """
    if x1 - x0 < 26:
        return
    p, st, gl = PAL['brick_side'], PAL['stone'], PAL['glass']
    d = ImageDraw.Draw(img)
    top = base_y - height
    brick_field(img, (x0, top + 18, x1, base_y - 12), 'side', seed=seed)
    # stone base + ground floor
    d.rectangle((x0, base_y - 12, x1 - 1, base_y - 1), fill=rgb(st['shade']))
    d.line((x0, base_y - 12, x1 - 1, base_y - 12), fill=rgb(st['mid']))
    # cornice / parapet cap
    cx0 = x0 - 2 if left_edge else x0
    d.rectangle((cx0, top, x1 + 1, top + 17), fill=rgb(st['shade']))
    d.line((cx0, top, x1 + 1, top), fill=rgb(INK), width=2)
    d.line((cx0, top + 3, x1 + 1, top + 3), fill=rgb(st['mid']), width=2)
    d.line((cx0, top + 17, x1 + 1, top + 17), fill=rgb(INK), width=2)
    for x in range(x0 + 3, x1 - 3, 11):
        d.rectangle((x, top + 8, min(x + 5, x1 - 1), top + 15), fill=rgb(st['mid']))
    # chimney silhouette
    if chimney:
        cx0 = x0 + max(6, (x1 - x0) // 5)
        d.rectangle((cx0, top - 25, cx0 + 17, top + 8), fill=rgb(p['body'][0]), outline=rgb(INK), width=1)
        d.rectangle((cx0 - 2, top - 29, cx0 + 19, top - 24), fill=rgb(st['shade']), outline=rgb(INK))
        d.line((cx0 + 3, top - 22, cx0 + 3, top - 4), fill=rgb(p['light']))
    # window bays
    bays = max(1, windows)
    gap = (x1 - x0) // (bays + 1)
    for i in range(bays):
        wx = x0 + gap * (i + 1) - 11
        wy = top + 34
        wh = max(24, min(44, base_y - top - 64))
        d.rectangle((wx - 3, wy - 5, wx + 25, wy - 1), fill=rgb(st['shade']))
        d.line((wx - 3, wy - 5, wx + 25, wy - 5), fill=rgb(st['mid']))
        d.rectangle((wx, wy, wx + 22, wy + wh), fill=rgb(gl['deep']), outline=rgb(INK))
        d.line((wx + 1, wy + 1, wx + 21, wy + 1), fill=rgb(gl['dark']))
        d.line((wx + 11, wy + 1, wx + 11, wy + wh - 1), fill=rgb(st['shade']))
        for yy in range(wy + 11, wy + wh - 2, 13):
            d.line((wx + 1, yy, wx + 21, yy), fill=rgb(st['shade']))
        d.rectangle((wx - 2, wy + wh + 1, wx + 24, wy + wh + 3), fill=rgb(st['mid']))
    # ground-floor door
    dx = (x0 + x1) // 2 - 10
    d.rectangle((dx, base_y - 42, dx + 20, base_y - 12), fill=rgb(gl['deep']), outline=rgb(INK))
    d.line((dx + 10, base_y - 42, dx + 10, base_y - 12), fill=rgb(INK))
    d.rectangle((dx - 3, base_y - 46, dx + 23, base_y - 42), fill=rgb(st['shade']), outline=rgb(INK))
    # ink silhouette on the exposed verticals
    if left_edge:
        d.line((x0, top, x0, base_y - 1), fill=rgb(INK), width=2)
    d.line((x1 - 1, top, x1 - 1, base_y - 1), fill=rgb(INK), width=2)


def corner_quoin(img: Image.Image, x: int, y_top: int, y_bot: int, w: int = 9) -> None:
    """Stone corner pilaster finishing an exposed corner where a side street cuts a facade."""
    st = PAL['stone']
    d = ImageDraw.Draw(img)
    d.rectangle((x, y_top, x + w - 1, y_bot - 1), fill=rgb(st['shade']))
    d.line((x, y_top, x, y_bot - 1), fill=rgb(st['hi']))
    d.line((x + w - 2, y_top, x + w - 2, y_bot - 1), fill=rgb(st['joint']))
    d.line((x - 1, y_top, x - 1, y_bot - 1), fill=rgb(INK), width=2)
    for y in range(y_top + 28, y_bot, 28):
        d.line((x, y, x + w - 2, y), fill=rgb(st['joint']))
        d.line((x + 1, y + 1, x + w - 2, y + 1), fill=rgb(st['mid']))
    d.rectangle((x - 1, y_top - 5, x + w - 1, y_top - 1), fill=rgb(st['mid']), outline=rgb(INK))


# --------------------------------------------------------------------------- #
# QA helpers
# --------------------------------------------------------------------------- #
def sanity_check() -> list[str]:
    """Cheap self-checks the linter can lean on."""
    errors: list[str] = []
    bond_repeat = GRID.get('brick_bond_repeat_px')
    if COURSE != 8 or LENGTH != 16 or bond_repeat != 16:
        errors.append(
            f'eb_materials grid drifted: course={COURSE} length={LENGTH} bond_repeat={bond_repeat} '
            '(reconciled 8/16/16 against po_1280x720.png)'
        )
    if MATERIALS['ink']['primary'].lower() != '#352630':
        errors.append('ink color drifted from #352630')
    for key in ('brick_front', 'brick_side', 'stone', 'concrete', 'curb', 'asphalt', 'glass', 'foliage'):
        if key not in PAL:
            errors.append(f'eb_materials palette missing {key}')
    for panel in ('ps69_brick', 'po_brick', 'robert_morris_brick', 'pixel_foliage'):
        if panel not in MATERIALS['parity_proof']['panels']:
            errors.append(f'parity proof panel {panel} missing from eb_materials.json')
    return errors
