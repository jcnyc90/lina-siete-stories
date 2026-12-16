"""Evidence briefs only. Unknown dimensions never become pixel recommendations."""
import json
from common import OUT_DIR, BUILDINGS_DIR

def render_building_art_brief(b):
    g=b['geoposition']; p=b['physical_geometry']
    lines=[f"# Source geometry brief — {b['display_name']}",'',f"Identity: BIN {b['bin']}; BBL {b['bbl']}; address {b['address'] or 'unknown'}.",'',
        f"Source roof height: {g['roof_height_m']} m above lowest building base; ground base {g['ground_elevation_m']} m, datum {g['vertical_datum']}.",
        f"Footprint area {p['footprint_area_m2']:.2f} m²; avenue/cross-street extents {p['along_avenue_extent_m']:.2f}/{p['cross_street_extent_m']:.2f} m. These are polygon extents, not measured facade widths or bays.",
        f"Lot-reported floors {g['floor_count']}; source construction year {g['year_built']} (older NYC years can be approximate).",'',
        'Door sizes, facade bays, curb radii, current signage and reference date remain unverified. Use field_evidence in the JSON for source/date/confidence.',
        'No per-building compression, tile-height recommendation, flattened ground, or camera scale is approved. Scope 2 is pending.',
        'The canonical Post Office image supplies pixel craft and lighting only. Verify physical geometry from sources.', '',
        '## Retail identity candidates (tenant date unverified)']
    for rec in b['retail_records']: lines.append(f"- {rec['name']} — {rec['address']}; {rec['match']['method']}; source {rec['source']}; valid on reference date: unknown; facade bay: unknown.")
    if not b['retail_records']: lines.append('- No accepted identity match. This is not proof of vacancy and does not authorize blank signs.')
    lines+=['','## Civic programs (not retail)']
    for rec in b['civic_program_records']: lines.append(f"- {rec['name']} — {rec['source']}; date unknown.")
    lines+=['','## Reference coverage','Dated facade/doorway coverage requires independent verification; geographic proximity alone does not establish photo identity or a usable license.','']
    return '\n'.join(lines)

def run_art_briefs():
    index=json.loads((OUT_DIR/'corridor_index.json').read_text())
    lines=['# Corridor source inventory — 37th Avenue, 77th–80th Street','','Physical metric geometry only. Reference date and camera transform pending.','', '| Identity | Address | Roof m | Retail candidates | Civic programs |','| --- | --- | ---: | ---: | ---: |']
    for rec in index['buildings']:
        b=json.loads((OUT_DIR/rec['dossier_file']).read_text())
        (OUT_DIR/rec['art_brief_file']).write_text(render_building_art_brief(b))
        lines.append(f"| {b['id']} | {b['address']} | {b['geoposition']['roof_height_m']} | {len(b['retail_records'])} | {len(b['civic_program_records'])} |")
    (OUT_DIR/'CORRIDOR_SUMMARY.md').write_text('\n'.join(lines)+'\n')
    print(f"[Briefs] {len(index['buildings'])} evidence briefs; camera/art production paused.")
