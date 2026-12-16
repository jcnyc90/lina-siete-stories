"""Bounded source/metric pipeline. Never generates art or writes game/ or approval state."""
import json
from pathlib import Path
import hashlib
import xml.etree.ElementTree as ET
from common import ROOT, OUT_DIR, SOURCES, local_source, to_world_m
from extract_corridor_dossiers import run_extraction
from extract_street_furniture import run_street_furniture
from map_street_props_to_world import main as map_props
from extract_queens_geography import main as geography
from generate_art_briefs import run_art_briefs

def attach_measured_roads():
    # Immutable dated public-source responses collected in the foundation check.
    # Retain exact node coordinates and curves; never draw illustrative alleys.
    data=json.loads((OUT_DIR/'metric_world.json').read_text())
    roads=[]
    for way_id in (670330452,693087492,806485305,693087494,821245879):
        source=ROOT/'proofs/slice1/foundation_check_2026-12-11'/f'osm-way-{way_id}.xml'
        raw=ET.parse(source).getroot()
        nodes={n.attrib['id']:(float(n.attrib['lat']),float(n.attrib['lon'])) for n in raw.findall('node')}
        way=raw.find('way'); tags={t.attrib['k']:t.attrib['v'] for t in way.findall('tag')}
        pts=[nodes[n.attrib['ref']] for n in way.findall('nd')]
        roads.append({'osm_way_id':way_id,'tags':tags,'wgs84_lat_lon':pts,'polyline_m':[to_world_m(*pt) for pt in pts],'source':f'https://www.openstreetmap.org/api/0.6/way/{way_id}/full','date':'2026-12-11 retrieval','observation_date':None,'osm_version':way.attrib.get('version'),'osm_timestamp':way.attrib.get('timestamp'),'confidence':'map_source_reported','source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'curb_geometry':None,'width_m':None})
    data['street_centerlines']=roads
    data['street_geometry_note']='Centerlines retain mapped bends and coordinates, with one projection. They are not curbs, curb radii, measured roadway widths, or future expansion authorization.'
    (OUT_DIR/'metric_world.json').write_text(json.dumps(data,indent=2)+'\n')
    print(f'[Roads] {len(roads)} source polylines in the same metric frame; curbs/widths unknown.')

def verify_outputs():
    errors=[]
    idx=json.loads((OUT_DIR/'corridor_index.json').read_text())
    for bn in ('4029892','4029915','4029968'):
        if not idx['anchor_lot_coverage'].get(bn,{}).get('complete_source_lot_query'): errors.append('Incomplete source lot '+bn)
    props=json.loads((OUT_DIR/'metric_street_props.json').read_text())
    for p in props['props']:
        if p['placement_adjustment_m']!=[0.0,0.0]: errors.append('Displaced prop '+p['id'])
    if idx['reference_date'] is not None or idx['coordinate_frame']['camera_transform'] is not None: errors.append('Unapproved reference date or camera')
    return errors

def main():
    try:
        run_extraction(); attach_measured_roads(); run_street_furniture(); map_props(); geography(); run_art_briefs()
        errors=verify_outputs()
    finally:
        (OUT_DIR/'source_manifest.json').write_text(json.dumps({'requests':SOURCES,'note':'Retrieval is distinct from observation date. Empty/unavailable optional sources do not establish absence. See request status and remaining research gaps.'},indent=2)+'\n')
    if errors:
        print('SOURCE/METRIC CHECK FAILED:',*errors,sep='\n'); return 1
    print('SOURCE/METRIC CHECK PASS: covered anchor-lot source features, explicit unknowns and zero prop displacement. No visual, survey, camera or tenant-date acceptance implied.')
    return 0

if __name__=='__main__': raise SystemExit(main())
