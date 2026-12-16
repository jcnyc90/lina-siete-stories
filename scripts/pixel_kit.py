"""Shared Lina Siete Studio Pixel-Art Component Library & Scale Contract (`scripts/pixel_kit.py`).

Every exterior/interior builder and NPC script MUST import canonical metrics,
hand-pixelated multi-tone foliage stamps, Mother 3-scaled NPC builders, and the
mandatory Jusselia-in-scene visual ruler helper from this module instead of
hardcoding magic sizes or drawing raw geometric ellipse() blobs.
"""
from __future__ import annotations

import json
from pathlib import Path
import sys
from typing import Iterable

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
METRICS_PATH = ROOT / 'studio_data' / 'world_metrics.json'
METRICS = json.loads(METRICS_PATH.read_text(encoding='utf-8'))

# Import canonical DJ-027 palette & foliage pixel stamps from locked street.py
STILL_DIR = ROOT / 'proofs' / 'slice1' / 'native_ruler_street_slice'
if str(STILL_DIR) not in sys.path:
    sys.path.insert(0, str(STILL_DIR))

from street import (  # noqa: E402
    CAST,
    DEEP,
    GLASS,
    INK,
    LIGHT,
    LOW_SHRUB,
    SHADE,
    SHRUB,
    SOFT_CAST,
    STONE,
    lettering,
    stamp,
    window,
)

# Shared civic/USPS accent colors
USPS_NAVY = '#112966'
USPS_NAVY_HI = '#20479e'
USPS_NAVY_DARK = '#091538'
USPS_RED = '#c22e2d'
USPS_RED_HI = '#dc4946'

# Exact 3-depth hand-pixelated foliage palettes matching street.py's right-side garden
FOLIAGE_BACK = dict(h='#4b5557', l='#7d8765', m='#626e5d', L='#ada874')
FOLIAGE_SHADE = dict(h='#474b54', l='#66755c', m='#535f53', L='#848a66')
FOLIAGE_SUN = dict(h='#465253', l='#879866', m='#667956', L='#b7af72')

# Hand-pixelated vertical evergreen spire matching street.py's SHRUB texture
EVERGREEN = [
    '......L.......',
    '.....lLl......',
    '....mlLlm.....',
    '....mlLlm.....',
    '...hmlLlmh....',
    '...mmlLlmh....',
    '..hmlLlmmmh...',
    '..mlLllmmhh...',
    '..mmlLlmhmh...',
    '.hmlLlmmhmlh..',
    '.mlLlmmhmllh..',
    '.mmlLmmhmmmh..',
    '.hmlmmhmllmmh.',
    'hmlLmmhmmmmlh.',
    'mmlmmhmmlLmmh.',
    'hmllmmhmmmmlh.',
    'hmmmhmmmllmmh.',
    '.hhmmhmmmmhh..',
    '..hhhhh.hhh...',
]


def stamp_evergreen_garden(img: Image.Image, x0: int, y0: int) -> None:
    """Stamp a layered, hand-pixelated JHBG garden bed + evergreen spire."""
    stamp(img, EVERGREEN, FOLIAGE_BACK, x0 + 10, y0 - 16)
    stamp(img, EVERGREEN, FOLIAGE_SUN, x0 + 11, y0 - 15)
    for dx, dy in ((0, 0), (14, -1), (26, 2)):
        stamp(img, SHRUB, FOLIAGE_BACK, x0 + dx, y0 + dy)
        stamp(img, SHRUB, FOLIAGE_SHADE, x0 + dx + 2, y0 + dy + 7)
    for dx, dy in ((2, 4), (18, 3), (29, 6)):
        stamp(img, LOW_SHRUB, FOLIAGE_SUN, x0 + dx, y0 + dy)


def stamp_street_tree(img: Image.Image, d: ImageDraw.ImageDraw, trunk_x: int, base_y: int) -> None:
    """Stamp a Queens sidewalk tree using multi-tone hand-pixelated leaf clusters (ZERO ellipses/polygons)."""
    d.rectangle((trunk_x - 13, base_y - 6, trunk_x + 19, base_y + 4), '#7c6558', DEEP)
    for dy, (dx0, dx1) in (
        (-2, (-7, 23)),
        (-1, (-9, 25)),
        (0, (-12, 27)),
        (1, (-14, 29)),
        (2, (-16, 31)),
        (3, (-17, 32)),
        (4, (-16, 33)),
        (5, (-15, 31)),
        (6, (-14, 29)),
        (7, (-13, 27)),
        (8, (-12, 26)),
        (9, (-11, 25)),
    ):
        d.line((trunk_x + dx0, base_y + dy, trunk_x + dx1, base_y + dy), fill=SOFT_CAST)
    d.rectangle((trunk_x, base_y - 66, trunk_x + 8, base_y), '#6d4b3e', INK)
    d.line((trunk_x + 2, base_y - 62, trunk_x + 2, base_y - 2), '#8c6452')
    cx, cy = trunk_x - 25, base_y - 94
    for dx, dy in ((0, 0), (16, -6), (32, -4), (8, 10), (26, 10), (38, 6)):
        stamp(img, SHRUB, FOLIAGE_BACK, cx + dx, cy + dy)
    for dx, dy in ((4, 8), (20, 12), (34, 10), (14, 16)):
        stamp(img, SHRUB, FOLIAGE_SHADE, cx + dx, cy + dy)
    for dx, dy in ((8, -10), (22, -14), (34, -8), (2, 0), (18, -2), (30, 0)):
        stamp(img, SHRUB, FOLIAGE_SUN, cx + dx, cy + dy)


def draw_bold_blue_stanchions(
    d: ImageDraw.ImageDraw, post_xs: Iterable[int], floor_y: int, height: int = 16
) -> None:
    """Draw USPS dark bold navy-blue retractable queue stanchions conforming to METRICS."""
    lo, hi = METRICS['architecture']['stanchion_height_px_range']
    assert lo <= height <= hi, f'Stanchion height {height} outside canonical range [{lo}, {hi}]'
    xs = list(post_xs)
    top_y = floor_y - height
    for sx in xs:
        d.rectangle((sx - 3, floor_y - 1, sx + 3, floor_y + 2), '#1e1e26')
        d.line((sx, top_y, sx, floor_y), '#2c2d36', 2)
    belt_y = top_y + 2
    d.rectangle((xs[0], belt_y, xs[-1], belt_y + 3), USPS_NAVY)
    d.line((xs[0], belt_y, xs[-1], belt_y), USPS_NAVY_HI)
    d.line((xs[0], belt_y + 3, xs[-1], belt_y + 3), USPS_NAVY_DARK)


def stamp_mother3_clerk(img: Image.Image, x0: int, y0: int, style: str) -> None:
    """Mother 3-scaled (24x24 bust) hand-pixelated USPS clerk matching 53-px Jusselia's head scale."""
    if style == 'woman_mid':
        rows = [
            '......kkkkkkkkkkkk......',
            '....kkhhhhhhhhhhhhkk....',
            '...khhhhhhhhhhhhhhhhk...',
            '..khhhhhhhHhhHhhhhhhhk..',
            '..khhhhhsssssssshhhhhk..',
            '.khhhhhsssssssssshhhhhk.',
            '.khhhhssbbssssbbsshhhhk.',
            '.khhhhsssssssssssshhhhk.',
            '.khhhhssEEssssEEsshhhhk.',
            '.khhhhssEEssssEEsshhhhk.',
            '.khhhhssEEssssEEsshhhhk.',
            '.khhhhscscssssscschhhhk.',
            '.khhhhsssssssssssshhhhk.',
            '.khhhhhssskmmkssshhhhhk.',
            '.khhhhhhsssssssshhhhhhk.',
            '.khhhhhkksssssskkhhhhhk.',
            '.khhhhk..kksskk..khhhhk.',
            '.khhhk.kkbbwwbbkk.khhhk.',
            '..kkhkkbbbbwwbbbbkkhkk..',
            '...kkbbbbbbwwbbbbbbkk...',
            '..kbbbbbbbyyybbbbbbbbk..',
            '..kbbbbbbbbbbbbbbbbbbk..',
            '..kbbbbbbbbbbbbbbbbbbk..',
            '..kbbbbbbbbbbbbbbbbbbk..',
        ]
        pal = {
            'k': '#2e1a18', 'h': '#161114', 'H': '#3b2926',
            's': '#e4a27b', 'b': '#3b6496', 'w': '#f4ede0',
            'y': '#f0c654', 'E': '#2b1614', 'c': '#dc8772',
            'm': '#6b3228',
        }
    else:
        rows = [
            '......kkkkkkkkkkkk......',
            '....kkhhhhhhhhhhhhkk....',
            '...khhhhhhhhhhhhhhhhk...',
            '..khhhhhHhhhhHhhhhhhhk..',
            '..khhhhsssssssssshhhhk..',
            '..khhhsssssssssssshhhk..',
            '..khhssbbssssssbbsshhk..',
            '..khhsssssssssssssshhk..',
            '.kskhssEEssssssEEsshksk.',
            '.kskhssEEssssssEEsshksk.',
            '.kskhssEEssssssEEsshksk.',
            '.kskhscscssssssscschksk.',
            '..kkhsssssssssssssshhk..',
            '...khsssskmmmmksssskh...',
            '....kksssssssssssskk....',
            '......kksssssssskk......',
            '........kksssskk........',
            '.....kkkbbwwwwbbkkk.....',
            '...kkbbbbbwwwwbbbbbkk...',
            '..kbbbbbbbwwwwbbbbbbbk..',
            '..kbbbbbbbyyybbbbbbbbk..',
            '..kbbbbbbbbbbbbbbbbbbk..',
            '..kbbbbbbbbbbbbbbbbbbk..',
            '..kbbbbbbbbbbbbbbbbbbk..',
        ]
        pal = {
            'k': '#2e1a18',
            'h': '#221c22' if style == 'man_left' else '#1a1414',
            'H': '#453a42' if style == 'man_left' else '#3c2c26',
            's': '#e6a680' if style == 'man_left' else '#c27e58',
            'b': '#3b6496', 'w': '#f4ede0', 'y': '#f0c654',
            'E': '#2b1614',
            'c': '#dc8874' if style == 'man_left' else '#b0694a',
            'm': '#663128',
        }
    lo, hi = METRICS['human_npc']['counter_bust_visible_height_px_range']
    assert lo <= len(rows) <= hi, f'Clerk bust height {len(rows)} outside [{lo}, {hi}]'
    d = ImageDraw.Draw(img)
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch != '.':
                d.point((x0 + dx, y0 + dy), pal[ch])


def stamp_mother3_neighbor(img: Image.Image, x0: int, y0: int) -> None:
    """True 49-px tall Mother 3-scaled neighbor (back view) verified against METRICS."""
    rows = [
        '.......kkkkkkkkkk.......',
        '.....kkhhhhhhhhhhkk.....',
        '....khhhhhhhhhhhhhhk....',
        '...khhhhHhhhhhHhhhhhk...',
        '..khhhhhhhhhhhhhhhhhhk..',
        '..khhhHhhhhhhhhhhHhhhk..',
        '.khhhhhhhhhhhhhhhhhhhhk.',
        '.khhhhhhhhhhhhhhhhhhhhk.',
        '.khhhhhhHhhhhhhHhhhhhhk.',
        '.khhhhhhhhhhhhhhhhhhhhk.',
        '.khhhhhhhhhhhhhhhhhhhhk.',
        '.khhhHhhhhhhhhhhhhHhhhk.',
        '.khhhhhhhhhhhhhhhhhhhhk.',
        '.khhhhhhhhhhhhhhhhhhhhk.',
        '.kskhhhhhhhhhhhhhhhhksk.',
        '.kskhhhhHhhhhhhHhhhhksk.',
        '..kkhhhhhhhhhhhhhhhhkk..',
        '...khhhhhhhhhhhhhhhhk...',
        '....kkhhhhhhhhhhhhkk....',
        '.....kkkhhhhhhhhkkk.....',
        '.......kkhhhhhhkk.......',
        '......kkrrrrrrrrkk......',
        '.....krrrrrrrrrrrrk.....',
        '....kkrrrrrrrrrrrrkk....',
        '....kggggggggggggggk....',
        '...kggggggggggggggggk...',
        '..kggggggggggggggggggk..',
        '..kggkggggggggggggkggk..',
        '.kgggkggggggggggggkgggk.',
        '.kgggkggggggggggggkgggk.',
        '.kgggkggggggggggggkgyyk.',
        '.kssgkggggggggggggkyyyk.',
        '.kssskggggggggggggkyyyk.',
        '..kkskggggggggggggkyyyk.',
        '....kkggggggggggggkkyk..',
        '....kggggggggggggggkk...',
        '....kggggggggggggggk....',
        '....kggggggggggggggk....',
        '....kggggggggggggggk....',
        '....kkkkkkkkkkkkkkkk....',
        '.....kppppppppppppk.....',
        '.....kpppppkppppppk.....',
        '.....kpppppkppppppk.....',
        '.....kpppppkppppppk.....',
        '.....kpppppkppppppk.....',
        '.....kpppppkppppppk.....',
        '....kddddddkkddddddk....',
        '....kddddddkkddddddk....',
        '....kkkkkkkkkkkkkkkk....',
    ]
    lo, hi = METRICS['human_npc']['full_standing_height_px_range']
    assert lo <= len(rows) <= hi, f'Neighbor height {len(rows)} outside canonical [{lo}, {hi}]'
    pal = {
        'k': '#2e1a18', 'h': '#2d1e18', 'H': '#4c3429',
        's': '#d89b74', 'r': '#c45b44', 'g': '#56704e',
        'y': '#f2d894', 'p': '#3f5470', 'd': '#4c3832',
    }
    d = ImageDraw.Draw(img)
    for dy, (dx0, dx1) in (
        (45, (6, 18)),
        (46, (5, 19)),
        (47, (3, 21)),
        (48, (2, 22)),
        (49, (3, 21)),
        (50, (5, 19)),
        (51, (6, 18)),
    ):
        d.line((x0 + dx0, y0 + dy, x0 + dx1, y0 + dy), fill='#363b3d')
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            if ch != '.':
                d.point((x0 + dx, y0 + dy), pal[ch])


def render_actor_scale_preview(
    scene_img: Image.Image,
    placements: list[tuple[str, int, int]],
    scale: int = 2,
) -> Image.Image:
    """Mandatory 'Jusselia-in-scene' visual scale ruler helper.
    Composites canonical 53-px Mother 3 Jusselia ('front' | 'left' | 'right' | 'back')
    at each (pose, foot_x, foot_y) and returns an exact integer nearest-neighbor preview.
    """
    hero_dir = ROOT / METRICS['hero_actor']['canonical_sprites_dir']
    shad = Image.open(hero_dir / 'shadow.png').convert('RGBA')
    out = scene_img.convert('RGBA')
    for pose, fx, fy in placements:
        sp = Image.open(hero_dir / f'jusselia_chili_{pose}.png').convert('RGBA')
        assert sp.height == METRICS['hero_actor']['height_px'], f'Hero sprite height mismatch: {sp.height}'
        out.alpha_composite(shad, (fx - shad.width // 2, fy - 4))
        out.alpha_composite(sp, (fx - sp.width // 2, fy - sp.height))
    return out.convert('RGB').resize((out.width * scale, out.height * scale), Image.NEAREST)
