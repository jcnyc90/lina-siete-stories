#!/usr/bin/env python3
"""Generate crisp 2x Mother 3 / EarthBound pixel-art sprites for Slice 1 Stage 1
Digital Twin curbside foreground props (street trees by size tier, NYC fire hydrant,
and NYC sidewalk waste basket).

All sprites are drawn on an exact 1x integer pixel grid using the canonical
`street_source.png` palette (warm plum-brown outlines, sunlit leaf clusters,
crisp 16-bit shading) and scaled 2x with Image.Resampling.NEAREST. Zero LANCZOS.
"""
from __future__ import annotations

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "game" / "assets" / "slice1_path2" / "props"
QA_DIR = ROOT / "proofs" / "slice1" / "earthbound_3q_block"

# Canonical Mother 3 / street_source.png palette
OUTLINE = (42, 30, 44, 255)      # #2a1e2c warm plum-charcoal outline
SHADOW = (38, 28, 42, 115)       # soft translucent ground cast shadow

# Tree pit & soil
CURB_HI = (206, 190, 174, 255)
CURB_MID = (164, 146, 134, 255)
CURB_DK = (118, 102, 96, 255)
SOIL_MID = (108, 76, 56, 255)
SOIL_DK = (76, 52, 40, 255)
SOIL_HI = (134, 98, 72, 255)

# Bark
BARK_HI = (156, 108, 74, 255)
BARK_MID = (116, 76, 54, 255)
BARK_DK = (76, 48, 38, 255)

# Foliage (matched to street_source.png shrubs & canopy)
LEAF_HI = (168, 206, 86, 255)    # warm sunlit yellow-green highlight
LEAF_LT = (118, 166, 66, 255)    # bright mid green
LEAF_MID = (74, 124, 58, 255)    # core canopy green
LEAF_DK = (44, 82, 50, 255)      # shaded under-canopy
LEAF_DP = (28, 52, 42, 255)      # deepest shadow

# NYC Fire Hydrant (classic Queens silver/gray body + charcoal bonnet & caps)
HYD_HI = (232, 234, 238, 255)
HYD_LT = (194, 198, 206, 255)
HYD_MID = (146, 152, 164, 255)
HYD_DK = (96, 102, 116, 255)
HYD_CAP_HI = (94, 98, 110, 255)
HYD_CAP_DK = (58, 60, 72, 255)
HYD_RED = (202, 68, 62, 255)     # subtle NYC inspection band

# NYC Green Wire-Mesh Litter Basket
BIN_HI = (98, 156, 104, 255)
BIN_MID = (60, 112, 72, 255)
BIN_DK = (36, 72, 48, 255)
BIN_IN = (28, 44, 38, 255)
BIN_RIM = (138, 186, 134, 255)


def set_px(px, w: int, h: int, x: int, y: int, c: tuple[int, int, int, int]) -> None:
    if 0 <= x < w and 0 <= y < h:
        px[x, y] = c


def fill_ellipse(px, w: int, h: int, cx: float, cy: float, rx: float, ry: float, c: tuple[int, int, int, int]) -> None:
    x0 = max(0, int(cx - rx - 1))
    x1 = min(w - 1, int(cx + rx + 1))
    y0 = max(0, int(cy - ry - 1))
    y1 = min(h - 1, int(cy + ry + 1))
    for y in range(y0, y1 + 1):
        dy = (y - cy) / max(ry, 0.5)
        for x in range(x0, x1 + 1):
            dx = (x - cx) / max(rx, 0.5)
            if dx * dx + dy * dy <= 1.0:
                px[x, y] = c


def add_pixel_outline(img: Image.Image, outline_color=OUTLINE, skip_alpha_below: int = 200) -> Image.Image:
    """Add a crisp 1px dark outline around opaque pixels (ignoring translucent shadows)."""
    w, h = img.size
    src = img.load()
    out = img.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] >= skip_alpha_below:
                continue
            # Check 4-neighbors
            touch = False
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] >= skip_alpha_below:
                    touch = True
                    break
            if touch:
                dst[x, y] = outline_color
    return out


def build_tree_1x(tier: str) -> Image.Image:
    """Build a 1x pixel-art NYC curbside street tree with granite tree pit."""
    if tier == "small":
        w, h = 44, 72
        trunk_w, trunk_h = 4, 22
        pit_rx, pit_ry = 11, 4
        blobs = [
            (22, 26, 15, 13),
            (14, 30, 9, 8),
            (30, 30, 9, 8),
            (22, 18, 11, 9),
        ]
    elif tier == "medium":
        w, h = 54, 88
        trunk_w, trunk_h = 6, 28
        pit_rx, pit_ry = 13, 4
        blobs = [
            (27, 32, 20, 17),
            (15, 36, 12, 11),
            (39, 36, 12, 11),
            (21, 22, 13, 11),
            (33, 23, 12, 10),
            (27, 16, 11, 9),
        ]
    else:  # large (Norway maple)
        w, h = 66, 102
        trunk_w, trunk_h = 8, 32
        pit_rx, pit_ry = 15, 5
        blobs = [
            (33, 38, 25, 20),
            (17, 43, 14, 12),
            (49, 43, 14, 12),
            (22, 25, 15, 13),
            (44, 26, 15, 13),
            (33, 18, 15, 11),
        ]

    # Separate shadow layer so outline doesn't wrap the soft ground shadow
    base = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = base.load()
    cx = w // 2
    base_y = h - 6

    # 1. NYC Granite Tree Pit (rectangular oblique box around trunk base)
    pit_y0 = base_y - pit_ry
    pit_y1 = base_y + pit_ry
    for y in range(pit_y0, pit_y1 + 1):
        for x in range(cx - pit_rx, cx + pit_rx + 1):
            if y == pit_y0 or y == pit_y1 or x == cx - pit_rx or x == cx + pit_rx:
                c = CURB_HI if (y == pit_y0 or x == cx - pit_rx) else CURB_DK
                set_px(px, w, h, x, y, c)
            else:
                # Textured soil with tiny dither
                if (x + y) % 5 == 0:
                    set_px(px, w, h, x, y, SOIL_HI)
                elif (x * 3 + y * 2) % 4 == 0:
                    set_px(px, w, h, x, y, SOIL_DK)
                else:
                    set_px(px, w, h, x, y, SOIL_MID)

    # 2. Trunk with flared root collar and top-left sunlight
    t_top = base_y - trunk_h
    half_t = trunk_w // 2
    for y in range(t_top, base_y + 1):
        flare = 1 if y >= base_y - 3 else 0
        for x in range(cx - half_t - flare, cx + half_t + flare + 1):
            if x == cx - half_t - flare:
                set_px(px, w, h, x, y, BARK_HI)
            elif x >= cx + half_t + flare - 1:
                set_px(px, w, h, x, y, BARK_DK)
            else:
                # subtle vertical bark grain
                c = BARK_DK if (y % 4 == 0 and x == cx) else BARK_MID
                set_px(px, w, h, x, y, c)

    # Tiny Y-branch forks entering canopy
    for i in range(4):
        set_px(px, w, h, cx - half_t - i, t_top - i, BARK_MID)
        set_px(px, w, h, cx + half_t + i, t_top - i, BARK_DK)

    # 3. Layered Mother 3 Foliage Canopy (deep -> dark -> mid -> light -> highlight clusters)
    # Deep base silhouette
    for bx, by, rx, ry in blobs:
        fill_ellipse(px, w, h, bx, by + 2, rx, ry, LEAF_DP)
    # Shaded lower canopy
    for bx, by, rx, ry in blobs:
        fill_ellipse(px, w, h, bx, by, rx, ry - 1, LEAF_DK)
    # Core mid green shifted slightly upper-left (sunlight from top-left)
    for bx, by, rx, ry in blobs:
        fill_ellipse(px, w, h, bx - 1, by - 2, max(4, rx - 2), max(4, ry - 3), LEAF_MID)
    # Sunlit leaf tufts
    for bx, by, rx, ry in blobs:
        fill_ellipse(px, w, h, bx - 2, by - 4, max(3, rx - 5), max(3, ry - 5), LEAF_LT)
        fill_ellipse(px, w, h, bx - 3, by - 6, max(2, rx - 8), max(2, ry - 7), LEAF_HI)

    # Add crisp Mother 3 pixel leaf-cluster texture dots inside canopy
    for y in range(4, t_top + 6):
        for x in range(3, w - 3):
            c = px[x, y]
            if c == LEAF_MID and ((x * 7 + y * 11) % 13 == 0):
                px[x, y] = LEAF_LT
            elif c == LEAF_DK and ((x * 5 + y * 9) % 11 == 0):
                px[x, y] = LEAF_MID
            elif c == LEAF_LT and ((x * 3 + y * 7) % 9 == 0):
                px[x, y] = LEAF_HI

    outlined = add_pixel_outline(base)

    # Composite translucent cast shadow underneath the tree pit & trunk
    final = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fpx = final.load()
    fill_ellipse(fpx, w, h, cx + 2, base_y + 1, pit_rx + 5, pit_ry + 2, SHADOW)
    final.alpha_composite(outlined)
    return final


def build_hydrant_1x() -> Image.Image:
    """Build a crisp 1x pixel-art NYC silver/charcoal fire hydrant (18x28 -> 36x56 at 2x)."""
    w, h = 18, 28
    base = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = base.load()
    cx = 9

    # Pedestal base flange (y=22..24)
    for y in range(22, 25):
        for x in range(cx - 4, cx + 5):
            c = HYD_HI if x <= cx - 2 else (HYD_MID if x <= cx + 1 else HYD_DK)
            set_px(px, w, h, x, y, c)

    # Main silver barrel (y=11..21)
    for y in range(11, 22):
        for x in range(cx - 3, cx + 4):
            if y == 19:
                c = HYD_RED if x < cx + 2 else (142, 42, 40, 255)
            elif x == cx - 3:
                c = HYD_HI
            elif x <= cx - 1:
                c = HYD_LT
            elif x <= cx + 1:
                c = HYD_MID
            else:
                c = HYD_DK
            set_px(px, w, h, x, y, c)

    # Side hose nozzles (left & right at y=13..16)
    for y in range(13, 17):
        set_px(px, w, h, cx - 5, y, HYD_CAP_HI if y < 15 else HYD_CAP_DK)
        set_px(px, w, h, cx - 4, y, HYD_LT if y < 15 else HYD_MID)
        set_px(px, w, h, cx + 4, y, HYD_MID if y < 15 else HYD_DK)
        set_px(px, w, h, cx + 5, y, HYD_CAP_DK)

    # Center front steamer nozzle (y=14..17)
    for y in range(14, 18):
        for x in range(cx - 1, cx + 2):
            c = HYD_CAP_HI if (y == 14 or x == cx - 1) else HYD_CAP_DK
            set_px(px, w, h, x, y, c)

    # Top collar ring (y=10)
    for x in range(cx - 4, cx + 5):
        set_px(px, w, h, x, 10, HYD_HI if x < cx else HYD_DK)

    # Domed charcoal bonnet (y=6..9)
    for x in range(cx - 3, cx + 4):
        set_px(px, w, h, x, 9, HYD_CAP_HI if x < cx else HYD_CAP_DK)
    for x in range(cx - 2, cx + 3):
        set_px(px, w, h, x, 8, HYD_CAP_HI if x < cx else HYD_CAP_DK)
        set_px(px, w, h, x, 7, HYD_CAP_HI if x <= cx else HYD_CAP_DK)
    # Operating nut on top (y=5..6)
    for x in range(cx - 1, cx + 2):
        set_px(px, w, h, x, 6, HYD_LT if x == cx - 1 else HYD_DK)
    set_px(px, w, h, cx, 5, HYD_HI)

    outlined = add_pixel_outline(base)
    final = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fpx = final.load()
    fill_ellipse(fpx, w, h, cx + 1, 25, 6, 2, SHADOW)
    final.alpha_composite(outlined)
    return final


def build_waste_basket_1x() -> Image.Image:
    """Build a crisp 1x pixel-art NYC green mesh/ribbed sidewalk litter basket (22x30 -> 44x60 at 2x)."""
    w, h = 22, 30
    base = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = base.load()
    cx = 11

    # Tapered cylindrical basket body (y=8..25)
    for y in range(8, 26):
        t = (y - 8) / 17.0
        half_w = int(round(7.0 - t * 1.6))
        for x in range(cx - half_w, cx + half_w + 1):
            # Vertical metal ribs + dark mesh holes
            is_rib = (x - cx) in (-half_w, -3, 0, 3, half_w) or y in (8, 9, 17, 25)
            if is_rib:
                c = BIN_HI if x <= cx - 2 else (BIN_MID if x <= cx + 2 else BIN_DK)
            else:
                c = BIN_IN if (x + y) % 2 == 0 else BIN_DK
            set_px(px, w, h, x, y, c)

    # Top open oval rim (y=5..8)
    for y in range(5, 9):
        rx = 7 if y in (6, 7) else 6
        for x in range(cx - rx, cx + rx + 1):
            if y == 5 or y == 8 or x in (cx - rx, cx + rx):
                c = BIN_RIM if (y <= 6 and x <= cx + 1) else BIN_MID
                set_px(px, w, h, x, y, c)
            else:
                set_px(px, w, h, x, y, BIN_IN)

    outlined = add_pixel_outline(base)
    final = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    fpx = final.load()
    fill_ellipse(fpx, w, h, cx + 1, 26, 7, 2, SHADOW)
    final.alpha_composite(outlined)
    return final


def scale_2x(img: Image.Image) -> Image.Image:
    return img.resize((img.width * 2, img.height * 2), Image.Resampling.NEAREST)


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    sprites = {
        "street_tree_small": scale_2x(build_tree_1x("small")),
        "street_tree_medium": scale_2x(build_tree_1x("medium")),
        "street_tree_large": scale_2x(build_tree_1x("large")),
        "fire_hydrant": scale_2x(build_hydrant_1x()),
        "waste_basket": scale_2x(build_waste_basket_1x()),
    }

    for name, im in sprites.items():
        path = OUT_DIR / f"{name}.png"
        im.save(path, optimize=True)
        print(f"Saved {path.relative_to(ROOT)} ({im.width}x{im.height})")

    # Build a 1:1 scale QA comparison strip against Jusselia V3 and the USPS mailbox
    hero_path = ROOT / "proofs" / "slice1" / "native_walk_test_mother3" / "jusselia_chili_front.png"
    mb_path = QA_DIR / "fg_mailbox.png"
    hero = Image.open(hero_path).convert("RGBA").resize((64, 106), Image.Resampling.NEAREST)
    mb = Image.open(mb_path).convert("RGBA")

    items = [
        ("Jusselia V3", hero),
        ("Mailbox", mb),
        ("Hydrant", sprites["fire_hydrant"]),
        ("Basket", sprites["waste_basket"]),
        ("Tree S", sprites["street_tree_small"]),
        ("Tree M", sprites["street_tree_medium"]),
        ("Tree L", sprites["street_tree_large"]),
    ]
    pad = 16
    total_w = pad + sum(im.width + pad for _, im in items)
    total_h = max(im.height for _, im in items) + 32
    strip = Image.new("RGBA", (total_w, total_h), (217, 197, 178, 255))
    x = pad
    baseline = total_h - 16
    for _, im in items:
        strip.alpha_composite(im, (x, baseline - im.height))
        x += im.width + pad
    qa_path = QA_DIR / "stage1_props_scale_qa.png"
    strip.convert("RGB").save(qa_path, optimize=True)
    print(f"Saved QA strip: {qa_path.relative_to(ROOT)} ({strip.width}x{strip.height})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
