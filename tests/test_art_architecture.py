"""Unit tests for Lina Siete Studio's shared scale contract, pixel kit, and automated art linter."""
from __future__ import annotations

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT / 'scripts') not in sys.path:
    sys.path.insert(0, str(ROOT / 'scripts'))

import art_lint  # noqa: E402
import eb_tilekit  # noqa: E402
import pixel_kit  # noqa: E402


class TestArtArchitecture(unittest.TestCase):
    def test_world_metrics_schema(self) -> None:
        metrics = json.loads((ROOT / 'studio_data' / 'world_metrics.json').read_text(encoding='utf-8'))
        self.assertEqual(metrics['viewport']['mode'], 'path2_hd_oblique_2x_pixel')
        self.assertEqual(metrics['viewport']['width_px'], 1280)
        self.assertEqual(metrics['viewport']['height_px'], 720)
        self.assertEqual(metrics['viewport']['sprite_integer_scale'], 2)
        self.assertEqual(metrics['hero_actor']['height_px'], 53)
        self.assertEqual(metrics['hero_actor']['displayed_height_px'], 106)
        self.assertTrue(metrics['craft_guardrails']['ban_primitive_ellipses_for_organic_art'])
        self.assertTrue(metrics['craft_guardrails']['require_actor_ruler_in_scene_previews'])

    def test_art_lint_passes_all_gates(self) -> None:
        errors = art_lint.run_all_checks()
        self.assertEqual(errors, [], msg='\n'.join(errors))

    def test_pixel_kit_enforces_stanchion_bounds(self) -> None:
        from PIL import Image, ImageDraw

        im = Image.new('RGB', (80, 40))
        d = ImageDraw.Draw(im)
        with self.assertRaises(AssertionError):
            pixel_kit.draw_bold_blue_stanchions(d, [10, 50], floor_y=35, height=4)

    def test_master_palette_and_world_data_schemas(self) -> None:
        pal = json.loads((ROOT / 'studio_data' / 'master_palette.json').read_text(encoding='utf-8'))
        self.assertEqual(pal['hero_jusselia_locked']['dress_chili_red_main'], '#c21807')
        self.assertEqual(pal['hero_jusselia_locked']['hair_black'], '#000000')
        self.assertEqual(pal['hero_jusselia_v1_wardrobe']['nuptse_lavender_main'], '#a88cd4')
        self.assertEqual(pal['hero_jusselia_v1_wardrobe']['beats_drenched_gray'], '#b6bec8')
        self.assertEqual(pal['hero_jusselia_v1_wardrobe']['nuptse_yoke_main'], '#262830')
        self.assertTrue((ROOT / 'game' / 'assets' / 'slice1_path2' / 'walk_atlas_v1.png').is_file())
        self.assertTrue((ROOT / 'game' / 'assets' / 'slice1_path2' / 'street_block_3840x720.png').is_file())
        world = json.loads((ROOT / 'game' / 'data' / 'slice1_world.json').read_text(encoding='utf-8'))
        self.assertEqual(world['schema_version'], 2)
        self.assertEqual(world['viewport'], [1280, 720])
        self.assertEqual(world['world_layer'], 'present_queens')
        self.assertEqual(world['areas']['street']['width'], 3840)
        self.assertEqual(world['areas']['street']['height'], 720)
        self.assertEqual(world['areas']['lobby']['width'], 1680)
        self.assertEqual(world['areas']['lobby']['height'], 720)

    def test_polygon_ban_and_eb_material_parity(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            bad = tdir / 'bad_unannotated.py'
            bad.write_text('d.polygon([(0, 0), (1, 1), (2, 0)])\n', encoding='utf-8')
            self.assertEqual(len(art_lint.check_no_primitive_polygons([bad])), 1)

            bad_tag = tdir / 'bad_foliage_tag.py'
            bad_tag.write_text('d.polygon([(0, 0), (1, 1), (2, 0)])  # lint-ok: foliage\n', encoding='utf-8')
            self.assertEqual(len(art_lint.check_no_primitive_polygons([bad_tag])), 1)

            bad_arch = tdir / 'bad_arch_escape.py'
            bad_arch.write_text(
                'd.polygon([(0, 0), (10, -10), (10, 20), (0, 30)])  # lint-ok: architectural-perspective\n',
                encoding='utf-8',
            )
            self.assertEqual(len(art_lint.check_no_primitive_polygons([bad_arch])), 1)

            good = tdir / 'good_no_polygons.py'
            good.write_text('d.rectangle((0, 0, 10, 10), fill="#ffffff")\n', encoding='utf-8')
            self.assertEqual(art_lint.check_no_primitive_polygons([good]), [])

        self.assertEqual(eb_tilekit.sanity_check(), [])

    def test_material_parity_detects_visible_disagreement(self) -> None:
        from PIL import Image

        def _make_brick(body_rgb: tuple[int, int, int], mortar_rgb: tuple[int, int, int], course: int = 8) -> Image.Image:
            tile = Image.new('RGB', (48, 48), body_rgb)
            px = tile.load()
            for y in range(48):
                if y % course == 0:
                    for x in range(48):
                        px[x, y] = mortar_rgb
            return tile

        def _make_foliage() -> Image.Image:
            tile = Image.new('RGB', (48, 48), (60, 110, 55))
            px = tile.load()
            palette = [(39, 67, 61), (49, 84, 58), (72, 110, 55), (124, 155, 51), (159, 193, 72)]
            for y in range(48):
                for x in range(48):
                    px[x, y] = palette[(x // 4 + y // 4) % len(palette)]
            return tile

        def _write_sheet(tmp_dir: Path, panels_1x: dict[str, Image.Image]) -> tuple[Path, Path]:
            strip = Image.new('RGB', (48 * 4, 48), (26, 21, 31))
            entries = []
            for idx, pid in enumerate(('ps69_brick', 'po_brick', 'robert_morris_brick', 'pixel_foliage')):
                x0 = idx * 48
                strip.paste(panels_1x[pid], (x0, 0))
                entries.append({
                    'id': pid,
                    'box_1x': [x0, 0, x0 + 48, 48],
                    'box_4x': [x0 * 4, 0, (x0 + 48) * 4, 48 * 4],
                })
            sheet = strip.resize((strip.width * 4, strip.height * 4), Image.Resampling.NEAREST)
            img_path = tmp_dir / 'parity_4x.png'
            man_path = tmp_dir / 'parity_manifest.json'
            sheet.save(img_path)
            man_path.write_text(
                json.dumps({'scale': 4, 'size': list(sheet.size), 'panels': entries}),
                encoding='utf-8',
            )
            return img_path, man_path

        with tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            anchor = _make_brick((174, 86, 64), (214, 107, 73), course=8)
            matching_img, matching_man = _write_sheet(
                tdir,
                {
                    'ps69_brick': _make_brick((170, 88, 66), (210, 105, 72), course=8),
                    'po_brick': anchor,
                    'robert_morris_brick': _make_brick((166, 84, 62), (206, 102, 70), course=8),
                    'pixel_foliage': _make_foliage(),
                },
            )
            self.assertEqual(art_lint.check_material_parity_proof(matching_img, matching_man), [])

            mismatch_img, mismatch_man = _write_sheet(
                tdir,
                {
                    'ps69_brick': _make_brick((150, 114, 96), (175, 138, 120), course=8),
                    'po_brick': anchor,
                    'robert_morris_brick': _make_brick((118, 82, 66), (140, 100, 82), course=14),
                    'pixel_foliage': _make_foliage(),
                },
            )
            errs = art_lint.check_material_parity_proof(mismatch_img, mismatch_man)
            self.assertTrue(any('ps69_brick' in e for e in errs), msg=errs)
            self.assertTrue(any('robert_morris_brick' in e for e in errs), msg=errs)

    def test_godot_project_checker_passes_cleanly(self) -> None:
        checker = ROOT / '.agents' / 'skills' / 'godot-nodes-scenes' / 'scripts' / 'check_godot_project.py'
        self.assertTrue(checker.is_file(), f'Missing Godot checker: {checker}')
        proc = subprocess.run(
            [sys.executable, str(checker), str(ROOT / 'game'), '--strict'],
            capture_output=True,
            text=True,
            check=False,
        )
        combined = (proc.stdout + '\n' + proc.stderr).strip()
        self.assertEqual(proc.returncode, 0, msg=combined)
        self.assertIn('0 errors, 0 warnings', combined)

    def test_modular_build_dir_catches_reversed_order_and_missing_layers(self) -> None:
        from PIL import Image

        with tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            # 1. Reversed (mirrored) order & missing layer dirs must FAIL
            bad_dir = tdir / 'bad_stitched'
            bad_dir.mkdir()
            (bad_dir / 'layer_manifest.json').write_text(
                json.dumps({
                    'facing': 'south',
                    'ordered_segments': [
                        {'id': '01_ps69q'},
                        {'id': '02_78th_julio_rivera'},
                        {'id': '03_robert_morris'},
                    ],
                }),
                encoding='utf-8',
            )
            bad_errs = art_lint.check_modular_build_dir(bad_dir)
            self.assertTrue(any('missing required modular layer folder' in e for e in bad_errs), msg=bad_errs)
            self.assertTrue(any('reversed East-West geography' in e for e in bad_errs), msg=bad_errs)

            # 2. Proper modular layers + true south-facing order of south side of 37th Ave must PASS
            good_dir = tdir / 'good_modular'
            good_dir.mkdir()
            for sub in ('ground', 'buildings', 'intersections', 'fg_props'):
                (good_dir / sub).mkdir()
                Image.new('RGBA', (16, 16), (200, 180, 160, 255)).save(good_dir / sub / 'sample.png')
            (good_dir / 'layer_manifest.json').write_text(
                json.dumps({
                    'facing': 'south',
                    'ordered_segments': [
                        {'id': '01_robert_morris'},
                        {'id': '02_79th_corner'},
                        {'id': '03_post_office_east'},
                        {'id': '04_post_office_main'},
                        {'id': '05_78th_julio_rivera'},
                        {'id': '06_ps69q'},
                    ],
                }),
                encoding='utf-8',
            )
            self.assertEqual(art_lint.check_modular_build_dir(good_dir), [])


if __name__ == '__main__':
    unittest.main()
