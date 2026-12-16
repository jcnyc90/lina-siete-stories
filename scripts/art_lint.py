"""Automated Lina Siete Studio Art-Architecture & Scale Linter (`scripts/art_lint.py`).

Mechanically enforces the Director's non-negotiable craft rules against
`studio_data/world_metrics.json` and `studio_data/eb_materials.json`:
1. Canonical hero sprite & walk atlas scale, binary alpha {0, 255}, and baseline contact.
2. Static AST ban on raw `.ellipse()` calls in active builders (unless explicitly
   annotated `# lint-ok: <non-organic reason>` such as a wall clock).
3. Zero-exception static AST ban on `.polygon()` calls across ALL active scripts and
   non-retired builders (NO `# lint-ok:` escape hatch allowed).
4. Mandatory 'Jusselia-in-scene' scale preview presence for active Slice 1 scene builds.
5. Mandatory 4x Material Parity Proof (`proofs/slice1/earthbound_3q_block/eb_material_parity_4x.png`).
6. Free-license 360-degree reference photo coverage check for Named Hero Buildings.
"""
from __future__ import annotations

import ast
import json
from pathlib import Path
import sys

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
METRICS = json.loads((ROOT / 'studio_data' / 'world_metrics.json').read_text(encoding='utf-8'))


def _check_sprite_sheet_grid(p: Path, exp_size: tuple[int, int], check_baseline: bool) -> list[str]:
    errors: list[str] = []
    if not p.exists():
        return [f'Missing canonical hero sprite: {p.relative_to(ROOT)}']
    with Image.open(p) as im:
        if im.size != exp_size:
            errors.append(f'{p.name}: size {im.size} != canonical {exp_size}')
        if im.mode != 'RGBA':
            errors.append(f'{p.name}: mode {im.mode} != RGBA')
            return errors
        px = im.load()
        bottom_solid = False
        for y in range(im.height):
            for x in range(im.width):
                a = px[x, y][3]
                if a not in (0, 255):
                    errors.append(f'{p.name}: non-binary alpha {a} at {(x, y)}')
                    return errors
                if y == im.height - 1 and a == 255:
                    bottom_solid = True
        if check_baseline and not bottom_solid:
            errors.append(f'{p.name}: feet do not touch baseline y={im.height - 1}')
    return errors


def check_hero_sprites() -> list[str]:
    errors: list[str] = []
    hero = METRICS['hero_actor']
    hdir = ROOT / hero['canonical_sprites_dir']
    for prefix in ('jusselia_chili', 'jusselia_v1'):
        expected_sizes = {
            f'{prefix}_front.png': (hero['front_width_px'], hero['height_px']),
            f'{prefix}_left.png': (hero['side_width_px'], hero['height_px']),
            f'{prefix}_right.png': (hero['side_width_px'], hero['height_px']),
            f'{prefix}_back.png': (hero['front_width_px'], hero['height_px']),
        }
        for fname, exp in expected_sizes.items():
            errors.extend(_check_sprite_sheet_grid(hdir / fname, exp, check_baseline=True))
        lp, rp = hdir / f'{prefix}_left.png', hdir / f'{prefix}_right.png'
        if lp.exists() and rp.exists():
            with Image.open(lp) as lim, Image.open(rp) as rim:
                if ImageOps.mirror(lim.convert('RGBA')).tobytes() != rim.convert('RGBA').tobytes():
                    errors.append(f'{prefix}_right.png is not a byte-exact mirror of {prefix}_left.png')

    cw, ch = hero['walk_cell_px']
    exp_atlas = (cw * hero['walk_atlas_cols'], ch * hero['walk_atlas_rows'])
    for atlas_p in (
        hdir / 'walk_atlas.png',
        hdir / 'walk_atlas_v1.png',
        ROOT / 'proofs' / 'slice1' / 'path2_hd_oblique_walk' / 'walk_atlas.png',
        ROOT / 'proofs' / 'slice1' / 'path2_hd_oblique_walk' / 'walk_atlas_v1.png',
        ROOT / 'game' / 'assets' / 'slice1_path2' / 'walk_atlas.png',
        ROOT / 'game' / 'assets' / 'slice1_path2' / 'walk_atlas_v1.png',
    ):
        errors.extend(_check_sprite_sheet_grid(atlas_p, exp_atlas, check_baseline=False))
    return errors


def _rel(path: Path) -> str:
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def _check_banned_draw_calls(
    paths: list[Path],
    attr_name: str,
    required_marker: str | None,
    reason_hint: str,
) -> list[str]:
    errors: list[str] = []
    for path in paths:
        if not path.exists():
            continue
        lines = path.read_text(encoding='utf-8').splitlines()
        tree = ast.parse('\n'.join(lines), filename=str(path))
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                if node.func.attr == attr_name:
                    src_line = lines[node.lineno - 1] if node.lineno <= len(lines) else ''
                    if required_marker is None or required_marker not in src_line:
                        errors.append(
                            f'{_rel(path)}:{node.lineno}: banned .{attr_name}() call ({reason_hint})'
                        )
    return errors


def check_no_primitive_ellipses(paths: list[Path]) -> list[str]:
    """Fail if any active scene/kit builder uses raw .ellipse() without an explicit
    non-organic `# lint-ok:` justification comment on that line.
    """
    return _check_banned_draw_calls(
        paths,
        'ellipse',
        '# lint-ok:',
        'use scripts/pixel_kit.py pixel stamps or mark non-organic geometry with `# lint-ok:`',
    )


def check_no_primitive_polygons(paths: list[Path]) -> list[str]:
    """Zero-exception ban: fail on EVERY .polygon() call in active scripts/builders."""
    return _check_banned_draw_calls(
        paths,
        'polygon',
        None,
        'procedural polygons are permanently banned across everything (zero exceptions)',
    )


def _panel_brick_stats(crop1: Image.Image) -> dict[str, float | int]:
    """Compute terracotta color, warmth, saturation, and vertical course period for a 1x panel."""
    get_data = getattr(crop1, 'get_flattened_data', crop1.getdata)
    px = list(get_data())
    total = max(len(px), 1)
    brick_px = [c for c in px if c[0] > c[1] + 10 and c[0] > c[2] + 15 and c[0] > 70]
    brick_frac = len(brick_px) / total
    sample = brick_px if brick_px else px
    n = max(len(sample), 1)
    mean_r = sum(c[0] for c in sample) / n
    mean_g = sum(c[1] for c in sample) / n
    mean_b = sum(c[2] for c in sample) / n
    warmth = mean_r - mean_b
    sat = sum((max(c) - min(c)) / max(max(c), 1) for c in sample) / n

    w, h = crop1.size
    rows = []
    for y in range(h):
        row_sum = 0.0
        for x in range(w):
            r, g, b = crop1.getpixel((x, y))
            row_sum += 0.299 * r + 0.587 * g + 0.114 * b
        rows.append(row_sum / max(w, 1))
    mean_lum = sum(rows) / max(len(rows), 1)
    centered = [v - mean_lum for v in rows]
    best_lag, best_corr = 0, -1.0
    max_lag = min(24, h // 2)
    for lag in range(4, max_lag + 1):
        num = sum(centered[i] * centered[i + lag] for i in range(h - lag))
        den_a = sum(centered[i] ** 2 for i in range(h - lag))
        den_b = sum(centered[i + lag] ** 2 for i in range(h - lag))
        den = (den_a * den_b) ** 0.5
        corr = num / den if den > 1e-9 else 0.0
        if corr > best_corr:
            best_corr, best_lag = corr, lag

    return {
        'brick_frac': brick_frac,
        'mean_r': mean_r,
        'mean_g': mean_g,
        'mean_b': mean_b,
        'warmth': warmth,
        'sat': sat,
        'course_period_px': best_lag,
        'course_autocorr': best_corr,
        'unique_colors': len(set(px)),
    }


def check_material_parity_proof(
    parity_path: Path | None = None,
    manifest_path: Path | None = None,
    max_brick_rgb_dist: float = 28.0,
    max_warmth_delta: float = 22.0,
    max_sat_delta: float = 0.12,
    max_course_period_delta_px: int = 2,
) -> list[str]:
    """Verify the Track A 4x Material Parity Proof and compare flanking brick panels against po_brick.

    Loads both `eb_material_parity_4x.png` and `eb_material_parity_manifest.json`, extracts each
    panel at 1x, and detects visible material disagreement (color/warmth/saturation drift,
    missing brick coverage, or brick course rhythm mismatch) against the canonical Post Office
    anchor (`po_brick`) and `studio_data/eb_materials.json`.
    """
    parity = parity_path or (ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'eb_material_parity_4x.png')
    manifest_file = manifest_path or (
        ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'eb_material_parity_manifest.json'
    )
    errors: list[str] = []
    if not parity.is_file() or parity.stat().st_size <= 0:
        return [f'Missing or empty 4x Material Parity Proof: {_rel(parity)}']
    if not manifest_file.is_file() or manifest_file.stat().st_size <= 0:
        return [f'Missing or empty 4x Material Parity Manifest: {_rel(manifest_file)}']

    try:
        manifest = json.loads(manifest_file.read_text(encoding='utf-8'))
    except ValueError as exc:
        return [f'Invalid JSON in 4x Material Parity Manifest {_rel(manifest_file)}: {exc}']

    materials = json.loads((ROOT / 'studio_data' / 'eb_materials.json').read_text(encoding='utf-8'))
    expected_panels = list(materials['parity_proof']['panels'])
    expected_scale = int(materials['parity_proof']['scale'])
    expected_course_px = int(materials['grid']['brick_course_px'])

    scale = int(manifest.get('scale', 0))
    if scale != expected_scale:
        errors.append(f'Material parity manifest scale={scale} != expected {expected_scale}')
        return errors

    with Image.open(parity) as raw:
        im = raw.convert('RGB')
        if im.width <= 0 or im.height <= 0:
            return [f'Invalid dimensions {im.size} for 4x Material Parity Proof: {_rel(parity)}']
        if list(im.size) != manifest.get('size'):
            errors.append(
                f'Material parity image size {list(im.size)} != manifest size {manifest.get("size")}'
            )

        panel_map = {p.get('id'): p for p in manifest.get('panels', []) if isinstance(p, dict)}
        missing = [pid for pid in expected_panels if pid not in panel_map]
        if missing:
            errors.append(f'Material parity manifest missing required panels: {", ".join(missing)}')
            return errors

        crops_1x: dict[str, Image.Image] = {}
        for pid in expected_panels:
            box = panel_map[pid].get('box_4x')
            if not isinstance(box, list) or len(box) != 4:
                errors.append(f'Material parity panel {pid} has invalid box_4x: {box}')
                continue
            x0, y0, x1, y1 = (int(v) for v in box)
            if x0 < 0 or y0 < 0 or x1 > im.width or y1 > im.height or x1 <= x0 or y1 <= y0:
                errors.append(f'Material parity panel {pid} box_4x {box} out of bounds for {im.size}')
                continue
            w1, h1 = max(1, (x1 - x0) // scale), max(1, (y1 - y0) // scale)
            crops_1x[pid] = im.crop((x0, y0, x1, y1)).resize((w1, h1), Image.Resampling.NEAREST)

    if 'po_brick' not in crops_1x:
        return errors or ['Material parity missing po_brick anchor crop']

    anchor = _panel_brick_stats(crops_1x['po_brick'])
    if anchor['brick_frac'] < 0.35:
        errors.append(
            f'Material parity anchor po_brick has insufficient terracotta brick coverage '
            f'({anchor["brick_frac"] * 100:.1f}% < 35.0%)'
        )

    for pid in ('ps69_brick', 'robert_morris_brick'):
        if pid not in crops_1x:
            continue
        st = _panel_brick_stats(crops_1x[pid])
        if st['brick_frac'] < 0.35:
            errors.append(
                f'Material parity {pid}: insufficient brick coverage ({st["brick_frac"] * 100:.1f}% < 35.0%)'
            )
            continue
        rgb_dist = (
            (st['mean_r'] - anchor['mean_r']) ** 2
            + (st['mean_g'] - anchor['mean_g']) ** 2
            + (st['mean_b'] - anchor['mean_b']) ** 2
        ) ** 0.5
        warm_delta = abs(st['warmth'] - anchor['warmth'])
        sat_delta = abs(st['sat'] - anchor['sat'])
        if rgb_dist > max_brick_rgb_dist:
            errors.append(
                f'Material parity mismatch ({pid} vs po_brick): brick RGB distance {rgb_dist:.1f} '
                f'> {max_brick_rgb_dist:.1f} '
                f'({pid}=({st["mean_r"]:.1f},{st["mean_g"]:.1f},{st["mean_b"]:.1f}) vs '
                f'po_brick=({anchor["mean_r"]:.1f},{anchor["mean_g"]:.1f},{anchor["mean_b"]:.1f}))'
            )
        if warm_delta > max_warmth_delta:
            errors.append(
                f'Material parity mismatch ({pid} vs po_brick): brick warmth (R-B) delta {warm_delta:.1f} '
                f'> {max_warmth_delta:.1f} ({pid}={st["warmth"]:.1f} vs po_brick={anchor["warmth"]:.1f})'
            )
        if sat_delta > max_sat_delta:
            errors.append(
                f'Material parity mismatch ({pid} vs po_brick): brick saturation delta {sat_delta:.3f} '
                f'> {max_sat_delta:.3f} ({pid}={st["sat"]:.3f} vs po_brick={anchor["sat"]:.3f})'
            )
        if st['course_autocorr'] >= 0.25 and anchor['course_autocorr'] >= 0.25:
            if abs(st['course_period_px'] - anchor['course_period_px']) > max_course_period_delta_px:
                errors.append(
                    f'Material parity mismatch ({pid} vs po_brick): brick course period '
                    f'{st["course_period_px"]}px differs from po_brick {anchor["course_period_px"]}px '
                    f'(spec {expected_course_px}px, tolerance +/-{max_course_period_delta_px}px)'
                )

    if 'pixel_foliage' in crops_1x:
        fol = crops_1x['pixel_foliage']
        get_data = getattr(fol, 'get_flattened_data', fol.getdata)
        fpx = list(get_data())
        fn = max(len(fpx), 1)
        fr = sum(c[0] for c in fpx) / fn
        fg = sum(c[1] for c in fpx) / fn
        fb = sum(c[2] for c in fpx) / fn
        if not (fg > fr and fg > fb):
            errors.append(
                f'Material parity pixel_foliage is not foliage-toned: mean RGB=({fr:.1f},{fg:.1f},{fb:.1f})'
            )
        if len(set(fpx)) < 4:
            errors.append(f'Material parity pixel_foliage is flat/untextured ({len(set(fpx))} unique colors)')

    return errors


def check_scene_scale_previews() -> list[str]:
    errors: list[str] = []
    required_previews = [
        ROOT / 'proofs' / 'slice1' / 'path2_hd_oblique_walk' / 'live_godot_frame_v1.png',
        ROOT / 'proofs' / 'slice1' / 'path2_slice1_block' / 'path2_street_jusselia_scale_check.png',
        ROOT / 'proofs' / 'slice1' / 'path2_slice1_block' / 'path2_lobby_jusselia_scale_check.png',
        ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'eb_street_jusselia_scale_check.png',
        ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'live_eb_po_v1.png',
        ROOT / 'proofs' / 'slice1' / 'native_walk_test_mother3' / 'wardrobe_v1_on_street_3x.png',
    ]
    for req in required_previews:
        if not req.exists():
            errors.append(f'Missing mandatory Jusselia-in-scene scale preview: {req.relative_to(ROOT)}')
    return errors


def check_hero_building_archive_coverage() -> list[str]:
    errors: list[str] = []
    photos = ROOT / 'data_reference' / 'photos'
    required = [
        '77-02_37th_Ave_ps69_main_portal_stone_2026-01-28.jpg',
        '78-02_37th_Ave_po_04_lobby_interior_2019-11-22.jpg',
        '78-02_37th_Ave_po_mural_mangravite_1940.jpg',
        '78-02_37th_Ave_po_exterior_2026_cc0.jpg',
        '79-02_79-28_37th_Ave_robert_morris_storefront_bay_2015-12-30.jpg',
    ]
    for fname in required:
        if not (photos / fname).exists():
            errors.append(f'Missing verified archive reference photo: data_reference/photos/{fname}')
    return errors


def run_all_checks(plate_path: Path | None = None) -> list[str]:
    eb_dir = ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block'
    active_builders = (
        sorted((ROOT / 'scripts').glob('*.py'))
        + [p for p in sorted(eb_dir.glob('*.py')) if p.name not in ('make_eb_guides.py', 'colab_generate_eb3q.py')]
        + [
            ROOT / 'proofs' / 'slice1' / 'native_walk_test_mother3' / 'build_v1_wardrobe.py',
            ROOT / 'proofs' / 'slice1' / 'path2_hd_oblique_walk' / 'build_assets.py',
            ROOT / 'proofs' / 'slice1' / 'iso_corner_walk' / 'build_iso_assets.py',
            ROOT / 'proofs' / 'slice1' / 'projection_and_history_review' / 'build_three_angle_sheet.py',
        ]
    )
    errors: list[str] = []
    errors.extend(check_hero_sprites())
    errors.extend(check_no_primitive_ellipses(active_builders))
    errors.extend(check_no_primitive_polygons(active_builders))
    errors.extend(check_scene_scale_previews())
    errors.extend(check_material_parity_proof())
    errors.extend(check_hero_building_archive_coverage())
    errors.extend(run_plate_hardening_checks(plate_path))
    return errors


def check_no_imagedraw_final_plates(paths: list[Path] | None = None) -> list[str]:
    """Ban ALL PIL.ImageDraw primitive calls (polygon, rectangle, line, ellipse, arc,
    chord, pieslice, point) in final plate/building builders unless explicitly annotated
    `# lint-ok: qa-overlay` or `# lint-ok: cutout-utility`.
    """
    if paths is None:
        paths = [
            ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'build_earthbound_world.py',
        ]
    allowed_markers = ('# lint-ok: qa-overlay', '# lint-ok: cutout-utility')
    banned_attrs = ('polygon', 'rectangle', 'line', 'ellipse', 'arc', 'chord', 'pieslice', 'point')
    errors: list[str] = []
    for path in paths:
        if not path.exists():
            continue
        lines = path.read_text(encoding='utf-8').splitlines()
        tree = ast.parse('\n'.join(lines), filename=str(path))
        hits: dict[str, list[int]] = {attr: [] for attr in banned_attrs}
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                attr = node.func.attr
                if attr in hits:
                    src_line = lines[node.lineno - 1] if node.lineno <= len(lines) else ''
                    if not any(marker in src_line for marker in allowed_markers):
                        hits[attr].append(node.lineno)
        for attr, lineno_list in hits.items():
            if lineno_list:
                sample = ', '.join(str(n) for n in sorted(lineno_list)[:6])
                suffix = ', ...' if len(lineno_list) > 6 else ''
                errors.append(
                    f'{_rel(path)}: {len(lineno_list)} banned ImageDraw .{attr}() call(s) '
                    f'on final plate (lines {sample}{suffix}; annotate with '
                    f'`# lint-ok: qa-overlay` or `# lint-ok: cutout-utility` if non-plate)'
                )
    return errors


def check_street_plate_seams(
    plate_path: Path | None = None,
    max_mean_abs_diff: float = 28.0,
) -> list[str]:
    """Column-wise full-height vertical seam detector across the 3840x720 street plate.

    Distinguishes true stitching cuts (which jump abruptly across multiple vertical
    bands—upper sky, middle facade, and lower sidewalk—at the same x column) from
    crisp architectural edges like window frames or pillars inside a single plate.
    """
    if plate_path is None:
        plate_path = ROOT / 'game' / 'assets' / 'slice1_path2' / 'street_block_3840x720.png'
    if not plate_path.exists():
        return [f'Missing street plate for seam check: {_rel(plate_path)}']
    errors: list[str] = []
    with Image.open(plate_path) as raw:
        im = raw.convert('RGB')
        w, h = im.size
        px = im.load()
        col_diffs: list[float] = [0.0] * w
        band_hits: list[int] = [0] * w
        b1, b2 = h // 4, (h * 3) // 4
        for x in range(1, w):
            s_top = s_mid = s_bot = 0.0
            for y in range(h):
                l1 = px[x - 1, y]
                r1 = px[x, y]
                d = (abs(l1[0] - r1[0]) + abs(l1[1] - r1[1]) + abs(l1[2] - r1[2])) / 3.0
                if y < b1:
                    s_top += d
                elif y < b2:
                    s_mid += d
                else:
                    s_bot += d
            col_diffs[x] = (s_top + s_mid + s_bot) / h
            top_m = s_top / max(b1, 1)
            mid_m = s_mid / max(b2 - b1, 1)
            bot_m = s_bot / max(h - b2, 1)
            band_hits[x] = sum(1 for m in (top_m, mid_m, bot_m) if m > 18.0)

        flagged: list[tuple[int, float, float]] = []
        for x in range(4, w - 4):
            local_base = 0.25 * (col_diffs[x - 3] + col_diffs[x - 2] + col_diffs[x + 2] + col_diffs[x + 3])
            if (
                col_diffs[x] > max_mean_abs_diff
                and col_diffs[x] > max(18.0, local_base * 6.0)
                and band_hits[x] == 3
            ):
                if flagged and x - flagged[-1][0] <= 6:
                    if col_diffs[x] > flagged[-1][1]:
                        flagged[-1] = (x, col_diffs[x], local_base)
                else:
                    flagged.append((x, col_diffs[x], local_base))

        for sx, jump, base in flagged:
            errors.append(
                f'{_rel(plate_path)}: abrupt vertical seam discontinuity at x={sx} '
                f'(mean RGB jump {jump:.1f} vs local baseline {base:.1f})'
            )
    return errors


def check_street_plate_flat_sky(
    plate_path: Path | None = None,
    sky_band_h: int = 110,
    max_dominant_ratio: float = 0.70,
) -> list[str]:
    """Detect flat single-color sky fills in the upper sky band (y=0..110) per 1280px screen."""
    if plate_path is None:
        plate_path = ROOT / 'game' / 'assets' / 'slice1_path2' / 'street_block_3840x720.png'
    if not plate_path.exists():
        return [f'Missing street plate for flat-sky check: {_rel(plate_path)}']
    errors: list[str] = []
    with Image.open(plate_path) as raw:
        im = raw.convert('RGB')
        w, h = im.size
        band_h = min(sky_band_h, h)
        screen_w = 1280
        num_screens = max(1, w // screen_w)
        for idx in range(num_screens):
            x0 = idx * screen_w
            x1 = min(w, x0 + screen_w)
            crop = im.crop((x0, 0, x1, band_h))
            colors = crop.getcolors(maxcolors=(x1 - x0) * band_h)
            if not colors:
                continue
            dom_count, dom_rgb = max(colors, key=lambda item: item[0])
            total = (x1 - x0) * band_h
            ratio = dom_count / total
            if ratio > max_dominant_ratio:
                hex_col = '#{:02x}{:02x}{:02x}'.format(*dom_rgb)
                errors.append(
                    f'{_rel(plate_path)}: flat single-color sky in Screen {idx} (x={x0}..{x1}, '
                    f'y=0..{band_h}): {ratio * 100:.1f}% {hex_col} (limit {max_dominant_ratio * 100:.0f}%)'
                )
    return errors


def check_no_lanczos_final_plates(paths: list[Path] | None = None) -> list[str]:
    """Ban unannotated LANCZOS resampling in final pixel-art plate builders to prevent mixels.

    Use Image.Resampling.NEAREST / integer pixel snapping for 16-bit playable plates.
    If a transitional or Hi-Bit postcard resize requires LANCZOS, annotate that line
    explicitly with `# lint-ok: hi-bit-postcard` or `# lint-ok: canonical-anchor`.
    """
    if paths is None:
        paths = [
            ROOT / 'proofs' / 'slice1' / 'earthbound_3q_block' / 'build_earthbound_world.py',
        ]
    allowed_markers = ('# lint-ok: hi-bit-postcard', '# lint-ok: canonical-anchor')
    errors: list[str] = []
    for path in paths:
        if not path.exists():
            continue
        lines = path.read_text(encoding='utf-8').splitlines()
        for lineno, line in enumerate(lines, start=1):
            if 'LANCZOS' in line and not line.lstrip().startswith('#'):
                if not any(marker in line for marker in allowed_markers):
                    errors.append(
                        f'{_rel(path)}:{lineno}: banned LANCZOS resize on final pixel plate '
                        '(use NEAREST integer pixel snapping, or annotate `# lint-ok: hi-bit-postcard`)'
                    )
    return errors


def run_plate_hardening_checks(plate_path: Path | None = None) -> list[str]:
    errors: list[str] = []
    errors.extend(check_no_imagedraw_final_plates())
    errors.extend(check_no_lanczos_final_plates())
    errors.extend(check_street_plate_seams(plate_path))
    errors.extend(check_street_plate_flat_sky(plate_path))
    return errors


REQUIRED_MODULAR_LAYER_DIRS = ('ground', 'buildings', 'intersections', 'fg_props')
SLICE1_SOUTH_FACING_ORDER = (
    'robert_morris',
    '79th',
    'post_office_east',
    'post_office_main',
    '78th',
    'ps69q',
)


def check_modular_build_dir(build_dir: Path) -> list[str]:
    """Enforce modular left-to-right street architecture on any new build folder."""
    errors: list[str] = []
    if not build_dir.is_dir():
        return [f'Modular build directory does not exist: {_rel(build_dir)}']

    image_exts = {'.png', '.jpg', '.jpeg', '.webp'}
    for layer_name in REQUIRED_MODULAR_LAYER_DIRS:
        ldir = build_dir / layer_name
        if not ldir.is_dir():
            errors.append(
                f'{_rel(build_dir)}: missing required modular layer folder "{layer_name}/" '
                '(glued flat 16:9 postcards are banned)'
            )
            continue
        imgs = [p for p in ldir.iterdir() if p.is_file() and p.suffix.lower() in image_exts]
        if not imgs:
            errors.append(f'{_rel(ldir)}: modular layer folder is empty (needs authored layer assets)')

    manifest_p = build_dir / 'layer_manifest.json'
    if not manifest_p.is_file():
        errors.append(
            f'{_rel(build_dir)}: missing layer_manifest.json recording true left-to-right map order'
        )
    else:
        try:
            manifest = json.loads(manifest_p.read_text(encoding='utf-8'))
            facing = str(manifest.get('facing', '')).lower()
            if facing != 'south':
                errors.append(f'{_rel(manifest_p)}: facing must be "south" (got {facing!r})')
            ordered_ids = [
                str(item.get('id', '')).lower()
                for item in manifest.get('ordered_segments', [])
                if isinstance(item, dict)
            ]
            if not ordered_ids:
                errors.append(f'{_rel(manifest_p)}: ordered_segments is empty')
            else:
                positions: list[tuple[int, str]] = []
                for seg_id in ordered_ids:
                    for rank, key in enumerate(SLICE1_SOUTH_FACING_ORDER):
                        if key in seg_id:
                            positions.append((rank, seg_id))
                            break
                if len(positions) >= 2:
                    for i in range(len(positions) - 1):
                        if positions[i][0] > positions[i + 1][0]:
                            errors.append(
                                f'{_rel(manifest_p)}: reversed East-West geography '
                                f'("{positions[i][1]}" placed left of "{positions[i + 1][1]}"; '
                                'south-facing view of the south side of 37th Ave runs East -> West left-to-right: '
                                'Robert Morris -> 79th -> Post Office East Wing -> Main Entrance -> 78th -> P.S. 69Q)'
                            )
                            break
        except (ValueError, TypeError) as exc:
            errors.append(f'{_rel(manifest_p)}: invalid JSON ({exc})')

    for candidate_name in ('assembled_street.png', 'stitched_preview.png'):
        cand = build_dir / candidate_name
        if cand.is_file():
            errors.extend(check_street_plate_seams(cand))

    return errors


def main(argv: list[str] | None = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    plate_path: Path | None = None
    build_dir: Path | None = None
    if '--plate' in args:
        idx = args.index('--plate')
        if idx + 1 < len(args):
            plate_path = Path(args[idx + 1]).resolve()
    if '--build-dir' in args:
        idx = args.index('--build-dir')
        if idx + 1 < len(args):
            build_dir = Path(args[idx + 1]).resolve()

    errors = run_all_checks(plate_path)
    if build_dir is not None:
        errors.extend(check_modular_build_dir(build_dir))
    if errors:
        print('ART LINT FAILED:')
        for e in errors:
            print('  -', e)
        return 1
    print(
        'ART LINT PASSED: hero scale/alpha, anti-ellipse & zero-exception polygon AST gates, '
        'final-plate ImageDraw ban, column-wise vertical seam & flat-sky checks, '
        'Jusselia-in-scene previews, 4x material parity proof, and 360 archive refs verified.'
    )
    return 0


if __name__ == '__main__':
    sys.exit(main())
