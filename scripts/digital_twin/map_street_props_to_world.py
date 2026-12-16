#!/usr/bin/env python3
"""Write source-exact metric prop positions to data_reference only. No runtime writes."""
from __future__ import annotations
import json
from common import OUT_DIR, to_world_m, frame_contract, number

OUTPUT=OUT_DIR/'metric_street_props.json'

def build_prop_manifest(sf=None):
    if sf is None: sf=json.loads((OUT_DIR/'street_furniture.json').read_text())
    props=[]; unlocated=[]
    for bucket in ('street_trees','fire_hydrants','bus_stops_and_shelters','dot_parking_signs','osm_sidewalk_fixtures'):
        for rec in sf.get(bucket,[]):
            lat,lon=number(rec.get('lat')),number(rec.get('lon'))
            if lat is None or lon is None:
                unlocated.append({**rec,'category':bucket,'position_status':'unknown'}); continue
            x,y=to_world_m(lat,lon)
            props.append({**rec,'category':bucket,'source_wgs84':{'lat':lat,'lon':lon},'position_m':{'along_avenue':x,'cross_south':y,'z':None},'placement_adjustment_m':[0.0,0.0],'position_status':'source_projected_without_displacement','screen_position_px':None})
    return {'schema_version':2,'coordinate_frame':frame_contract(),'props':props,'unlocated_records':unlocated,'camera_transform':None,'collision_or_visibility_conflicts':'Must be reported, resolved by camera/framing or an explicitly approved exception; never move source points silently.'}

def main():
    payload=build_prop_manifest(); OUTPUT.write_text(json.dumps(payload,indent=2)+'\n')
    print(f"[Metric props] {len(payload['props'])} located source observations; {len(payload['unlocated_records'])} unlocated; zero displacement; no game/ writes.")
    return payload

if __name__=='__main__': main()
